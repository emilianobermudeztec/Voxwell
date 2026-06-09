// Pure frontend helpers — no API calls, no side effects.
// computeTrends:  per-metric delta over the last ~4 weeks.
// detectAlerts:   chronological list of threshold-crossing events.

import type { ClinicalSession } from "@workspace/api-client-react";

// ── Types ────────────────────────────────────────────────────────────────────

export interface TrendResult {
  key: string;
  label: string;
  unit: string;
  currentDisplay: number;
  previousDisplay: number | null;
  currentWeek: number | null;
  previousWeek: number | null;
  deltaPercent: number | null;
  worseWhenHigher: boolean;
  isBad: boolean;
  insufficientData: boolean;
}

export interface AlertEvent {
  semana: number;
  metric: string;
  severity: "warning" | "critical";
  description: string;
  iconKey: string;
  direction: "bad" | "recovered";
}

// ── Metric catalogue ─────────────────────────────────────────────────────────

interface MetricCfg {
  key: keyof ClinicalSession;
  label: string;
  unit: string;
  worseWhenHigher: boolean;
  threshold: number;
  severity: "warning" | "critical";
  /** Transform raw value to display value (e.g. 0-1 → 0-100 for backspaceRate) */
  toDisplay: (v: number) => number;
  iconKey: string;
  /** Include this metric in computeTrends (trend cards). Default: true. */
  showTrend: boolean;
  /** Include this metric in detectAlerts. Default: true. */
  alertable: boolean;
}

// Spec-defined sets:
//   Trend cards : FVC, BPM, Swallow, IKD, Dwell, Backspace
//   Alert events: FVC, Swallow, Backspace, BPM, Dwell, SpO₂
const METRICS: MetricCfg[] = [
  {
    key: "fvcPercent",
    label: "FVC",
    unit: "%",
    worseWhenHigher: false,
    threshold: 60,
    severity: "critical",
    toDisplay: (v) => v,
    iconKey: "wind",
    showTrend: true,
    alertable: true,
  },
  {
    key: "bpmPromedio",
    label: "BPM",
    unit: "bpm",
    worseWhenHigher: true,
    threshold: 100,
    severity: "warning",
    toDisplay: (v) => v,
    iconKey: "heart",
    showTrend: true,
    alertable: true,
  },
  {
    key: "swallowEfficiency",
    label: "Deglución",
    unit: "%",
    worseWhenHigher: false,
    threshold: 55,
    severity: "critical",
    toDisplay: (v) => v,
    iconKey: "utensils",
    showTrend: true,
    alertable: true,
  },
  {
    key: "ikdMs",
    label: "IKD",
    unit: "ms",
    worseWhenHigher: true,
    threshold: 500,
    severity: "warning",
    toDisplay: (v) => v,
    iconKey: "keyboard",
    showTrend: true,
    alertable: false, // in trend cards only; not in clinical alert set
  },
  {
    key: "dwellTimeMs",
    label: "Dwell Time",
    unit: "ms",
    worseWhenHigher: true,
    threshold: 1500,
    severity: "warning",
    toDisplay: (v) => v,
    iconKey: "eye",
    showTrend: true,
    alertable: true,
  },
  {
    key: "spo2Nocturna",
    label: "SpO₂",
    unit: "%",
    worseWhenHigher: false,
    threshold: 92,
    severity: "critical",
    toDisplay: (v) => v,
    iconKey: "activity",
    showTrend: false, // in alert events only; not in trend card set
    alertable: true,
  },
  {
    key: "backspaceRate",
    label: "Backspace",
    unit: "%",
    worseWhenHigher: true,
    threshold: 0.25,          // raw 0-1; display converts to %
    severity: "warning",
    toDisplay: (v) => v * 100,
    iconKey: "clock",
    showTrend: true,
    alertable: true,
  },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

function isBadValue(raw: number, cfg: MetricCfg): boolean {
  return cfg.worseWhenHigher ? raw > cfg.threshold : raw < cfg.threshold;
}

function pctDelta(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / Math.abs(previous)) * 100;
}

// ── computeTrends ─────────────────────────────────────────────────────────────

