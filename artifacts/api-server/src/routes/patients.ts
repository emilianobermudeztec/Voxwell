import { Router, type IRouter } from "express";

const router: IRouter = Router();

const SHEET_ID =
  process.env["SHEETS_ID"] ?? "15YLUIeEZs2uc581z-mdMR0TvXr170lMgk8iL_-Q71TQ";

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

interface PatientRow {
  idPaciente: string;
  nombre: string;
  tipoEla: string;
  metodoEntrada: string;
  estatusActual: string;
  recomendacionCaretaker: string;
  linkLookerStudio: string;
  linkReplitPsicologia: string;
  syncedAt: string;
}

interface SessionRow {
  timestampExacto: string;
  idPaciente: string;
  bpmPromedio?: number;
  ikdMs?: number;
  dwellTimeMs?: number;
  backspaceRate?: number;
  fvcPercent?: number;
  swallowEfficiency?: number;
  neurocognitivaScore?: number;
}

function parseNum(val: string | undefined): number | undefined {
  if (!val || val.trim() === "") return undefined;
  const n = parseFloat(val.trim().replace(",", "."));
  return isNaN(n) ? undefined : n;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = parseCSVLine(lines[0]);
  return lines.slice(1).map((line) => {
    const vals = parseCSVLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h.trim()] = (vals[i] ?? "").trim();
    });
    return row;
  });
}

async function fetchMaster(): Promise<PatientRow[]> {
  const now = Date.now();
  if (cache.master && now - cache.master.fetchedAt < CACHE_TTL_MS) {
    return cache.master.data;
  }

  const url = `${SHEETS_BASE}&sheet=Pacientes_Master`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sheets fetch failed: ${res.status}`);
  const text = await res.text();
  const rows = parseCSV(text);

  const syncedAt = new Date().toISOString();
  const data: PatientRow[] = rows.map((r) => ({
    idPaciente: r["ID_Paciente"] ?? "",
    nombre: r["Nombre"] ?? "",
    tipoEla: r["Tipo_ELA"] ?? "",
    metodoEntrada: r["Metodo_Entrada"] ?? "",
    estatusActual: r["Estatus_Actual"] ?? "",
    recomendacionCaretaker: r["Recomendacion_Humana_CareTaker"] ?? "",
    linkLookerStudio: r["Link_Looker_Studio"] ?? "",
    linkReplitPsicologia: r["Link_Replit_Psicologia"] ?? "",
    syncedAt,
  }));

  cache.master = { data, fetchedAt: now };
  return data;
}

async function fetchHistory(): Promise<SessionRow[]> {
  const now = Date.now();
  if (cache.history && now - cache.history.fetchedAt < CACHE_TTL_MS) {
    return cache.history.data;
  }

  const url = `${SHEETS_BASE}&sheet=Historico_Clinico`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sheets history fetch failed: ${res.status}`);
  const text = await res.text();
  const rows = parseCSV(text);

  const data: SessionRow[] = rows
    .map((r) => ({
      timestampExacto: r["Timestamp_Exacto"] ?? "",
      idPaciente: r["ID_Paciente"] ?? "",
      bpmPromedio: parseNum(r["BPM_Promedio"]),
      ikdMs: parseNum(r["IKD_ms"]),
      dwellTimeMs: parseNum(r["Dwell_Time_ms"]),
      backspaceRate: parseNum(r["Backspace_Rate"]),
      fvcPercent: parseNum(r["FVC_Percent"]),
      swallowEfficiency: parseNum(r["Swallow_Efficiency"]),
      neurocognitivaScore: parseNum(r["Neurocognitiva_Score"]),
    }))
    .filter((r) => r.idPaciente && r.timestampExacto)
    .sort((a, b) =>
      a.timestampExacto < b.timestampExacto
        ? -1
        : a.timestampExacto > b.timestampExacto
          ? 1
          : 0,
    );

  cache.history = { data, fetchedAt: now };
  return data;
}

router.get("/patients", async (req, res) => {
  try {
    const patients = await fetchMaster();
    req.log.info({ count: patients.length }, "patients fetched");
    res.json(patients);
  } catch (err) {
    req.log.error({ err }, "failed to fetch patients");
    res.status(502).json({ error: "Unable to reach Google Sheets" });
  }
});

router.get("/patients/:id/history", async (req, res) => {
  const { id } = req.params;
  try {
    const all = await fetchHistory();
    const filtered = all.filter((r) => r.idPaciente === id);
    req.log.info({ patientId: id, count: filtered.length }, "history fetched");
    res.json(filtered);
  } catch (err) {
    req.log.error({ err, patientId: id }, "failed to fetch history");
    res.status(502).json({ error: "Unable to reach Google Sheets" });
  }
});

export default router;
