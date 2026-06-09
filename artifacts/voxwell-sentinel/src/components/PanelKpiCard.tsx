import type { ReactNode } from "react";

type Status = "green" | "amber" | "red" | "teal" | "blue" | "neutral";

const STATUS_STYLES: Record<Status, { value: string; border: string; bg: string }> = {
  green:   { value: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-500/8"  },
  amber:   { value: "text-amber-400",   border: "border-amber-500/30",   bg: "bg-amber-500/8"    },
  red:     { value: "text-red-400",     border: "border-red-500/30",     bg: "bg-red-500/8"      },
  teal:    { value: "text-teal-400",    border: "border-teal-500/30",    bg: "bg-teal-500/8"     },
  blue:    { value: "text-[#178BB5]",   border: "border-[#178BB5]/30",   bg: "bg-[#178BB5]/8"    },
  neutral: { value: "text-gray-300",    border: "border-gray-700",       bg: "bg-gray-800/40"    },
};

interface Props {
  label: string;
  value: string | number | null | undefined;
  unit?: string;
  status: Status;
  sublabel?: string;
  icon?: ReactNode;
}

export function PanelKpiCard({ label, value, unit, status, sublabel, icon }: Props) {
  const s = STATUS_STYLES[status];
  const display = value == null ? "—" : typeof value === "number" ? value.toFixed(value % 1 === 0 ? 0 : 1) : value;
  return (
    <div className={`rounded-xl border ${s.border} ${s.bg} px-4 py-3 flex flex-col gap-1 min-w-[110px]`}>
      <div className="flex items-center gap-1.5 text-gray-400">
        {icon && <span className="w-3.5 h-3.5">{icon}</span>}
        <span className="text-[11px] font-medium uppercase tracking-wide leading-none">{label}</span>
      </div>
      <div className={`text-2xl font-bold leading-none ${s.value}`}>
        {display}
        {unit && value != null && <span className="text-sm font-normal ml-0.5 opacity-80">{unit}</span>}
      </div>
      {sublabel && <div className="text-[10px] text-gray-500 leading-none">{sublabel}</div>}
    </div>
  );
}
