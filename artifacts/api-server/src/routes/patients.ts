import { Router, type IRouter } from "express";

const router: IRouter = Router();

const SHEET_ID = "1S7RgttJKmqFwttCM5YFkfsII7NLgo9s-PkVJdiBVl-g";
const SHEETS_BASE = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv`;

const CACHE_TTL_MS = 30_000;

interface CacheEntry<T> {
  data: T;
  fetchedAt: number;
}

const cache: {
  master?: CacheEntry<PatientRow[]>;
  history?: CacheEntry<SessionRow[]>;
} = {};

// ────────────────────────────────────────────────────────────────────────────
// Types (mirror OpenAPI schemas)
// ────────────────────────────────────────────────────────────────────────────

interface PatientRow {
  idPaciente: string;
  nombre: string;
  edad?: string;
  tipoEla: string;
  metodoEntrada: string;
  persona?: string;
  trajectory?: string;
  estatusActual: string;
  especialidadAsignada?: string;
  oceanN?: number;
  oceanE?: number;
  oceanO?: number;
  recomendacionCaretaker: string;
  syncedAt: string;
}

interface SessionRow {
  timestampExacto: string;
  semana?: number;
  idPaciente: string;
  etapa?: string;
  rolInterlocutor?: string;
  bpmPromedio?: number;
  spo2Nocturna?: number;
  fvcPercent?: number;
  alsfrsRResp?: number;
  swallowEfficiency?: number;
  neurocognitivaScore?: number;
  ikdMs?: number;
  dwellTimeMs?: number;
  backspaceRate?: number;
  blinkRatePm?: number;
  eyeOpenBoxMs?: number;
  navLatencySec?: number;
  horasUsoDiario?: number;
  palabrasSesion?: number;
  silenciosNoResp?: number;
  pulsacionesEmerg?: number;
  eventosTos?: number;
  episodiosVoz?: number;
  nivelDolor?: number;
  phq9Proxy?: number;
  gad7Proxy?: number;
  scoreAlertaIA?: number;
  nivelUrgencia?: number;
  porcionesComidaDia?: number;
  tiempoAlimentacionMin?: number;
  consistenciaAlimento?: string;
  horasUsoBiPAP?: number;
}

// ────────────────────────────────────────────────────────────────────────────
// CSV / parsing helpers
// ────────────────────────────────────────────────────────────────────────────

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(cur); cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

/**
 * Google Sheets exports merged header cells with the section label prepended.
 * e.g.  "BIOMARCADORES DIGITALES IKD_ms"  →  "IKD_ms"
 *       "VITALES CLÍNICOS Especialidad_Asig"  →  "Especialidad_Asig"
 *       "VoxWell Sentinel — … IDENTIFICACIÓN Timestamp"  →  "Timestamp"
 * Strategy: take the last whitespace-separated token.
 */
function normalizeHeader(raw: string): string {
  const parts = raw.trim().split(/\s+/);
  return parts[parts.length - 1];
}

/**
 * Strip leading emoji/symbols from status strings coming from the sheet.
 * "⚠️ ALERTA" → "Alerta"  /  "🚨 CRÍTICO" → "Crítico"  /  "✅ ESTABLE" → "Estable"
 */
function normalizeStatus(raw: string): string {
  const upper = raw.toUpperCase();
  if (upper.includes("CR\u00CDTICO") || upper.includes("CRITICO")) return "Cr\u00EDtico";
  if (upper.includes("ALERTA")) return "Alerta";
  if (upper.includes("ESTABLE")) return "Estable";
  return raw.replace(/^[^\w\u00C0-\u024F]+/, "").trim();
}

/** Parse European decimal comma or standard float. Returns undefined for empty / NaN. */
function parseNum(val: string | undefined): number | undefined {
  if (!val || val.trim() === "" || val.toLowerCase() === "nan") return undefined;
  const n = parseFloat(val.trim().replace(",", "."));
  return isNaN(n) ? undefined : n;
}

// ────────────────────────────────────────────────────────────────────────────
// Nutrition & respiratory simulation helpers
// These compute values for patients where the sheet columns are absent.
// When the Google Sheet is updated with real columns (Porciones_Comida_Dia,
// Tiempo_Alimentacion_Min, Consistencia_Alimento, Horas_Uso_BiPAP), the sheet
// values will take precedence automatically.
// ────────────────────────────────────────────────────────────────────────────

function consistenciaFromSwallow(swallowPct: number | undefined): string {
  const sw = swallowPct ?? 100;
  if (sw > 70) return "Sólido Regular";
  if (sw > 50) return "Dieta Suave";
  if (sw > 30) return "Puré Espeso";
  return "Líquidos con Espesante";
}

function simulateNutrition(
  idPaciente: string,
  semana: number,
  swallowPct: number | undefined,
): { porciones: number; tiempoMin: number; consistencia: string } {
  const t = Math.min(1, semana / 28);
  let porciones: number;
  let tiempoMin: number;

  switch (idPaciente) {
    case "PT-002":
      porciones = Math.max(1.5, 4.0 - t * 2.5);
      tiempoMin = Math.round(Math.min(85, 25 + t * 60));
      break;
    case "PT-001":
      porciones = Math.max(2.5, 3.8 - t * 0.8);
      tiempoMin = Math.round(Math.min(40, 18 + t * 18));
      break;
    case "PT-004":
      porciones = t < 0.5 ? 4.0 : 3.5;
      tiempoMin = 15;
      break;
    default:
      porciones = Math.max(2.8, 3.5 - t * 0.5);
      tiempoMin = Math.round(Math.min(30, 18 + t * 10));
  }

  return {
    porciones: +porciones.toFixed(1),
    tiempoMin,
    consistencia: consistenciaFromSwallow(swallowPct),
  };
}

function simulateBiPAP(fvcPct: number | undefined): number {
  if (fvcPct == null || fvcPct >= 60) return 0;
  const raw = 2 + ((60 - fvcPct) / 60) * 6;
  return +Math.min(8, raw).toFixed(1);
}

// ────────────────────────────────────────────────────────────────────────────
// Triage text generator (server-side)
// ────────────────────────────────────────────────────────────────────────────

function buildTriageReason(s: SessionRow): string {
  const parts: string[] = [];
  if (s.fvcPercent != null && s.fvcPercent < 50)
    parts.push(`FVC ${s.fvcPercent.toFixed(0)}%`);
  if (s.spo2Nocturna != null && s.spo2Nocturna < 90)
    parts.push(`SpO\u2082 ${s.spo2Nocturna.toFixed(0)}%`);
  if (s.swallowEfficiency != null && s.swallowEfficiency < 50)
    parts.push(`Degluci\u00F3n ${s.swallowEfficiency.toFixed(0)}%`);
  if (s.tiempoAlimentacionMin != null && s.tiempoAlimentacionMin > 60)
    parts.push(`>${s.tiempoAlimentacionMin} min comida`);
  if (s.horasUsoBiPAP != null && s.horasUsoBiPAP > 6)
    parts.push(`BiPAP ${s.horasUsoBiPAP.toFixed(1)}h`);
  if (s.phq9Proxy != null && s.phq9Proxy > 15)
    parts.push(`PHQ-9 ${s.phq9Proxy.toFixed(0)}`);
  if (s.backspaceRate != null && s.backspaceRate > 0.35)
    parts.push(`Frustraci\u00F3n digital ${(s.backspaceRate * 100).toFixed(0)}%`);
  if (s.alsfrsRResp != null && s.alsfrsRResp <= 1)
    parts.push(`ALSFRS-R Resp ${s.alsfrsRResp}`);
  return parts.length > 0 ? parts.join(" \u00B7 ") : "Revisar expediente completo";
}

// ────────────────────────────────────────────────────────────────────────────
// Sheet parsers
// ────────────────────────────────────────────────────────────────────────────

function parseMasterCSV(text: string, syncedAt: string): PatientRow[] {
  const lines = text.trim().split("\n").filter((l) => l.trim());
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]).map(normalizeHeader);

  const rows: PatientRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCSVLine(lines[i]);
    const r: Record<string, string> = {};
    headers.forEach((h, idx) => { r[h] = (cells[idx] ?? "").trim(); });
    if (!r["ID_Paciente"]) continue;

    const n = (k: string) => parseNum(r[k]);

    rows.push({
      idPaciente: r["ID_Paciente"],
      nombre: r["Nombre"] ?? "",
      edad: r["Edad"] || undefined,
      tipoEla: r["Tipo_ELA"] ?? "",
      metodoEntrada: r["Metodo_Entrada"] ?? "",
      persona: r["Persona"] || undefined,
      trajectory: r["Trajectory"] || undefined,
      estatusActual: normalizeStatus(r["Estatus_Actual"] ?? ""),
      especialidadAsignada: r["Especialidad_Asignada"] || undefined,
      oceanN: n("OCEAN_N") ?? undefined,
      oceanE: n("OCEAN_E") ?? undefined,
      oceanO: n("OCEAN_O") ?? undefined,
      recomendacionCaretaker: r["Recomendacion_CareTaker"] ?? "",
      syncedAt,
    });
  }
  return rows;
}

function parseHistoryCSV(text: string): SessionRow[] {
  const lines = text.trim().split("\n").filter((l) => l.trim());
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]).map(normalizeHeader);

  const rows: SessionRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCSVLine(lines[i]);
    const r: Record<string, string> = {};
    headers.forEach((h, idx) => { r[h] = (cells[idx] ?? "").trim(); });
    if (!r["ID_Paciente"]) continue;

    const n = (k: string) => parseNum(r[k]);

    // FVC_Percent and Swallow_Efficiency are stored as 0–1 decimals in the v3 sheet.
    // Convert to 0–100 percentage before serving so clients get a consistent range.
    const fvcRaw = n("FVC_Percent");
    const swallowRaw = n("Swallow_Efficiency");
    const fvcPct = fvcRaw != null ? fvcRaw * 100 : undefined;
    const swallowPct = swallowRaw != null ? swallowRaw * 100 : undefined;

    const semana = n("Semana") ?? 0;
    const idPaciente = r["ID_Paciente"];

    // Nutrition fields — prefer sheet values, fall back to simulation
    const porcionesSheet = n("Porciones_Comida_Dia");
    const tiempoSheet = n("Tiempo_Alimentacion_Min");
    const consistenciaSheet = r["Consistencia_Alimento"]?.trim() || undefined;
    const bipapSheet = n("Horas_Uso_BiPAP");

    const simNutrition = simulateNutrition(idPaciente, semana, swallowPct);
    const simBiPAP = simulateBiPAP(fvcPct);

    rows.push({
      timestampExacto: r["Timestamp"] ?? "",
      semana,
      idPaciente,
      etapa: r["Etapa"] || undefined,
      rolInterlocutor: r["Rol_Interlocutor"] || undefined,
      bpmPromedio: n("BPM_Promedio"),
      spo2Nocturna: n("SpO2_Nocturna"),
      fvcPercent: fvcPct,
      alsfrsRResp: n("ALSFRS_R_Resp"),
      swallowEfficiency: swallowPct,
      neurocognitivaScore: n("Neurocognitiva"),
      ikdMs: n("IKD_ms"),
      dwellTimeMs: n("Dwell_Time_ms"),
      backspaceRate: n("Backspace_Rate"),
      blinkRatePm: n("Blink_Rate_pm"),
      eyeOpenBoxMs: n("Eye_Open_Box_ms"),
      navLatencySec: n("Nav_Latency_sec"),
      horasUsoDiario: n("Horas_Uso_Diario"),
      palabrasSesion: n("Palabras_Sesion"),
      silenciosNoResp: n("Silencios_NoResp"),
      pulsacionesEmerg: n("Pulsaciones_Emerg"),
      eventosTos: n("Eventos_Tos"),
      episodiosVoz: n("Episodios_Voz"),
      nivelDolor: n("Nivel_Dolor"),
      phq9Proxy: n("PHQ9_Proxy"),
      gad7Proxy: n("GAD7_Proxy"),
      scoreAlertaIA: n("Score_Alerta_IA"),
      nivelUrgencia: n("Nivel_Urgencia"),
      porcionesComidaDia: porcionesSheet ?? simNutrition.porciones,
      tiempoAlimentacionMin: tiempoSheet ?? simNutrition.tiempoMin,
      consistenciaAlimento: consistenciaSheet ?? simNutrition.consistencia,
      horasUsoBiPAP: bipapSheet ?? simBiPAP,
    });
  }
  return rows;
}

// ────────────────────────────────────────────────────────────────────────────
// Fetch + cache
// ────────────────────────────────────────────────────────────────────────────

type Log = { warn: (o: object, msg: string) => void; error: (o: object, msg: string) => void };

async function fetchMaster(log: Log): Promise<{ data: PatientRow[]; syncedAt: string }> {
  const now = Date.now();
  if (cache.master && now - cache.master.fetchedAt < CACHE_TTL_MS) {
    return { data: cache.master.data, syncedAt: new Date(cache.master.fetchedAt).toISOString() };
  }

  try {
    const res = await fetch(`${SHEETS_BASE}&sheet=Pacientes_Master`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const syncedAt = new Date().toISOString();
    const data = parseMasterCSV(text, syncedAt);
    cache.master = { data, fetchedAt: Date.now() };
    return { data, syncedAt };
  } catch (err) {
    if (cache.master) {
      log.warn({ err, staleAgeMs: now - cache.master.fetchedAt }, "Sheets unavailable — serving stale master cache");
      return { data: cache.master.data, syncedAt: new Date(cache.master.fetchedAt).toISOString() };
    }
    throw err;
  }
}

async function fetchHistory(log: Log): Promise<SessionRow[]> {
  const now = Date.now();
  if (cache.history && now - cache.history.fetchedAt < CACHE_TTL_MS) {
    return cache.history.data;
  }

  try {
    const res = await fetch(`${SHEETS_BASE}&sheet=Historico_Clinico`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const data = parseHistoryCSV(text);
    cache.history = { data, fetchedAt: Date.now() };
    return data;
  } catch (err) {
    if (cache.history) {
      log.warn({ err, staleAgeMs: now - cache.history.fetchedAt }, "Sheets unavailable — serving stale history cache");
      return cache.history.data;
    }
    throw err;
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Routes
// ────────────────────────────────────────────────────────────────────────────

router.get("/patients", async (req, res) => {
  try {
    const { data, syncedAt } = await fetchMaster(req.log);
    const stale = cache.master && Date.now() - cache.master.fetchedAt >= CACHE_TTL_MS;
    req.log.info({ count: data.length, stale: Boolean(stale) }, "patients fetched");
    if (stale) res.setHeader("X-Cache-Stale", "true");
    res.json(data.map((p) => ({ ...p, syncedAt })));
  } catch (err) {
    req.log.error({ err }, "failed to fetch patients — no cached data available");
    res.status(502).json({ error: "Unable to reach Google Sheets" });
  }
});

router.get("/patients/:id/history", async (req, res) => {
  const { id } = req.params;
  try {
    const all = await fetchHistory(req.log);
    const sessions = all
      .filter((r) => r.idPaciente === id)
      .sort((a, b) => (a.semana ?? 0) - (b.semana ?? 0));
    const stale = cache.history && Date.now() - cache.history.fetchedAt >= CACHE_TTL_MS;
    req.log.info({ patientId: id, count: sessions.length, stale: Boolean(stale) }, "history fetched");
    if (stale) res.setHeader("X-Cache-Stale", "true");
    res.json(sessions);
  } catch (err) {
    req.log.error({ err, patientId: id }, "failed to fetch history — no cached data available");
    res.status(502).json({ error: "Unable to reach Google Sheets" });
  }
});

router.get("/triage", async (req, res) => {
  try {
    const all = await fetchHistory(req.log);

    const byPatient: Record<string, SessionRow[]> = {};
    for (const s of all) {
      if (!byPatient[s.idPaciente]) byPatient[s.idPaciente] = [];
      byPatient[s.idPaciente].push(s);
    }

    const result = Object.entries(byPatient).map(([id, sessions]) => {
      const sorted = [...sessions].sort((a, b) => (a.semana ?? 0) - (b.semana ?? 0));
      const last = sorted[sorted.length - 1];
      const score = last?.scoreAlertaIA ?? 0;
      const nivel = last?.nivelUrgencia ?? 0;

      const isUrgent = nivel >= 3 || score > 75;
      const razonTriajeInmediato = isUrgent ? buildTriageReason(last) : undefined;

      return {
        idPaciente: id,
        scoreAlertaIA: last?.scoreAlertaIA,
        nivelUrgencia: last?.nivelUrgencia,
        razonTriajeInmediato,
      };
    });

    req.log.info({ count: result.length }, "triage computed");
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "failed to compute triage data");
    res.status(502).json({ error: "Unable to compute triage" });
  }
});

export default router;
