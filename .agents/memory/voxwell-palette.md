---
name: VoxWell Sentinel color palette
description: Official Pantone-graded color tokens for VoxWell Sentinel; replaces generic blues
---

## Palette

| Role | HEX | Pantone | Used for |
|------|-----|---------|----------|
| Deep Medical Blue | #0A192F | 2965 C | dark backgrounds, light-mode typography |
| Cyan Brillante | #00E6E6 | 306 C | primary accent, "Normal" status, links |
| Dorado Metálico | #BFAF7C | 871 C | alert/vigilance borders, shield icon |
| Rojo Carmesí | #D72638 | 186 C | critical triage, emergency alerts |

## Inline Tailwind tokens
- `bg-[#0A192F]` dark bg, `bg-[#0D2137]` dark card
- `text-[#00E6E6]` / `border-[#00E6E6]` primary accent
- `text-[#BFAF7C]` / `border-[#BFAF7C]` alert/dorado
- `text-[#D72638]` / `bg-[#D72638]` critical

## CSS variables (index.css)
- Light: background #EDF2F7, foreground #0A192F, primary #00E6E6
- Dark: background #0A192F, card #0D2137, primary #00E6E6

**Why:** Per official VoxWell brand guide (Pantone grado clínico). Future color changes must update both the CSS variables AND global inline hex tokens in src/ files.

**How to apply:** When adding new UI, use the Tailwind inline tokens above. Never reintroduce the old tokens (#178BB5, #EAA92A, #FF2E63, #66FCF1, #0F1623).
