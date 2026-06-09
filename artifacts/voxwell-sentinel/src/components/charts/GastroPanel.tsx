import { useState, useMemo } from "react";
import {
  ResponsiveContainer, ComposedChart, BarChart, Area, Line, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
} from "recharts";
import type { ClinicalSession } from "@workspace/api-client-react";
import { TimeRangeFilter, type TimeRange, filterSessions } from "@/components/TimeRangeFilter";
import { PanelKpiCard } from "@/components/PanelKpiCard";
import { Utensils, Clock, Droplets, Activity } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

const TT = { contentStyle: { backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6" }, itemStyle: { color: "#F3F4F6" } };
const fmt = (val: unknown, name: string): [string, string] => [typeof val === "number" ? val.toFixed(1) : String(val), name];

const CONSISTENCIA_COLORS: Record<string, string> = {
  "Sólido Regular":          "#10B981",
  "Dieta Suave":             "#F59E0B",
  "Puré Espeso":             "#F97316",
  "Líquidos con Espesante":  "#EF4444",
};
const CONSISTENCIA_BADGE: Record<string, string> = {
  "Sólido Regular":          "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  "Dieta Suave":             "bg-amber-500/15 text-amber-400 border-amber-500/30",
  "Puré Espeso":             "bg-orange-500/15 text-orange-400 border-orange-500/30",
  "Líquidos con Espesante":  "bg-red-500/15 text-red-400 border-red-500/30",
};
const CONSISTENCIA_EN: Record<string, string> = {
  "Sólido Regular":          "Regular Solid",
  "Dieta Suave":             "Soft Diet",
  "Puré Espeso":             "Thick Puree",
  "Líquidos con Espesante":  "Thickened Liquids",
};

export function GastroPanel({ sessions }: { sessions: ClinicalSession[] }) {
  const { lang } = useApp();
  const es = lang === "es";

  const [range, setRange] = useState<TimeRange>("3m");
  const filtered = useMemo(() => filterSessions(sessions, range), [sessions, range]);
  const last = filtered[filtered.length - 1];

  const data = filtered.map((s) => ({
    label: `S${s.semana ?? ""}`,
    swallow: s.swallowEfficiency ?? undefined,
    tiempo: s.tiempoAlimentacionMin ?? undefined,
    porciones: s.porcionesComidaDia ?? undefined,
    consistencia: s.consistenciaAlimento ?? undefined,
  }));

  const swallow = last?.swallowEfficiency;
  const porciones = last?.porcionesComidaDia;
  const tiempo = last?.tiempoAlimentacionMin;
  const consistencia = last?.consistenciaAlimento;

  const hasSwallow = data.some((d) => d.swallow != null);
  const hasPorciones = data.some((d) => d.porciones != null);

  const consistenciaDisplay = consistencia
    ? (es ? consistencia : (CONSISTENCIA_EN[consistencia] ?? consistencia))
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {es ? "Gastroenterología — Nutrición" : "Gastroenterology — Nutrition"}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {es
              ? "Deglución · Porciones · Tiempo alimentación · Consistencia"
              : "Swallowing · Portions · Meal time · Consistency"}
          </p>
        </div>
        <TimeRangeFilter selected={range} onChange={setRange} count={filtered.length} />
      </div>

      <div className="flex flex-wrap gap-3">
        <PanelKpiCard label={es ? "Deglución" : "Swallowing"} value={swallow != null ? Math.round(swallow) : null} unit="%"
          icon={<Activity className="w-3.5 h-3.5" />}
          status={swallow == null ? "neutral" : swallow >= 70 ? "green" : swallow >= 50 ? "amber" : "red"}
          sublabel={swallow != null ? (swallow < 50 ? (es ? "Crítica — intervenir" : "Critical — intervene") : swallow < 70 ? (es ? "Vigilar" : "Monitor") : (es ? "Normal" : "Normal")) : undefined} />
        <PanelKpiCard label={es ? "Porciones/día" : "Portions/day"} value={porciones ?? null} icon={<Utensils className="w-3.5 h-3.5" />}
          status={porciones == null ? "neutral" : porciones >= 3 ? "green" : porciones >= 2 ? "amber" : "red"}
          sublabel={porciones != null ? (porciones < 2 ? (es ? "Riesgo PEG" : "PEG risk") : porciones < 3 ? (es ? "Reducida" : "Reduced") : (es ? "Normal" : "Normal")) : undefined} />
        <PanelKpiCard label={es ? "Tiempo comida" : "Meal time"} value={tiempo != null ? Math.round(tiempo) : null} unit="min"
          icon={<Clock className="w-3.5 h-3.5" />}
          status={tiempo == null ? "neutral" : tiempo <= 30 ? "green" : tiempo <= 60 ? "amber" : "red"}
          sublabel={tiempo != null ? (tiempo > 60 ? (es ? "Fatiga severa" : "Severe fatigue") : tiempo > 30 ? (es ? "Lento" : "Slow") : (es ? "Normal" : "Normal")) : undefined} />
        {consistenciaDisplay && (
          <div className={`rounded-xl border px-4 py-3 flex flex-col gap-1 ${CONSISTENCIA_BADGE[consistencia ?? ""] ?? "bg-gray-800/40 border-gray-700 text-gray-300"}`}>
            <span className="text-[11px] font-medium uppercase tracking-wide leading-none flex items-center gap-1">
              <Droplets className="w-3 h-3" /> {es ? "Consistencia" : "Consistency"}
            </span>
            <span className="text-sm font-bold leading-snug">{consistenciaDisplay}</span>
          </div>
        )}
      </div>

      {hasSwallow && (
        <div className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {es ? "Eficiencia Deglución (%) · Tiempo Alimentación (min)" : "Swallowing Efficiency (%) · Meal Time (min)"}
          </p>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 10, right: 50, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="gSwallow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2DD4BF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2DD4BF" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="label" stroke="#6B7280" tick={{ fill: "#6B7280", fontSize: 11 }}
                  interval={Math.max(0, Math.floor(data.length / 8) - 1)} />
                <YAxis yAxisId="l" domain={[0, 100]} stroke="#2DD4BF" tick={{ fill: "#2DD4BF", fontSize: 11 }}
                  label={{ value: es ? "Deglu. %" : "Swallow %", angle: -90, position: "insideLeft", fill: "#2DD4BF", fontSize: 11 }} />
                <YAxis yAxisId="r" orientation="right" domain={[0, 120]} stroke="#F59E0B"
                  tick={{ fill: "#F59E0B", fontSize: 11 }}
                  label={{ value: es ? "Tiempo (min)" : "Time (min)", angle: 90, position: "insideRight", fill: "#F59E0B", fontSize: 11 }} />
                <Tooltip {...TT} formatter={fmt} />
                <ReferenceLine yAxisId="l" y={70} stroke="#10B981" strokeDasharray="5 3" label={{ value: es ? "Normal 70%" : "Normal 70%", fill: "#10B981", fontSize: 10 }} />
                <ReferenceLine yAxisId="l" y={50} stroke="#EF4444" strokeDasharray="5 3" label={{ value: es ? "Crítico 50%" : "Critical 50%", fill: "#EF4444", fontSize: 10 }} />
                <ReferenceLine yAxisId="r" y={60} stroke="#F97316" strokeDasharray="5 3" label={{ value: es ? "Fatiga 60min" : "Fatigue 60min", fill: "#F97316", fontSize: 10 }} />
                <Area yAxisId="l" type="monotone" dataKey="swallow" stroke="#2DD4BF" strokeWidth={2}
                  fill="url(#gSwallow)" name={es ? "Deglución (%)" : "Swallowing (%)"} connectNulls />
                <Line yAxisId="r" type="monotone" dataKey="tiempo" stroke="#F59E0B" strokeWidth={2}
                  dot={{ r: 3, fill: "#F59E0B" }} name={es ? "Tiempo (min)" : "Time (min)"} connectNulls />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {hasPorciones && (
        <div className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {es ? "Porciones / día" : "Portions / day"}
          </p>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="label" stroke="#6B7280" tick={{ fill: "#6B7280", fontSize: 10 }}
                  interval={Math.max(0, Math.floor(data.length / 8) - 1)} />
                <YAxis domain={[0, 5]} stroke="#9CA3AF" tick={{ fill: "#9CA3AF", fontSize: 10 }} />
                <Tooltip {...TT} formatter={(v: unknown) => [`${typeof v === "number" ? v.toFixed(1) : v} ${es ? "porciones" : "portions"}`, es ? "Porciones/día" : "Portions/day"]} />
                <ReferenceLine y={3} stroke="#10B981" strokeDasharray="5 3" label={{ value: es ? "Normal 3" : "Normal 3", fill: "#10B981", fontSize: 10 }} />
                <ReferenceLine y={2} stroke="#EF4444" strokeDasharray="5 3" label={{ value: es ? "Riesgo PEG 2" : "PEG Risk 2", fill: "#EF4444", fontSize: 10 }} />
                <Bar dataKey="porciones" name={es ? "Porciones" : "Portions"} radius={[4, 4, 0, 0]}>
                  {data.map((d, i) => (
                    <Cell key={i}
                      fill={(d.porciones ?? 0) >= 3 ? "#10B981" : (d.porciones ?? 0) >= 2 ? "#F59E0B" : "#EF4444"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {data.some((d) => d.consistencia) && (
        <div className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {es ? "Evolución Consistencia Alimentaria" : "Food Consistency Timeline"}
          </p>
          <div className="flex flex-wrap gap-2">
            {data.filter((d) => d.consistencia).map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: CONSISTENCIA_COLORS[d.consistencia ?? ""] ?? "#6B7280" }}
                  title={es ? (d.consistencia ?? "") : (CONSISTENCIA_EN[d.consistencia ?? ""] ?? d.consistencia ?? "")}
                />
                <span className="text-[9px] text-gray-500 font-mono">{d.label}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 mt-3 text-[10px]">
            {Object.entries(CONSISTENCIA_COLORS).map(([esLabel, color]) => (
              <div key={esLabel} className="flex items-center gap-1 text-gray-400">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                {es ? esLabel : (CONSISTENCIA_EN[esLabel] ?? esLabel)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
