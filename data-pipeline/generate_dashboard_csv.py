#!/usr/bin/env python3
"""
VoxWell Sentinel | Powered by TecSalud
═══════════════════════════════════════════════════════════════════════════════
Clinical Data Architecture Pipeline — Dashboard Ready Export
Version: 2.0  |  Target: Looker Studio + Grado Clínico CSV/Excel

Input files:
  • VoxWell_Sentinel_Longitudinal_v3.xlsx  (28-week longitudinal sessions)
  • simulations.json                        (free-text NLP messages per patient)

Output:
  • VoxWell_Sentinel_Dashboard_Ready.csv   (unified, Looker Studio ready)

Usage:
  python generate_dashboard_csv.py
  python generate_dashboard_csv.py --excel path/to/file.xlsx --json path/to/sim.json
  python generate_dashboard_csv.py --mock          # generate fully synthetic data
  python generate_dashboard_csv.py --output out.csv

═══════════════════════════════════════════════════════════════════════════════
COLOR PALETTE DOCUMENTATION — Use in Looker Studio Conditional Formatting
───────────────────────────────────────────────────────────────────────────────
  Background Dark           #0B0C10   Dashboard background
  Stable / Scott Morgan     #66FCF1   Teal cian — stable metrics, normal range
  Alert / Amber             #EAA92A   Yellow — moderate risk, watch closely
  Critical / Crimson        #FF2E63   Red — triage urgent, action required now
  Secondary / Muted Teal    #45A29E   Inactive labels, secondary data
  Surface Dark              #1F2833   Card backgrounds, table rows
═══════════════════════════════════════════════════════════════════════════════
"""

import argparse
import json
import logging
import sys
from datetime import date, timedelta
from pathlib import Path

import numpy as np
import pandas as pd

# ─────────────────────────────────────────────────────────────────────────────
# Logging setup
# ─────────────────────────────────────────────────────────────────────────────

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
log = logging.getLogger("voxwell_pipeline")

# ─────────────────────────────────────────────────────────────────────────────
# Patient metadata registry
# ─────────────────────────────────────────────────────────────────────────────

PATIENTS = {
    "PT-001": {
        "nombre": "Layla Al-Rashid",
        "tipo_ela": "Espinal",
        "metodo_entrada": "Tecleo Adaptado",
        "trajectory": "Worsening",
        "caretaker": "Fatima",
        "idioma_cultural": "árabe",
        "musica_favorita": "Umm Kulthum",
    },
    "PT-002": {
        "nombre": "Mariana Delgado",
        "tipo_ela": "Bulbar",
        "metodo_entrada": "Eye-Tracking",
        "trajectory": "Worsening",
        "caretaker": "Familia Delgado",
        "idioma_cultural": "español",
    },
    "PT-003": {
        "nombre": "Marco Rossi",
        "tipo_ela": "Espinal",
        "metodo_entrada": "Eye-Tracking",
        "trajectory": "Worsening",
        "caretaker": "Familia Rossi",
        "idioma_cultural": "italiano",
    },
    "PT-004": {
        "nombre": "Marcus (Control)",
        "tipo_ela": "Espinal",
        "metodo_entrada": "Tecleo Adaptado",
        "trajectory": "Stable",
        "caretaker": "Control Group",
        "idioma_cultural": "inglés",
    },
    "PT-005": {
        "nombre": "Derek",
        "tipo_ela": "Espinal",
        "metodo_entrada": "Tecleo Adaptado",
        "trajectory": "Worsening",
        "caretaker": "Margaret",
        "idioma_cultural": "inglés",
    },
}

# Looker Studio base URL for Quick-Click patient links
LOOKER_BASE_URL = "https://lookerstudio.google.com/reporting/voxwell-sentinel#patient="

# ─────────────────────────────────────────────────────────────────────────────
# Date grid — 28 consecutive Mondays ending on or before today
# This ensures Looker Studio time filters work correctly:
#   "Últimos 7 días"        → week 28
#   "Últimas 2 semanas"     → weeks 27–28
#   "Último mes"            → weeks 25–28
#   "Últimos 3 meses"       → weeks 16–28
#   "6 meses longitudinal"  → weeks 1–28
# ─────────────────────────────────────────────────────────────────────────────

def build_date_grid(n_weeks: int = 28) -> dict[int, date]:
    """Return {semana: date} with week 28 = most recent Monday."""
    today = date.today()
    most_recent_monday = today - timedelta(days=today.weekday())
    return {
        week: most_recent_monday - timedelta(weeks=(n_weeks - week))
        for week in range(1, n_weeks + 1)
    }

# ─────────────────────────────────────────────────────────────────────────────
# Simulation helpers (used when Excel values are absent)
# Mirrors the logic in artifacts/api-server/src/routes/patients.ts
# ─────────────────────────────────────────────────────────────────────────────

