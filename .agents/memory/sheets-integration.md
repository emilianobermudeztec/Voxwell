---
name: Google Sheets live integration
description: How the API server fetches and caches Google Sheets CSV data for VoxWell Sentinel
---

The backend route fetches two Google Sheets CSVs via the gviz/tq CSV export endpoint.
No API key required — the sheet is public.

**Why:** ALS clinical records are managed in Google Sheets; the API surfaces them as REST endpoints.

**How to apply:**
- Sheet ID: 15YLUIeEZs2uc581z-mdMR0TvXr170lMgk8iL_-Q71TQ
- CSV endpoint pattern: `https://docs.google.com/spreadsheets/d/{ID}/gviz/tq?tqx=out:csv&sheet={SheetName}`
- Sheets: `Pacientes_Master` (patients), `Historico_Clinico` (sessions)
- Numbers use European decimal comma → must replace "," with "." before parseFloat
- 30-second in-memory cache in the route to avoid hitting Google rate limits
- Use Node 24 native `fetch()` — no need for axios or node-fetch
