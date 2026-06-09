import { AlertTriangle, CheckCircle2, Wind, Heart, Keyboard, Eye, Activity, Clock, Utensils } from "lucide-react";
import type { AlertEvent } from "@/lib/clinicalTrends";

interface AlertTimelineProps {
  events: AlertEvent[];
  lang: string;
}

function IconForKey({ iconKey, className }: { iconKey: string; className?: string }) {
  const cls = className ?? "w-4 h-4";
  switch (iconKey) {
    case "wind":     return <Wind className={cls} />;
    case "heart":    return <Heart className={cls} />;
    case "keyboard": return <Keyboard className={cls} />;
    case "eye":      return <Eye className={cls} />;
    case "activity": return <Activity className={cls} />;
    case "clock":    return <Clock className={cls} />;
    case "utensils": return <Utensils className={cls} />;
    default:         return <AlertTriangle className={cls} />;
  }
}

export function AlertTimeline({ events, lang }: AlertTimelineProps) {
  const es = lang === "es";

  if (events.length === 0) {
    return (
      <p className="text-sm text-gray-500 italic py-4 text-center">
        {es ? "Sin alertas históricas detectadas." : "No historical alerts detected."}
      </p>
    );
  }

  return (
    <div className="relative pl-6">
      {/* Vertical line */}
      <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gray-700/60" />

      <div className="flex flex-col gap-3">
        {events.map((ev, idx) => {
          const isBad = ev.direction === "bad";
          const colorCls = isBad
            ? ev.severity === "critical"
              ? "text-red-400 bg-red-500/10 border-red-500/30"
              : "text-amber-400 bg-amber-500/10 border-amber-500/30"
            : "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";

          const dotColor = isBad
            ? ev.severity === "critical" ? "bg-red-500" : "bg-amber-400"
            : "bg-emerald-500";

          return (
            <div key={idx} className="relative flex items-start gap-3">
              {/* Timeline dot */}
              <div className={`absolute -left-6 mt-[5px] w-3 h-3 rounded-full border-2 border-[#0F1623] ${dotColor} z-10`} />

              <div className={`flex-1 flex items-start gap-3 rounded-lg border px-3 py-2.5 ${colorCls}`}>
                <div className="flex-shrink-0 mt-0.5">
                  {isBad ? (
                    <IconForKey iconKey={ev.iconKey} className="w-4 h-4" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium leading-snug">{ev.description}</p>
                </div>

                <div className="flex-shrink-0 text-right">
                  <span className="text-[10px] font-mono font-bold opacity-70">
                    S{ev.semana}
                  </span>
                  {isBad && (
                    <p className="text-[9px] opacity-60 uppercase tracking-wide">
                      {ev.severity === "critical" ? (es ? "Crítico" : "Critical") : (es ? "Alerta" : "Warning")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