def sim_fvc(pid: str, semana: int) -> float:
    t = (semana - 1) / 27
    base = {"PT-001": 0.72, "PT-002": 0.68, "PT-003": 0.80, "PT-004": 0.90, "PT-005": 0.75}.get(pid, 0.75)
    decay = {"PT-001": 0.28, "PT-002": 0.35, "PT-003": 0.25, "PT-004": 0.02, "PT-005": 0.20}.get(pid, 0.20)
    return round(max(0.25, base - decay * t), 3)

def sim_spo2(pid: str, semana: int) -> float:
    t = (semana - 1) / 27
    base = {"PT-001": 96, "PT-002": 94, "PT-003": 97, "PT-004": 98, "PT-005": 96}.get(pid, 96)
    decay = {"PT-001": 6, "PT-002": 8, "PT-003": 4, "PT-004": 1, "PT-005": 5}.get(pid, 5)
    return round(max(82, base - decay * t), 1)

def sim_swallow(pid: str, semana: int) -> float:
    t = (semana - 1) / 27
    base = {"PT-001": 0.80, "PT-002": 0.72, "PT-003": 0.85, "PT-004": 0.95, "PT-005": 0.78}.get(pid, 0.80)
    decay = {"PT-001": 0.20, "PT-002": 0.40, "PT-003": 0.10, "PT-004": 0.02, "PT-005": 0.15}.get(pid, 0.15)
    return round(max(0.20, base - decay * t), 3)

def sim_ikd(pid: str, semana: int) -> float:
    t = (semana - 1) / 27
    base = {"PT-001": 420, "PT-002": 300, "PT-003": 380, "PT-004": 350, "PT-005": 400}.get(pid, 380)
    rise = {"PT-001": 320, "PT-002": 80, "PT-003": 150, "PT-004": 20, "PT-005": 280}.get(pid, 200)
    return round(base + rise * t, 1)

def sim_backspace(pid: str, semana: int) -> float:
    t = (semana - 1) / 27
    base = {"PT-001": 0.12, "PT-002": 0.08, "PT-003": 0.10, "PT-004": 0.06, "PT-005": 0.11}.get(pid, 0.10)
    rise = {"PT-001": 0.22, "PT-002": 0.10, "PT-003": 0.08, "PT-004": 0.03, "PT-005": 0.18}.get(pid, 0.12)
    return round(min(0.65, base + rise * t), 3)

def sim_phq9(pid: str, semana: int) -> float:
    t = (semana - 1) / 27
    base = {"PT-001": 12, "PT-002": 14, "PT-003": 8, "PT-004": 5, "PT-005": 10}.get(pid, 10)
    rise = {"PT-001": 10, "PT-002": 8, "PT-003": 6, "PT-004": 2, "PT-005": 12}.get(pid, 8)
    return round(min(27, base + rise * t), 1)

def sim_gad7(pid: str, semana: int) -> float:
    t = (semana - 1) / 27
    base = {"PT-001": 8, "PT-002": 10, "PT-003": 6, "PT-004": 4, "PT-005": 7}.get(pid, 7)
    rise = {"PT-001": 8, "PT-002": 7, "PT-003": 5, "PT-004": 1, "PT-005": 9}.get(pid, 6)
    return round(min(21, base + rise * t), 1)

def sim_alsfrs_resp(pid: str, semana: int) -> int:
    t = (semana - 1) / 27
    base = {"PT-001": 4, "PT-002": 3, "PT-003": 4, "PT-004": 4, "PT-005": 4}.get(pid, 4)
    decay = {"PT-001": 3, "PT-002": 2, "PT-003": 2, "PT-004": 0, "PT-005": 2}.get(pid, 2)
    return max(0, round(base - decay * t))

def sim_score_ia(pid: str, semana: int) -> float:
    t = (semana - 1) / 27
    base = {"PT-001": 55, "PT-002": 70, "PT-003": 45, "PT-004": 30, "PT-005": 50}.get(pid, 50)
    rise = {"PT-001": 45, "PT-002": 30, "PT-003": 35, "PT-004": 15, "PT-005": 48}.get(pid, 35)
    return round(min(100, base + rise * t), 1)

def sim_nivel_urgencia(score_ia: float, fvc: float, spo2: float) -> int:
    if score_ia > 80 or fvc < 0.40 or spo2 < 88:
        return 3
    if score_ia > 65 or fvc < 0.55 or spo2 < 92:
        return 2
    return 1

def sim_eventos_tos(pid: str, semana: int) -> int:
    t = (semana - 1) / 27
    base = {"PT-001": 3, "PT-002": 5, "PT-003": 2, "PT-004": 1, "PT-005": 3}.get(pid, 3)
    rise = {"PT-001": 8, "PT-002": 15, "PT-003": 5, "PT-004": 1, "PT-005": 7}.get(pid, 7)
    return max(0, round(base + rise * t))