/**
 * For each trend-card metric present in the session history, compute:
 *   • current value (most recent session)
 *   • previous value (session at/before semana - 4 — strictly ≥4 weeks back)
 *   • delta %
 * Returns only metrics that have at least one data point.
 * `insufficientData` is true when no session exists at least 4 semanas before the current one.
 */
export function computeTrends(sessions: ClinicalSession[]): TrendResult[] {
  const results: TrendResult[] = [];

  for (const cfg of METRICS) {
    if (!cfg.showTrend) continue;

    const valid = sessions.filter((s) => (s[cfg.key] as number | null | undefined) != null);
    if (valid.length === 0) continue;

    const currentSession = valid[valid.length - 1];
    const currentRaw = currentSession[cfg.key] as number;
    const currentWeek = currentSession.semana ?? null;

    // Find the latest session whose semana ≤ currentWeek - 4 (strict 4-week minimum)
    let previousSession: ClinicalSession | null = null;
    if (currentWeek != null) {
      const cutoff = currentWeek - 4;
      for (let i = valid.length - 2; i >= 0; i--) {
        const sw = valid[i].semana ?? Infinity;
        if (sw <= cutoff) {
          previousSession = valid[i];
          break;
        }
      }
    }

    // Sufficient history only when we found a session at ≥4-week distance
    const hasAdequateHistory = previousSession != null;
    const previousRaw = hasAdequateHistory ? (previousSession![ cfg.key] as number) : null;
    const previousWeek = previousSession?.semana ?? null;

    const delta = hasAdequateHistory && previousRaw != null
      ? parseFloat(pctDelta(currentRaw, previousRaw).toFixed(1))
      : null;

    results.push({
      key: cfg.key as string,
      label: cfg.label,
      unit: cfg.unit,
      currentDisplay: parseFloat(cfg.toDisplay(currentRaw).toFixed(1)),
      previousDisplay: hasAdequateHistory && previousRaw != null
        ? parseFloat(cfg.toDisplay(previousRaw).toFixed(1))
        : null,
      currentWeek,
      previousWeek,
      deltaPercent: delta,
      worseWhenHigher: cfg.worseWhenHigher,
      isBad: isBadValue(currentRaw, cfg),
      insufficientData: !hasAdequateHistory,
    });
  }

  return results;
}

// ── detectAlerts ─────────────────────────────────────────────────────────────

/**
 * Scan session history and emit an AlertEvent every time an alertable metric
 * crosses its clinical threshold (into the "bad" zone or back to "ok").
 * Events are sorted chronologically by semana.
 */
export function detectAlerts(sessions: ClinicalSession[]): AlertEvent[] {
  const events: AlertEvent[] = [];

  for (const cfg of METRICS) {
    if (!cfg.alertable) continue;

    const valid = sessions
      .filter((s) => (s[cfg.key] as number | null | undefined) != null)
      .sort((a, b) => (a.semana ?? 0) - (b.semana ?? 0));

    if (valid.length < 2) continue;

    let prevBad = isBadValue(valid[0][cfg.key] as number, cfg);

    for (let i = 1; i < valid.length; i++) {
      const raw = valid[i][cfg.key] as number;
      const currBad = isBadValue(raw, cfg);
      const semana = valid[i].semana ?? i;
      const displayVal = cfg.toDisplay(raw).toFixed(1);
      const prevDisplayVal = cfg.toDisplay(valid[i - 1][cfg.key] as number).toFixed(1);

      if (!prevBad && currBad) {
        const dir = cfg.worseWhenHigher ? "↑" : "↓";
        events.push({
          semana,
          metric: cfg.label,
          severity: cfg.severity,
          direction: "bad",
          iconKey: cfg.iconKey,
          description: `${cfg.label} ${dir} ${prevDisplayVal}→${displayVal}${cfg.unit} (umbral ${cfg.toDisplay(cfg.threshold).toFixed(0)}${cfg.unit})`,
        });
      } else if (prevBad && !currBad) {
        const dir = cfg.worseWhenHigher ? "↓" : "↑";
        events.push({
          semana,
          metric: cfg.label,
          severity: "warning",
          direction: "recovered",
          iconKey: cfg.iconKey,
          description: `${cfg.label} ${dir} recuperado: ${displayVal}${cfg.unit}`,
        });
      }

      prevBad = currBad;
    }
  }

  return events.sort((a, b) => a.semana - b.semana);
}
