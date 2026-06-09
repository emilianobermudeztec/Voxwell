import type { TrendResult } from "@/lib/clinicalTrends";

interface TrendCardProps {
  trend: TrendResult;
  lang: string;
}

export function TrendCard({ trend, lang }: TrendCardProps) {
  const es = lang === "es";

  // Arrow direction: does the value going up hurt or help?
  // worseWhenHigher=true  → up=bad (red), down=good (green)
  // worseWhenHigher=false → up=good (green), down=bad (red)
  const getDeltaColor = () => {
    if (trend.deltaPercent == null) return "text-gray-500";
    // 0 = stable = non-worsening = green (spec: "verde si mejora o estable")
    if (trend.deltaPercent === 0) return "text-emerald-400";
    const goingUp = trend.deltaPercent > 0;
    const isWorsening = trend.worseWhenHigher ? goingUp : !goingUp;
    return isWorsening ? "text-red-400" : "text-emerald-400";
  };

  const getArrow = () => {
    if (trend.deltaPercent == null || trend.deltaPercent === 0) return "→";
    return trend.deltaPercent > 0 ? "↑" : "↓";
  };

  const borderColor = trend.isBad
    ? "border-red-500/40"
    : "border-gray-700/50";

  const badgeBg = trend.isBad
    ? "bg-red-500/10 text-red-400"
    : "bg-emerald-500/10 text-emerald-400";

  if (trend.insufficientData) {
    return (
      <div className={`bg-[#1a2235] border ${borderColor} rounded-xl p-4 flex flex-col gap-2`}>
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{trend.label}</p>
        <p className="text-xl font-bold text-white">
          {trend.currentDisplay.toFixed(1)}<span className="text-xs text-gray-500 ml-1">{trend.unit}</span>
        </p>
        <p className="text-xs text-gray-600 italic">
          {es ? "Datos insuficientes (< 4 sem.)" : "Insufficient data (< 4 wk)"}
        </p>
      </div>
    );
  }

  return (
    <div className={`bg-[#1a2235] border ${borderColor} rounded-xl p-4 flex flex-col gap-1`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{trend.label}</p>
        {trend.isBad && (
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${badgeBg}`}>
            {es ? "Alerta" : "Alert"}
          </span>
        )}
      </div>

      <p className="text-2xl font-bold text-white leading-none mt-1">
        {trend.currentDisplay.toFixed(1)}
        <span className="text-sm text-gray-500 font-normal ml-1">{trend.unit}</span>
      </p>

      {trend.deltaPercent != null && (
        <div className={`flex items-center gap-1 text-sm font-semibold ${getDeltaColor()}`}>
          <span>{getArrow()}</span>
          <span>{Math.abs(trend.deltaPercent).toFixed(1)}%</span>
        </div>
      )}

      {trend.previousDisplay != null && trend.previousWeek != null && (
        <p className="text-[10px] text-gray-600 leading-none mt-0.5">
          {es ? "vs" : "vs"} S{trend.previousWeek}: {trend.previousDisplay.toFixed(1)}{trend.unit}
        </p>
      )}
    </div>
  );
}