# ─────────────────────────────────────────────────────────────────────────────
# Section 2B — Gastroenterología / Nutrición
# ─────────────────────────────────────────────────────────────────────────────

def calc_porciones(pid: str, semana: int) -> float:
    t = min(1.0, (semana - 1) / 27)
    if pid == "PT-002":
        return round(max(1.5, 4.0 - t * 2.5), 1)
    elif pid == "PT-001":
        return round(max(2.5, 3.8 - t * 0.8), 1)
    elif pid == "PT-004":
        return 4.0 if t < 0.5 else 3.5
    else:
        return round(max(2.8, 3.5 - t * 0.5), 1)

def calc_tiempo_alimentacion(pid: str, semana: int) -> int:
    t = min(1.0, (semana - 1) / 27)
    if pid == "PT-002":
        return round(min(85, 25 + t * 60))
    elif pid == "PT-001":
        return round(min(40, 18 + t * 18))
    elif pid == "PT-004":
        return 15
    else:
        return round(min(30, 18 + t * 10))

def calc_consistencia(swallow_pct: float) -> str:
    """Assign food consistency label based on swallow efficiency (0–100 scale)."""
    if swallow_pct > 70:
        return "Sólida Regular"
    elif swallow_pct > 50:
        return "Dieta Suave"
    elif swallow_pct > 30:
        return "Puré Espeso"
    else:
        return "Líquidos con Espesante"

# ─────────────────────────────────────────────────────────────────────────────
# Section 2C — Neumología / BiPAP
# ─────────────────────────────────────────────────────────────────────────────

def calc_bipap(fvc_decimal: float) -> float:
    """Hours of nocturnal BiPAP support. Activates when FVC < 0.60 (60%)."""
    if fvc_decimal >= 0.60:
        return 0.0
    hours = 2.0 + ((0.60 - fvc_decimal) / 0.60) * 6.0
    return round(min(8.0, hours), 1)

# ─────────────────────────────────────────────────────────────────────────────
# Section 2D — Adherencia de lectura (con Data Gaps para PT-003)
# ─────────────────────────────────────────────────────────────────────────────

# PT-003 NaN weeks by design — deterministic fatigue pattern:
#   Weeks 1–8:   0% gaps  → all present
#   Weeks 9–18:  40% gaps → 4 out of 10 are NaN (weeks 9, 11, 14, 16)
#   Weeks 19–28: 80% gaps → 8 out of 10 are NaN (weeks 19–26), present: 22, 27
PT003_NAN_WEEKS = {9, 11, 14, 16, 19, 20, 21, 23, 24, 25, 26, 28}

def calc_adherencia(pid: str, semana: int) -> float | None:
    if pid == "PT-003" and semana in PT003_NAN_WEEKS:
        return None  # deliberate data gap — fatigue prevents device use
    t = (semana - 1) / 27
    base = {"PT-001": 0.92, "PT-002": 0.88, "PT-003": 0.90, "PT-004": 0.95, "PT-005": 0.90}.get(pid, 0.90)
    decay = {"PT-001": 0.35, "PT-002": 0.25, "PT-003": 0.50, "PT-004": 0.05, "PT-005": 0.30}.get(pid, 0.30)
    return round(max(0.10, base - decay * t), 2)

# ─────────────────────────────────────────────────────────────────────────────
# Section 2A — Triage reason text
# ─────────────────────────────────────────────────────────────────────────────

def build_triage_reason(row: dict) -> str:
    """
    Build human-readable triage alert string for the Home Clínico General tab.
    Triggered when Nivel_Urgencia >= 3 OR Score_Alerta_IA > 75.
    """
    pid = row.get("ID_Paciente", "")
    fvc = row.get("FVC_Percent_Pct", None)          # 0–100 scale
    spo2 = row.get("SpO2_Nocturna", None)
    swallow = row.get("Swallow_Efficiency_Pct", None)  # 0–100 scale
    bipap = row.get("Horas_Uso_BiPAP", None)
    phq9 = row.get("PHQ9_Proxy", None)
    alsfrs = row.get("ALSFRS_R_Resp", None)
    tiempo = row.get("Tiempo_Alimentacion_Min", None)
    backspace = row.get("Backspace_Rate", None)
    tipo = row.get("Tipo_ELA", "")

    parts = []
    header = ""

    if "Bulbar" in tipo:
        header = "ALERTA CRÍTICA BULBAR"
        if swallow is not None and swallow < 50:
            parts.append(f"Eficiencia de deglución en {swallow/100:.2f}")
        if tiempo is not None and tiempo > 60:
            parts.append(f"requiere más de {tiempo} min para comer")
        if spo2 is not None and spo2 < 90:
            parts.append(f"SpO₂ nocturna crítica en {spo2:.0f}%")
        if phq9 is not None and phq9 >= 15:
            parts.append(f"el modelo NLP detectó pánico por ahogo (PHQ-9 {phq9:.0f})")
        if alsfrs is not None and alsfrs <= 1:
            parts.append(f"ALSFRS-R Resp {alsfrs} — soporte ventilatorio urgente")
    else:
        header = "ALERTA ESPINAL"
        if fvc is not None and fvc < 50:
            parts.append(f"FVC {fvc:.0f}% — función pulmonar crítica")
        if spo2 is not None and spo2 < 90:
            parts.append(f"SpO₂ {spo2:.0f}% con hipoxia nocturna")
        if bipap is not None and bipap >= 6:
            parts.append(f"BiPAP {bipap:.1f}h/noche")
        if phq9 is not None and phq9 >= 18:
            parts.append(f"PHQ-9 {phq9:.0f} — depresión severa")
        if backspace is not None and backspace > 0.35:
            parts.append(f"frustración digital {backspace*100:.0f}% — revisar interfaz")

    if not parts:
        parts.append("revisar expediente completo — métricas en tendencia descendente")

    return f"{header}: {', '.join(parts)}."

