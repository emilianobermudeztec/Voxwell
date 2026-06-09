import { useState, useMemo } from "react";
import {
  ResponsiveContainer, ComposedChart, AreaChart, Area, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ReferenceArea,
} from "recharts";
import type { ClinicalSession } from "@workspace/api-client-react";
import { TimeRangeFilter, type TimeRange, filterSessions } from "@/components/TimeRangeFilter";
import { PanelKpiCard } from "@/components/PanelKpiCard";
import { Brain, Heart, AlertCircle } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

const TT = { contentStyle: { backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6" }, itemStyle: { color: "#F3F4F6" } };
const fmt = (val: unknown, name: string): [string, string] => [typeof val === "number" ? val.toFixed(1) : String(val), name];

function phq9Label(v: number, es: boolean): string {
  if (v < 5)  return es ? "Mínimo"    : "Minimal";
  if (v < 10) return es ? "Leve"      : "Mild";
  if (v < 15) return es ? "Moderado"  : "Moderate";
  if (v < 20) return es ? "Severo"    : "Severe";
  return              es ? "Muy severo" : "Very severe";
}
function phq9Status(v: number): "green" | "teal" | "amber" | "red" {
  if (v < 5)  return "green";
  if (v < 10) return "teal";
  if (v < 15) return "amber";
  return "red";
}
function gad7Label(v: number, es: boolean): string {
  if (v < 5)  return es ? "Mínimo"   : "Minimal";
  if (v < 10) return es ? "Leve"     : "Mild";
  if (v < 15) return es ? "Moderado" : "Moderate";
  return              es ? "Severo"   : "Severe";
}
function gad7Status(v: number): "green" | "teal" | "amber" | "red" {
  if (v < 5)  return "green";
  if (v < 10) return "teal";
  if (v < 15) return "amber";
  return "red";
}

export function PsicologiaPanel({ sessions }: { sessions: ClinicalSession[] }) {
  const { lang } = useApp();
  const es = lang === "es";

  const [range, setRange] = useState<TimeRange>("3m");
  const filtered = useMemo(() => filterSessions(sessions, range), [sessions, range]);
  const last = filtered[filtered.length - 1];

  const data = filtered.map((s) => ({
    label: `S${s.semana ?? ""}`,
    phq9: s.phq9Proxy ?? undefined,
    gad7: s.gad7Proxy ?? undefined,
    neuro: s.neurocognitivaScore ?? undefined,
  }));

  const phq9 = last?.phq9Proxy;
  const gad7 = last?.gad7Proxy;
  const neuro = last?.neurocognitivaScore;
  const score = last?.scoreAlertaIA;

  const hasNeuro = data.some((d) => d.neuro != null);
  const hasPhq = data.some((d) => d.phq9 != null || d.gad7 != null);

  const bands = es
    ? [
        { color: "bg-emerald-500", label: "Mínimo (0–4)" },
        { color: "bg-amber-500",   label: "Leve (5–9)"   },
        { color: "bg-orange-500",  label: "Moderado (10–14)" },
        { color: "bg-red-500",     label: "Severo (≥15)" },
      ]
    : [
        { color: "bg-emerald-500", label: "Minimal (0–4)" },
        { color: "bg-amber-500",   label: "Mild (5–9)"    },
        { color: "bg-orange-500",  label: "Moderate (10–14)" },
        { color: "bg-red-500",     label: "Severe (≥15)" },
      ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {es ? "Neuropsicología — Salud Mental" : "Neuropsychology — Mental Health"}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {es
              ? "PHQ-9 Depresión · GAD-7 Ansiedad · Score Neurocognitivo"
              : "PHQ-9 Depression · GAD-7 Anxiety · Neurocognitive Score"}
          </p>
        </div>
        <TimeRangeFilter selected={range} onChange={setRange} count={filtered.length} />
      </div>

      <div className="flex flex-wrap gap-3">
        <PanelKpiCard label="PHQ-9" value={phq9 != null ? Math.round(phq9) : null} unit="/27"
          icon={<Brain className="w-3.5 h-3.5" />}
          status={phq9 == null ? "neutral" : phq9Status(phq9)}
          sublabel={phq9 != null ? phq9Label(phq9, es) : undefined} />
        <PanelKpiCard label="GAD-7" value={gad7 != null ? Math.round(gad7) : null} unit="/21"
          icon={<Heart className="w-3.5 h-3.5" />}
          status={gad7 == null ? "neutral" : gad7Status(gad7)}
          sublabel={gad7 != null ? gad7Label(gad7, es) : undefined} />
        {neuro != null && (
          <PanelKpiCard label={es ? "Neurocognitiva" : "Neurocognitive"} value={Math.round(neuro)} unit="/100"
            icon={<Brain className="w-3.5 h-3.5" />}
            status={neuro >= 80 ? "green" : neuro >= 60 ? "amber" : "red"}
            sublabel={neuro < 60 ? (es ? "Atención deteriorada" : "Impaired attention") : neuro < 80 ? (es ? "Vigilar" : "Monitor") : (es ? "Normal" : "Normal")} />
        )}
        {score != null && (
          <PanelKpiCard label="Score IA" value={Math.round(score)} unit="/100"
            icon={<AlertCircle className="w-3.5 h-3.5" />}
            status={score > 80 ? "red" : score > 65 ? "amber" : "green"}
            sublabel={score > 80 ? (es ? "Urgente" : "Urgent") : score > 65 ? (es ? "Alerta" : "Alert") : (es ? "Estable" : "Stable")} />
        )}
      </div>

      {hasPhq && (
        <div className="bg-white dark:bg-[#0D2137] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {es ? "PHQ-9 (Depresión) · GAD-7 (Ansiedad)" : "PHQ-9 (Depression) · GAD-7 (Anxiety)"}
          </p>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 10, right: 50, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="gPhq" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F472B6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#F472B6" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="label" stroke="#6B7280" tick={{ fill: "#6B7280", fontSize: 11 }}
                  interval={Math.max(0, Math.floor(data.length / 8) - 1)} />
                <YAxis yAxisId="l" domain={[0, 27]} stroke="#F472B6" tick={{ fill: "#F472B6", fontSize: 11 }}
                  label={{ value: "PHQ-9", angle: -90, position: "insideLeft", fill: "#F472B6", fontSize: 11 }} />
                <YAxis yAxisId="r" orientation="right" domain={[0, 21]} stroke="#C084FC"
                  tick={{ fill: "#C084FC", fontSize: 11 }}
                  label={{ value: "GAD-7", angle: 90, position: "insideRight", fill: "#C084FC", fontSize: 11 }} />
                <Tooltip {...TT} formatter={fmt} />

                <ReferenceArea yAxisId="l" y1={0}  y2={4}  fill="#10B981" fillOpacity={0.04} />
                <ReferenceArea yAxisId="l" y1={5}  y2={9}  fill="#F59E0B" fillOpacity={0.04} />
                <ReferenceArea yAxisId="l" y1={10} y2={14} fill="#F97316" fillOpacity={0.05} />
                <ReferenceArea yAxisId="l" y1={15} y2={27} fill="#EF4444" fillOpacity={0.06} />

                <ReferenceLine yAxisId="l" y={5}  stroke="#6B7280" strokeDasharray="3 3" label={{ value: es ? "Leve"     : "Mild",     fill: "#6B7280", fontSize: 9, position: "right" }} />
                <ReferenceLine yAxisId="l" y={10} stroke="#F59E0B" strokeDasharray="3 3" label={{ value: es ? "Moderado" : "Moderate", fill: "#F59E0B", fontSize: 9, position: "right" }} />
                <ReferenceLine yAxisId="l" y={15} stroke="#F97316" strokeDasharray="3 3" label={{ value: es ? "Severo"   : "Severe",   fill: "#F97316", fontSize: 9, position: "right" }} />
                <ReferenceLine yAxisId="l" y={20} stroke="#EF4444" strokeDasharray="3 3" label={{ value: es ? "Muy sev." : "V. severe", fill: "#EF4444", fontSize: 9, position: "right" }} />

                <Area yAxisId="l" type="monotone" dataKey="phq9" stroke="#F472B6" strokeWidth={2}
                  fill="url(#gPhq)" name="PHQ-9" connectNulls />
                <Line yAxisId="r" type="monotone" dataKey="gad7" stroke="#C084FC" strokeWidth={2}
                  dot={{ r: 3, fill: "#C084FC" }} name="GAD-7" connectNulls />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 mt-3 text-[10px]">
            {bands.map((b) => (
              <div key={b.label} className="flex items-center gap-1 text-gray-400">
                <span className={`w-2 h-2 rounded-sm ${b.color} opacity-60`} />
                {b.label}
              </div>
            ))}
          </div>
        </div>
      )}

      {hasNeuro && (
        <div className="bg-white dark:bg-[#0D2137] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {es ? "Score Neurocognitivo (/100)" : "Neurocognitive Score (/100)"}
          </p>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="gNeuro" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="label" stroke="#6B7280" tick={{ fill: "#6B7280", fontSize: 11 }}
                  interval={Math.max(0, Math.floor(data.length / 8) - 1)} />
                <YAxis domain={[0, 100]} stroke="#6366F1" tick={{ fill: "#6366F1", fontSize: 11 }} />
                <Tooltip {...TT} formatter={(v: unknown) => [`${typeof v === "number" ? v.toFixed(0) : v}/100`, es ? "Neurocognitiva" : "Neurocognitive"]} />
                <ReferenceLine y={80} stroke="#10B981" strokeDasharray="5 3" label={{ value: es ? "Normal ≥80" : "Normal ≥80", fill: "#10B981", fontSize: 10 }} />
                <ReferenceLine y={60} stroke="#F59E0B" strokeDasharray="5 3" label={{ value: es ? "Atención <60" : "Attention <60", fill: "#F59E0B", fontSize: 10 }} />
                <Area type="monotone" dataKey="neuro" stroke="#6366F1" strokeWidth={2}
                  fill="url(#gNeuro)" name={es ? "Neurocognitiva" : "Neurocognitive"} connectNulls />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
