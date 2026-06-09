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

    rows.push({
      timestampExacto: r["Timestamp"] ?? "",
      semana: n("Semana"),
      idPaciente: r["ID_Paciente"],
      etapa: r["Etapa"] || undefined,
      rolInterlocutor: r["Rol_Interlocutor"] || undefined,
      bpmPromedio: n("BPM_Promedio"),
      spo2Nocturna: n("SpO2_Nocturna"),
      fvcPercent: fvcRaw != null ? fvcRaw * 100 : undefined,
      alsfrsRResp: n("ALSFRS_R_Resp"),
      swallowEfficiency: swallowRaw != null ? swallowRaw * 100 : undefined,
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

export default router;