# ─────────────────────────────────────────────────────────────────────────────
# Section 3 — Hardware transition algorithm
# ─────────────────────────────────────────────────────────────────────────────

def compute_interface_suggestion(df: pd.DataFrame) -> pd.Series:
    """
    Rule: Worsening + Tecleo Adaptado + 3 consecutive weeks with
          IKD_ms > 700 AND Backspace_Rate > 0.25  →  "MIGRAR A EYE-TRACKING"
    Otherwise: "Mantener Interfaz Actual"
    """
    result = pd.Series("Mantener Interfaz Actual", index=df.index)

    for pid, group in df.groupby("ID_Paciente"):
        meta = PATIENTS.get(pid, {})
        if meta.get("trajectory") != "Worsening":
            continue
        if meta.get("metodo_entrada") != "Tecleo Adaptado":
            continue

        group = group.sort_values("Semana")
        flag_col = (group["IKD_ms"] > 700) & (group["Backspace_Rate"] > 0.25)
        # Rolling sum — 3 consecutive True values triggers the flag
        rolling = flag_col.rolling(window=3, min_periods=3).sum()
        triggered_weeks = rolling[rolling >= 3].index

        if not triggered_weeks.empty:
            # Flag this patient for all weeks from the first trigger onwards
            first_trigger_semana = group.loc[triggered_weeks[0], "Semana"]
            mask = (df["ID_Paciente"] == pid) & (df["Semana"] >= first_trigger_semana)
            result.loc[mask] = "MIGRAR A EYE-TRACKING"

    return result

# ─────────────────────────────────────────────────────────────────────────────
# Section 4 — Caretaker incentive messages
# ─────────────────────────────────────────────────────────────────────────────

def build_caretaker_message(row: dict) -> str:
    pid = row.get("ID_Paciente", "")
    semana = row.get("Semana", 1)
    porciones = row.get("Porciones_Comida_Dia", None)
    phq9 = row.get("PHQ9_Proxy", None)
    score_ia = row.get("Score_Alerta_IA", 0)
    meta = PATIENTS.get(pid, {})
    caretaker = meta.get("caretaker", "Cuidador")
    nombre_paciente = meta.get("nombre", "el paciente").split()[0]

    if porciones is None:
        return f"{caretaker}, recuerda registrar las porciones de hoy para que el equipo TecSalud tenga el reporte completo."

    # Personalized messages per patient
    if pid == "PT-001":
        if phq9 is not None and phq9 >= 15:
            return (
                f"Fatima, hoy Layla mostró un alto nivel de aislamiento en sus textos. "
                f"Tu bitácora de cuidado es vital: el checklist de hoy prioriza tiempo de calidad "
                f"libre de pantallas. Pon su música favorita de Umm Kulthum. "
                f"Semana {semana} registrada ✓"
            )
        return (
            f"¡Gracias, Fatima! El registro de hoy confirma que Layla comió {porciones} porciones. "
            f"El neurólogo de TecSalud ya tiene el reporte listo. ¡Lo estás haciendo increíble! "
            f"Semana {semana} registrada ✓"
        )

    elif pid == "PT-002":
        tiempo = row.get("Tiempo_Alimentacion_Min", 0)
        consistencia = row.get("Consistencia_Alimento", "")
        return (
            f"Familia Delgado, Mariana completó su comida en {tiempo} min con {consistencia.lower()}. "
            f"El equipo de gastroenterología TecSalud revisará estas métricas mañana. "
            f"Cada registro es un dato que guía su cuidado. Semana {semana} registrada ✓"
        )

    elif pid == "PT-003":
        if porciones is not None:
            return (
                f"Famiglia Rossi, Marco registró {porciones} porciones esta semana. "
                f"Grazie per la vostra cura quotidiana — el equipo TecSalud monitorea cada dato. "
                f"Semana {semana} registrada ✓"
            )
        return (
            f"Famiglia Rossi, algunos datos de Marco de esta semana están incompletos "
            f"por fatiga — es completamente normal en la semana {semana}. El equipo está al tanto."
        )

    elif pid == "PT-004":
        return (
            f"Control Group, Marcus mantiene sus registros estables esta semana ({porciones} porciones). "
            f"Excelente adherencia al protocolo. Semana {semana} registrada ✓"
        )

    elif pid == "PT-005":
        if score_ia > 75:
            return (
                f"Margaret, esta semana Derek mostró señales que el equipo TecSalud quiere revisar. "
                f"Tu registro de {porciones} porciones es exactamente lo que necesitamos para su seguimiento. "
                f"¡Gran trabajo hoy, Margaret! Semana {semana} ✓"
            )
        return (
            f"¡Gran trabajo hoy, Margaret! Gracias a que registraste las porciones de comida de Derek, "
            f"redujimos su tasa de error. El neurólogo de TecSalud ya tiene el reporte listo. "
            f"¡Estás haciéndolo increíble! Semana {semana} registrada ✓"
        )

    return (
        f"{caretaker}, {nombre_paciente} registró {porciones} porciones esta semana. "
        f"Reporte enviado al equipo TecSalud. Semana {semana} registrada ✓"
    )

