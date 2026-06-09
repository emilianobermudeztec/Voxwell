---
name: VoxWell Sugerencia_Cambio_Interfaz algorithm
description: When to flag sessions with the eye-tracking migration suggestion
---

## Rule
Only applies when: `trajectory === "Worsening"` AND `inputMethod === "keyboard"`.

Find consecutive qualifying sessions (sorted by semana): qualifying = IKD > 700 AND backspaceRate > 0.25. A run is consecutive when gap between semana values ≤ 2 (allows 1 missing week). If a run length ≥ 3, flag ALL sessions in that run.

Returns `Set<number>` of semana values that are flagged.

**Why:** Per clinical spec — 3 consecutive weeks of high IKD + high backspace in a worsening keyboard patient suggests eye-tracking migration. The ≤2 gap tolerance handles missing weeks in the dataset.

**How to apply:** `computeInterfaceSuggestions(sessions, trajectory, inputMethod)` is defined before PatientDetail component. Call with `useMemo`. The Set is also used in the CSV export to write "MIGRAR A EYE-TRACKING" in the `Sugerencia_Cambio_Interfaz` column.
