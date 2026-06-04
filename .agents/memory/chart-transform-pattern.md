---
name: Chart data transform pattern
description: PatientDetail transforms ClinicalSession[] into chart-specific shapes; charts are pure display components
---

**Rule:** Chart components accept small typed interfaces, not raw ClinicalSession[]. PatientDetail does all transformation.

**Why:** Keeps chart components simple and reusable; transformation logic belongs where patient context (dashboardType) is known.

**How to apply:**
- PulmonologyChart: `{label, ikd?, fvc?}[]`
- GastroChart: `{label, swallow?, dwell?}[]` + `currentSwallow: number`
- NeuroChart: `{score, backspace}[]` (scatter, Neurocognitiva_Score vs Backspace_Rate)
- BaselineChart: `{label, ikd?, bpm?}[]`
- Use `formatSessionDate(ts)` to convert ISO timestamps to short date labels
- Use `connectNulls` on Recharts lines when data may have sparse fields