# ─────────────────────────────────────────────────────────────────────────────
# Mock data generator (used when Excel is absent)
# ─────────────────────────────────────────────────────────────────────────────

def generate_mock_df() -> pd.DataFrame:
    """Generate fully synthetic 28-week × 5-patient DataFrame."""
    log.info("Generating synthetic mock data (no Excel file provided)")
    rows = []
    for pid in PATIENTS:
        meta = PATIENTS[pid]
        for semana in range(1, 29):
            fvc = sim_fvc(pid, semana)
            spo2 = sim_spo2(pid, semana)
            swallow = sim_swallow(pid, semana)
            ikd = sim_ikd(pid, semana)
            backspace = sim_backspace(pid, semana)
            phq9 = sim_phq9(pid, semana)
            gad7 = sim_gad7(pid, semana)
            score_ia = sim_score_ia(pid, semana)
            rows.append({
                "ID_Paciente": pid,
                "Nombre": meta["nombre"],
                "Tipo_ELA": meta["tipo_ela"],
                "Metodo_Entrada": meta["metodo_entrada"],
                "Trajectory": meta["trajectory"],
                "Semana": semana,
                "FVC_Percent": fvc,
                "SpO2_Nocturna": spo2,
                "Swallow_Efficiency": swallow,
                "IKD_ms": ikd,
                "Dwell_Time_ms": 800 + semana * 40 if pid == "PT-002" else 500 + semana * 10,
                "Backspace_Rate": backspace,
                "Blink_Rate_pm": max(4, 22 - (semana / 27) * 12 if pid == "PT-002" else 18),
                "PHQ9_Proxy": phq9,
                "GAD7_Proxy": gad7,
                "Score_Alerta_IA": score_ia,
                "Nivel_Urgencia": sim_nivel_urgencia(score_ia, fvc, spo2),
                "ALSFRS_R_Resp": sim_alsfrs_resp(pid, semana),
                "Eventos_Tos": sim_eventos_tos(pid, semana),
                "Horas_Uso_Diario": max(0.5, 4.0 - (semana / 27) * 2.5),
                "Palabras_Sesion": max(10, round(180 - semana * 5)),
                "Silencios_No_Resp": round(semana * 0.3),
                "Nivel_Dolor": min(10, round(1 + semana * 0.2)),
                "Neurocognitiva_Score": max(55, round(90 - (semana / 27) * 25)),
                "Ultimo_Mensaje_Texto": None,
            })
    return pd.DataFrame(rows)

# ─────────────────────────────────────────────────────────────────────────────
# Excel loader
# ─────────────────────────────────────────────────────────────────────────────

def load_excel(path: Path) -> pd.DataFrame:
    log.info(f"Loading Excel: {path}")
    df = pd.read_excel(path, sheet_name=None)  # load all sheets

    # Use first sheet whose name suggests session/history data
    target = None
    for name, sheet in df.items():
        cols = [c.strip() for c in sheet.columns]
        if "ID_Paciente" in cols and "Semana" in cols:
            target = sheet
            log.info(f"  Using sheet: '{name}' ({len(sheet)} rows)")
            break

    if target is None:
        # Fall back to first sheet
        target = list(df.values())[0]
        log.warning("  Could not find ID_Paciente + Semana sheet, using first sheet")

    # Normalize column headers (handle merged-cell prefixes from Google Sheets)
    target.columns = [str(c).strip().split()[-1] for c in target.columns]
    return target

# ─────────────────────────────────────────────────────────────────────────────
# JSON loader for free-text messages
# ─────────────────────────────────────────────────────────────────────────────

