// Native Vercel serverless handler — no Express, no pino
// Handles: /api/healthz, /api/patients, /api/patients/:id/history, /api/triage

const SHEET_ID = "1S7RgttJKmqFwttCM5YFkfsII7NLgo9s-PkVJdiBVl-g";
const SHEETS_BASE = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv`;
const CACHE_TTL_MS = 30_000;

const cache = {};

// ── CSV helpers ──────────────────────────────────────────────────────────────

function parseCSVLine(line) {
  const result = [];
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

function normalizeHeader(raw) {
  const parts = raw.trim().split(/\s+/);
  return parts[parts.length - 1];
}

function normalizeStatus(raw) {
  const upper = raw.toUpperCase();
  if (upper.includes("CRÍTICO") || upper.includes("CRITICO")) return "Crítico";
  if (upper.includes("ALERTA")) return "Alerta";
  if (upper.includes("ESTABLE")) return "Estable";
  return raw.replace(/^[^\wÀ-ɏ]+/, "").trim();
}

function parseNum(val) {
  if (!val || val.trim() === "" || val.toLowerCase() === "nan") return undefined;
  const n = parseFloat(val.trim().replace(",", "."));
  return isNaN(n) ? undefined : n;
}

// ── Nutrition / BiPAP simulation ─────────────────────────────────────────────

function consistenciaFromSwallow(sw) {
  const s = sw ?? 100;
  if (s > 70) return "Sólido Regular";
  if (s > 50) return "Dieta Suave";
  if (s > 30) return "Puré Espeso";
  return "Líquidos con Espesante";
}

function simulateNutrition(id, semana, swallowPct) {
  const t = Math.min(1, semana / 28);
  let porciones, tiempoMin;
  switch (id) {
    case "PT-002": porciones = Math.max(1.5, 4.0 - t * 2.5); tiempoMin = Math.round(Math.min(85, 25 + t * 60)); break;
    case "PT-001": porciones = Math.max(2.5, 3.8 - t * 0.8); tiempoMin = Math.round(Math.min(40, 18 + t * 18)); break;
    case "PT-004": porciones = t < 0.5 ? 4.0 : 3.5; tiempoMin = 15; break;
    default:       porciones = Math.max(2.8, 3.5 - t * 0.5); tiempoMin = Math.round(Math.min(30, 18 + t * 10));
  }
  return { porciones: +porciones.toFixed(1), tiempoMin, consistencia: consistenciaFromSwallow(swallowPct) };
}

function simulateBiPAP(fvcPct) {
  if (fvcPct == null || fvcPct >= 60) return 0;
  return +Math.min(8, 2 + ((60 - fvcPct) / 60) * 6).toFixed(1);
}

// ── Triage ────────────────────────────────────────────────────────────────────

function buildTriageReason(s) {
  const parts = [];
  if (s.fvcPercent != null && s.fvcPercent < 50) parts.push(`FVC ${s.fvcPercent.toFixed(0)}%`);
  if (s.spo2Nocturna != null && s.spo2Nocturna < 90) parts.push(`SpO₂ ${s.spo2Nocturna.toFixed(0)}%`);
  if (s.swallowEfficiency != null && s.swallowEfficiency < 50) parts.push(`Deglución ${s.swallowEfficiency.toFixed(0)}%`);
  if (s.tiempoAlimentacionMin != null && s.tiempoAlimentacionMin > 60) parts.push(`>${s.tiempoAlimentacionMin} min comida`);
  if (s.horasUsoBiPAP != null && s.horasUsoBiPAP > 6) parts.push(`BiPAP ${s.horasUsoBiPAP.toFixed(1)}h`);
  if (s.phq9Proxy != null && s.phq9Proxy > 15) parts.push(`PHQ-9 ${s.phq9Proxy.toFixed(0)}`);
  if (s.backspaceRate != null && s.backspaceRate > 0.35) parts.push(`Frustración digital ${(s.backspaceRate * 100).toFixed(0)}%`);
  if (s.alsfrsRResp != null && s.alsfrsRResp <= 1) parts.push(`ALSFRS-R Resp ${s.alsfrsRResp}`);
  return parts.length > 0 ? parts.join(" · ") : "Revisar expediente completo";
}

// ── Sheet parsers ─────────────────────────────────────────────────────────────

function parseMasterCSV(text, syncedAt) {
  const lines = text.trim().split("\n").filter(l => l.trim());
  if (lines.length < 2) return [];
  const headers = parseCSVLine(lines[0]).map(normalizeHeader);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCSVLine(lines[i]);
    const r = {};
    headers.forEach((h, idx) => { r[h] = (cells[idx] ?? "").trim(); });
    if (!r["ID_Paciente"]) continue;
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
      oceanN: parseNum(r["OCEAN_N"]),
      oceanE: parseNum(r["OCEAN_E"]),
      oceanO: parseNum(r["OCEAN_O"]),
      recomendacionCaretaker: r["Recomendacion_CareTaker"] ?? "",
      syncedAt,
    });
  }
  return rows;
}

function parseHistoryCSV(text) {
  const lines = text.trim().split("\n").filter(l => l.trim());
  if (lines.length < 2) return [];
  const headers = parseCSVLine(lines[0]).map(normalizeHeader);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCSVLine(lines[i]);
    const r = {};
    headers.forEach((h, idx) => { r[h] = (cells[idx] ?? "").trim(); });
    if (!r["ID_Paciente"]) continue;
    const n = k => parseNum(r[k]);
    const fvcRaw = n("FVC_Percent");
    const swallowRaw = n("Swallow_Efficiency");
    const fvcPct = fvcRaw != null ? fvcRaw * 100 : undefined;
    const swallowPct = swallowRaw != null ? swallowRaw * 100 : undefined;
    const semana = n("Semana") ?? 0;
    const id = r["ID_Paciente"];
    const sim = simulateNutrition(id, semana, swallowPct);
    rows.push({
      timestampExacto: r["Timestamp"] ?? "",
      semana,
      idPaciente: id,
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
      porcionesComidaDia: n("Porciones_Comida_Dia") ?? sim.porciones,
      tiempoAlimentacionMin: n("Tiempo_Alimentacion_Min") ?? sim.tiempoMin,
      consistenciaAlimento: r["Consistencia_Alimento"]?.trim() || sim.consistencia,
      horasUsoBiPAP: n("Horas_Uso_BiPAP") ?? simulateBiPAP(fvcPct),
    });
  }
  return rows;
}

// ── Fetch + cache ─────────────────────────────────────────────────────────────

async function fetchMaster() {
  const now = Date.now();
  if (cache.master && now - cache.master.fetchedAt < CACHE_TTL_MS)
    return { data: cache.master.data, syncedAt: new Date(cache.master.fetchedAt).toISOString() };
  const res = await fetch(`${SHEETS_BASE}&sheet=Pacientes_Master`);
  if (!res.ok) throw new Error(`Sheets HTTP ${res.status}`);
  const text = await res.text();
  const syncedAt = new Date().toISOString();
  const data = parseMasterCSV(text, syncedAt);
  cache.master = { data, fetchedAt: Date.now() };
  return { data, syncedAt };
}

async function fetchHistory() {
  const now = Date.now();
  if (cache.history && now - cache.history.fetchedAt < CACHE_TTL_MS)
    return cache.history.data;
  const res = await fetch(`${SHEETS_BASE}&sheet=Historico_Clinico`);
  if (!res.ok) throw new Error(`Sheets HTTP ${res.status}`);
  const text = await res.text();
  const data = parseHistoryCSV(text);
  cache.history = { data, fetchedAt: Date.now() };
  return data;
}

// ── Handler ───────────────────────────────────────────────────────────────────

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  if (req.method === "OPTIONS") { res.status(204).end(); return; }

  const url = new URL(req.url, `https://${req.headers.host}`);
  const path = url.pathname;

  try {
    // GET /api/healthz
    if (path === "/api/healthz") {
      res.status(200).json({ status: "ok" });
      return;
    }

    // GET /api/patients
    if (path === "/api/patients") {
      const { data, syncedAt } = await fetchMaster();
      res.status(200).json(data.map(p => ({ ...p, syncedAt })));
      return;
    }

    // GET /api/patients/:id/history
    const historyMatch = path.match(/^\/api\/patients\/([^/]+)\/history$/);
    if (historyMatch) {
      const id = decodeURIComponent(historyMatch[1]);
      const all = await fetchHistory();
      const sessions = all
        .filter(r => r.idPaciente === id)
        .sort((a, b) => (a.semana ?? 0) - (b.semana ?? 0));
      res.status(200).json(sessions);
      return;
    }

    // GET /api/triage
    if (path === "/api/triage") {
      const all = await fetchHistory();
      const byPatient = {};
      for (const s of all) {
        if (!byPatient[s.idPaciente]) byPatient[s.idPaciente] = [];
        byPatient[s.idPaciente].push(s);
      }
      const result = Object.entries(byPatient).map(([id, sessions]) => {
        const sorted = [...sessions].sort((a, b) => (a.semana ?? 0) - (b.semana ?? 0));
        const last = sorted[sorted.length - 1];
        const nivel = last?.nivelUrgencia ?? 0;
        const score = last?.scoreAlertaIA ?? 0;
        const isUrgent = nivel >= 3 || score > 75;
        return {
          idPaciente: id,
          scoreAlertaIA: last?.scoreAlertaIA,
          nivelUrgencia: last?.nivelUrgencia,
          razonTriajeInmediato: isUrgent ? buildTriageReason(last) : undefined,
        };
      });
      res.status(200).json(result);
      return;
    }

    res.status(404).json({ error: "Not found" });
  } catch (err) {
    console.error("API error:", err);
    res.status(502).json({ error: "Unable to reach Google Sheets", detail: err.message });
  }
}
