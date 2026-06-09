import type { ClinicalSession } from "@workspace/api-client-react";
import { useApp } from "@/contexts/AppContext";

export type TimeRange = "today" | "1w" | "2w" | "1m" | "3m" | "6m";

export const TIME_RANGES: Array<{ key: TimeRange; labelEs: string; labelEn: string; weeks: number }> = [
  { key: "today", labelEs: "Hoy",    labelEn: "Today",  weeks: 1  },
  { key: "1w",    labelEs: "1 Sem",  labelEn: "1 Wk",   weeks: 1  },
  { key: "2w",    labelEs: "2 Sem",  labelEn: "2 Wk",   weeks: 2  },
  { key: "1m",    labelEs: "1 Mes",  labelEn: "1 Mo",   weeks: 4  },
  { key: "3m",    labelEs: "3 M",    labelEn: "3 M",    weeks: 13 },
  { key: "6m",    labelEs: "6 M",    labelEn: "6 M",    weeks: 28 },
];

export function filterSessions(sessions: ClinicalSession[], range: TimeRange): ClinicalSession[] {
  if (!sessions.length) return sessions;
  if (range === "today") {
    const last = sessions[sessions.length - 1];
    return last ? [last] : [];
  }
  const weeks = TIME_RANGES.find((r) => r.key === range)?.weeks ?? 28;
  const maxSemana = Math.max(...sessions.map((s) => s.semana ?? 0));
  return sessions.filter((s) => (s.semana ?? 0) > maxSemana - weeks);
}

interface Props {
  selected: TimeRange;
  onChange: (r: TimeRange) => void;
  count?: number;
}

export function TimeRangeFilter({ selected, onChange, count }: Props) {
  const { lang } = useApp();
  return (
    <div className="flex items-center gap-2">
      {count !== undefined && (
        <span className="text-xs text-gray-500 dark:text-gray-500 font-mono mr-1">
          {count} {lang === "es" ? "sesiones" : "sessions"}
        </span>
      )}
      <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-[#0A192F] rounded-lg p-1 border border-gray-200 dark:border-gray-700">
        {TIME_RANGES.map((r) => (
          <button
            key={r.key}
            onClick={() => onChange(r.key)}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all whitespace-nowrap ${
              selected === r.key
                ? "bg-[#00E6E6] text-white shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800"
            }`}
          >
            {lang === "es" ? r.labelEs : r.labelEn}
          </button>
        ))}
      </div>
    </div>
  );
}