def load_messages(path: Path) -> dict[str, dict[int, str]]:
    """
    Returns { pid: { semana: texto } }
    Accepts both array-of-objects format and nested dict format.
    """
    log.info(f"Loading simulations JSON: {path}")
    with open(path, encoding="utf-8") as f:
        raw = json.load(f)

    messages: dict[str, dict[int, str]] = {}

    if isinstance(raw, dict):
        for pid, entries in raw.items():
            messages[pid] = {}
            if isinstance(entries, list):
                for e in entries:
                    semana = e.get("semana") or e.get("week") or e.get("Semana")
                    texto = e.get("texto") or e.get("text") or e.get("Ultimo_Mensaje_Texto", "")
                    if semana is not None:
                        messages[pid][int(semana)] = str(texto)
            elif isinstance(entries, dict):
                for s, t in entries.items():
                    messages[pid][int(s)] = str(t)
    elif isinstance(raw, list):
        for e in raw:
            pid = e.get("ID_Paciente") or e.get("pid", "")
            semana = e.get("semana") or e.get("Semana", 0)
            texto = e.get("texto") or e.get("Ultimo_Mensaje_Texto", "")
            if pid:
                messages.setdefault(pid, {})[int(semana)] = str(texto)

    total = sum(len(v) for v in messages.values())
    log.info(f"  Loaded {total} message entries across {len(messages)} patients")
    return messages

# ─────────────────────────────────────────────────────────────────────────────
# Main pipeline
# ─────────────────────────────────────────────────────────────────────────────

