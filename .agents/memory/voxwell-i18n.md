---
name: VoxWell i18n pattern
description: How translations are structured across panels and i18n.ts in VoxWell Sentinel
---

## Rule
Specialty panels (NeumologiaPanel, NeurologiaPanel, PsicologiaPanel, GastroPanel) call `useApp()` directly to get `lang` — they do NOT receive lang as a prop. Panel-specific strings use inline `lang === "es" ? "..." : "..."` ternaries. Only navigation/UI-level keys (tab names, column headers, button labels) go into i18n.ts.

**Why:** Keeps prop interfaces clean (only `sessions` prop needed); panels are self-contained; avoids bloating i18n.ts with ~100 panel-specific strings.

**How to apply:** When adding new panel strings, always use inline ternaries inside the panel. When adding tab/header/button/badge strings, add to i18n.ts `es` and `en` objects.

## Consistencia localization
`consistenciaAlimento` API values are always Spanish ("Sólido Regular", "Dieta Suave", "Puré Espeso", "Líquidos con Espesante"). GastroPanel has a `CONSISTENCIA_EN` map to display English equivalents. The CONSISTENCIA_COLORS and CONSISTENCIA_BADGE records still use Spanish keys (they match API values).