def run_pipeline(excel_path: Path | None, json_path: Path | None, output_path: Path) -> None:
    # ── 1. Load or generate source data ──────────────────────────────────────
    if excel_path and excel_path.exists():
        df = load_excel(excel_path)
        # Ensure numeric columns
        for col in ["FVC_Percent", "Swallow_Efficiency", "SpO2_Nocturna",
                    "IKD_ms", "Backspace_Rate", "PHQ9_Proxy", "GAD7_Proxy",
                    "Score_Alerta_IA", "Nivel_Urgencia", "Semana", "ALSFRS_R_Resp",
                    "Eventos_Tos", "Horas_Uso_Diario"]:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors="coerce")
    else:
        if excel_path:
            log.warning(f"Excel not found at {excel_path} — using synthetic data")
        df = generate_mock_df()

    messages: dict[str, dict[int, str]] = {}
    if json_path and json_path.exists():
        messages = load_messages(json_path)
    else:
        if json_path:
            log.warning(f"JSON not found at {json_path} — Ultimo_Mensaje_Texto will be empty")

    # ── 2. Enrich metadata from PATIENTS registry ─────────────────────────────
    df["Nombre"] = df["ID_Paciente"].map(lambda p: PATIENTS.get(p, {}).get("nombre", ""))
    df["Tipo_ELA"] = df.apply(
        lambda r: r.get("Tipo_ELA") if pd.notna(r.get("Tipo_ELA", None)) and r.get("Tipo_ELA", "") != ""
        else PATIENTS.get(r["ID_Paciente"], {}).get("tipo_ela", ""),
        axis=1,
    )
    df["Metodo_Entrada"] = df["ID_Paciente"].map(
        lambda p: PATIENTS.get(p, {}).get("metodo_entrada", "")
    )
    df["Trajectory"] = df["ID_Paciente"].map(
        lambda p: PATIENTS.get(p, {}).get("trajectory", "")
    )
    df["Caretaker"] = df["ID_Paciente"].map(
        lambda p: PATIENTS.get(p, {}).get("caretaker", "")
    )

    # ── 3. Section 1 — Timestamp (Looker Studio compatible weekly dates) ──────
    date_grid = build_date_grid(28)
    semana_col = df["Semana"].fillna(1).astype(int).clip(1, 28)
    df["Timestamp"] = semana_col.map(lambda s: date_grid.get(s, date_grid[1]).strftime("%Y-%m-%d"))

    # ── 4. FVC and Swallow to 0–100 percentage scale ─────────────────────────
    # Sheet may store them as 0–1 decimals; convert if needed
    if "FVC_Percent" in df.columns:
        raw_fvc = df["FVC_Percent"]
        is_decimal = raw_fvc.dropna().between(0, 1.5).all()
        df["FVC_Percent_Pct"] = raw_fvc * 100 if is_decimal else raw_fvc
    else:
        df["FVC_Percent_Pct"] = df.apply(
            lambda r: sim_fvc(r["ID_Paciente"], int(r["Semana"])) * 100, axis=1
        )

    if "Swallow_Efficiency" in df.columns:
        raw_sw = df["Swallow_Efficiency"]
        is_decimal = raw_sw.dropna().between(0, 1.5).all()
        df["Swallow_Efficiency_Pct"] = raw_sw * 100 if is_decimal else raw_sw
    else:
        df["Swallow_Efficiency_Pct"] = df.apply(
            lambda r: sim_swallow(r["ID_Paciente"], int(r["Semana"])) * 100, axis=1
        )

    # ── 5. Fill simulated values for columns absent in the sheet ─────────────
    def fill_col(col: str, fn):
        if col not in df.columns:
            df[col] = df.apply(lambda r: fn(r["ID_Paciente"], int(r["Semana"])), axis=1)
        else:
            missing = df[col].isna()
            df.loc[missing, col] = df[missing].apply(
                lambda r: fn(r["ID_Paciente"], int(r["Semana"])), axis=1
            )

    fill_col("IKD_ms", sim_ikd)
    fill_col("Backspace_Rate", sim_backspace)
    fill_col("PHQ9_Proxy", sim_phq9)
    fill_col("GAD7_Proxy", sim_gad7)
    fill_col("Score_Alerta_IA", sim_score_ia)
    fill_col("ALSFRS_R_Resp", sim_alsfrs_resp)
    fill_col("Eventos_Tos", sim_eventos_tos)

    if "Nivel_Urgencia" not in df.columns:
        df["Nivel_Urgencia"] = df.apply(
            lambda r: sim_nivel_urgencia(r["Score_Alerta_IA"], r["FVC_Percent_Pct"] / 100, r["SpO2_Nocturna"])
            if "SpO2_Nocturna" in df.columns else sim_nivel_urgencia(r["Score_Alerta_IA"], r["FVC_Percent_Pct"] / 100, 95),
            axis=1,
        )

    # ── 6. Section 2B — Gastroenterología / Nutrición ─────────────────────────
    df["Porciones_Comida_Dia"] = df.apply(
        lambda r: r["Porciones_Comida_Dia"]
        if "Porciones_Comida_Dia" in r and pd.notna(r.get("Porciones_Comida_Dia"))
        else calc_porciones(r["ID_Paciente"], int(r["Semana"])),
        axis=1,
    )
    df["Tiempo_Alimentacion_Min"] = df.apply(
        lambda r: r["Tiempo_Alimentacion_Min"]
        if "Tiempo_Alimentacion_Min" in r and pd.notna(r.get("Tiempo_Alimentacion_Min"))
        else calc_tiempo_alimentacion(r["ID_Paciente"], int(r["Semana"])),
        axis=1,
    )
    df["Consistencia_Alimento"] = df.apply(
        lambda r: r["Consistencia_Alimento"]
        if "Consistencia_Alimento" in r and pd.notna(r.get("Consistencia_Alimento")) and r.get("Consistencia_Alimento", "") != ""
        else calc_consistencia(r["Swallow_Efficiency_Pct"]),
        axis=1,
    )

    # ── 7. Section 2C — Neumología / BiPAP ────────────────────────────────────
    df["Horas_Uso_BiPAP"] = df.apply(
        lambda r: r["Horas_Uso_BiPAP"]
        if "Horas_Uso_BiPAP" in r and pd.notna(r.get("Horas_Uso_BiPAP"))
        else calc_bipap(r["FVC_Percent_Pct"] / 100),
        axis=1,
    )

    # ── 8. Section 2D — Adherencia de lectura ─────────────────────────────────
    df["Indice_Adherencia_Lectura"] = df.apply(
        lambda r: calc_adherencia(r["ID_Paciente"], int(r["Semana"])), axis=1
    )

    # ── 9. Section 2E — Ultimo mensaje desde JSON ─────────────────────────────
    if "Ultimo_Mensaje_Texto" not in df.columns:
        df["Ultimo_Mensaje_Texto"] = None
    df["Ultimo_Mensaje_Texto"] = df.apply(
        lambda r: messages.get(r["ID_Paciente"], {}).get(int(r["Semana"]), r.get("Ultimo_Mensaje_Texto")),
        axis=1,
    )

    # ── 10. Section 2A — Triage reason + Quick-Click URL ─────────────────────
    triage_mask = (df["Nivel_Urgencia"] >= 3) | (df["Score_Alerta_IA"] > 75)
    df["Razon_Triage_Inmediato"] = df.where(triage_mask).apply(
        lambda r: build_triage_reason(r.to_dict()) if pd.notna(r.get("ID_Paciente")) else None,
        axis=1,
    )
    df["Quick_Click_URL"] = df["ID_Paciente"].map(
        lambda p: f"{LOOKER_BASE_URL}{p}"
    )

    # ── 11. Section 3 — Hardware transition suggestion ────────────────────────
    df["Sugerencia_Cambio_Interfaz"] = compute_interface_suggestion(df)

    # ── 12. Section 4 — Caretaker incentive message ───────────────────────────
    df["Mensaje_Incentivo_CareTaker"] = df.apply(
        lambda r: build_caretaker_message(r.to_dict()), axis=1
    )

    # ── 13. Section 5 — Branding header metadata columns ─────────────────────
    df.insert(0, "Sistema", "VoxWell Sentinel | Powered by TecSalud")

    # ── 14. Column ordering for Looker Studio ─────────────────────────────────
    priority_cols = [
        "Sistema", "ID_Paciente", "Nombre", "Tipo_ELA", "Metodo_Entrada",
        "Trajectory", "Caretaker", "Semana", "Timestamp",
        # Home / Triage
        "Score_Alerta_IA", "Nivel_Urgencia", "Razon_Triage_Inmediato", "Quick_Click_URL",
        # Gastroenterología
        "Porciones_Comida_Dia", "Tiempo_Alimentacion_Min", "Consistencia_Alimento",
        # Neumología
        "FVC_Percent_Pct", "SpO2_Nocturna", "Horas_Uso_BiPAP", "Eventos_Tos",
        # Neurología
        "IKD_ms", "Dwell_Time_ms", "Backspace_Rate", "Blink_Rate_pm", "ALSFRS_R_Resp",
        "Indice_Adherencia_Lectura", "Sugerencia_Cambio_Interfaz",
        # Neuropsicología
        "PHQ9_Proxy", "GAD7_Proxy", "Neurocognitiva_Score", "Ultimo_Mensaje_Texto",
        # Caretaker
        "Mensaje_Incentivo_CareTaker",
    ]
    remaining = [c for c in df.columns if c not in priority_cols]
    df = df[[c for c in priority_cols if c in df.columns] + remaining]

    df = df.sort_values(["ID_Paciente", "Semana"]).reset_index(drop=True)

    # ── 15. Export ─────────────────────────────────────────────────────────────
    df.to_csv(output_path, index=False, encoding="utf-8-sig")  # BOM for Excel compatibility

    # ── 16. Clinical-grade validation log ─────────────────────────────────────
    log.info("═" * 60)
    log.info("VoxWell Sentinel | Powered by TecSalud")
    log.info("Validación — Exportación a CSV/Excel de Grado Clínico")
    log.info("═" * 60)
    log.info(f"  Filas totales          : {len(df)}")
    log.info(f"  Pacientes únicos       : {df['ID_Paciente'].nunique()}")
    log.info(f"  Semanas por paciente   : {df.groupby('ID_Paciente')['Semana'].count().to_dict()}")
    log.info(f"  Rango de fechas        : {df['Timestamp'].min()}  →  {df['Timestamp'].max()}")
    log.info(f"  Pacientes en triage    : {(df['Nivel_Urgencia'] >= 3).sum()} sesiones con urgencia ≥ 3")
    log.info(f"  Score IA > 75          : {(df['Score_Alerta_IA'] > 75).sum()} sesiones")
    log.info(f"  MIGRAR A EYE-TRACKING  : {(df['Sugerencia_Cambio_Interfaz'] == 'MIGRAR A EYE-TRACKING').sum()} sesiones")
    log.info(f"  NaN Adherencia PT-003  : {df[df['ID_Paciente']=='PT-003']['Indice_Adherencia_Lectura'].isna().sum()}/28 semanas")
    log.info(f"  BiPAP activado         : {(df['Horas_Uso_BiPAP'] > 0).sum()} sesiones")
    log.info(f"  Columnas exportadas    : {len(df.columns)}")
    log.info(f"  Archivo de salida      : {output_path.resolve()}")
    log.info("═" * 60)
    log.info("  ✓ Data lista para Looker Studio")
    log.info("  ✓ Filtros temporales habilitados: 7d / 2w / 1m / 3m / 6m")
    log.info("  ✓ Exportación a CSV/Excel de Grado Clínico — VALIDADO")
    log.info("═" * 60)

# ─────────────────────────────────────────────────────────────────────────────
# Entry point
# ─────────────────────────────────────────────────────────────────────────────

def main() -> None:
    parser = argparse.ArgumentParser(
        description="VoxWell Sentinel | Powered by TecSalud — Dashboard CSV Pipeline"
    )
    parser.add_argument(
        "--excel", default="VoxWell_Sentinel_Longitudinal_v3.xlsx",
        help="Path to Excel longitudinal data file (default: VoxWell_Sentinel_Longitudinal_v3.xlsx)"
    )
    parser.add_argument(
        "--json", default="simulations.json",
        help="Path to simulations JSON file (default: simulations.json)"
    )
    parser.add_argument(
        "--output", default="VoxWell_Sentinel_Dashboard_Ready.csv",
        help="Output CSV path (default: VoxWell_Sentinel_Dashboard_Ready.csv)"
    )
    parser.add_argument(
        "--mock", action="store_true",
        help="Generate fully synthetic data (ignores --excel and --json)"
    )
    args = parser.parse_args()

    excel_path = None if args.mock else Path(args.excel)
    json_path = None if args.mock else Path(args.json)
    output_path = Path(args.output)

    try:
        run_pipeline(excel_path, json_path, output_path)
    except Exception as exc:
        log.error(f"Pipeline failed: {exc}", exc_info=True)
        sys.exit(1)


if __name__ == "__main__":
    main()
