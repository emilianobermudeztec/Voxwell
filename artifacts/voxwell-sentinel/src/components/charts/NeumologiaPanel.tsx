import { useState, useMemo } from "react";
import {
  ResponsiveContainer, ComposedChart, AreaChart, BarChart, Area, Line, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
} from "recharts";
import type { ClinicalSession } from "@workspace/api-client-react";
import { TimeRangeFilter, type TimeRange, filterSessions } from "@/components/TimeRangeFilter";
import { PanelKpiCard } from "@/components/PanelKpiCard";
import { Wind, Activity, Droplets, AlertCircle } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

const TT = { contentStyle: { backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6" }, itemStyle: { color: "#F3F4F6" } };
const fmt = (val: unknown, name: string): [string, string] => [typeof val === "number" ? val.toFixed(1) : String(val), name];

export function NeumologiaPanel({ sessions }: { sessions: ClinicalSession[] }) {
  const { lang } = useApp();
  const es = lang === "es";

  const [range, setRange] = useState<TimeRange>("3m");
  const filtered = useMemo(() => filterSessions(sessions, range), [sessions, range]);
  const last = filtered[filtered.length - 1];

  const data = filtered.map((s) => ({
    label: `S${s.semana ?? ""}`,
    fvc: s.fvcPercent ?? undefined,
    spo2: s.spo2Nocturna ?? undefined,
    bipap: s.horasUsoBiPAP ?? undefined,
    tos: s.eventosTos ?? undefined,
  }));

  const fvc = last?.fvcPercent;
  const spo2 = last?.spo2Nocturna;
  const bipap = last?.horasUsoBiPAP;
  const tos = last?.eventosTos;
  const alsfrs = last?.alsfrsRResp;
  const hasBiPAP = data.some((d) => (d.bipap ?? 0) > 0);
  const hasTos = data.some((d) => d.tos != null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {es ? "Neumología — Función Pulmonar" : "Pulmonology — Lung Function"}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {es ? "FVC · SpO₂ · BiPAP · Eventos de Tos" : "FVC · SpO₂ · BiPAP · Cough Events"}
          </p>
        </div>
        <TimeRangeFilter selected={range} onChange={setRange} count={filtered.length} />
      </div>

      <div className="flex flex-wrap gap-3">
        <PanelKpiCard label="FVC" value={fvc != null ? Math.round(fvc) : null} unit="%" icon={<Wind className="w-3.5 h-3.5" />}
          status={fvc == null ? "neutral" : fvc >= 60 ? "green" : fvc >= 50 ? "amber" : "red"}
          sublabel={fvc != null ? (fvc < 50 ? (es ? "Insuficiencia severa" : "Severe insufficiency") : fvc < 60 ? (es ? "Umbral crítico" : "Critical threshold") : (es ? "Normal" : "Normal")) : undefined} />
        <PanelKpiCard label="SpO₂ Noct." value={spo2 != null ? Math.round(spo2) : null} unit="%" icon={<Activity className="w-3.5 h-3.5" />}
          status={spo2 == null ? "neutral" : spo2 >= 94 ? "green" : spo2 >= 90 ? "amber" : "red"}
          sublabel={spo2 != null ? (spo2 < 90 ? (es ? "Hipoxia nocturna" : "Night hypoxia") : spo2 < 94 ? (es ? "Vigilar" : "Monitor") : (es ? "Normal" : "Normal")) : undefined} />
        <PanelKpiCard label="BiPAP" value={bipap != null ? bipap.toFixed(1) : null} unit="h/noche" icon={<Droplets className="w-3.5 h-3.5" />}
          status={bipap == null || bipap === 0 ? "neutral" : bipap >= 6 ? "red" : bipap >= 3 ? "amber" : "teal"}
          sublabel={bipap != null && bipap > 0 ? (bipap >= 6 ? (es ? "Soporte máximo" : "Max. support") : bipap >= 2 ? (es ? "Soporte activo" : "Active support") : undefined) : (es ? "Sin soporte" : "No support")} />
        <PanelKpiCard label={es ? "Eventos Tos" : "Cough Events"} value={tos ?? null} unit="/sem" icon={<AlertCircle className="w-3.5 h-3.5" />}
          status={tos == null ? "neutral" : tos < 5 ? "green" : tos < 10 ? "amber" : "red"}
          sublabel={tos != null ? (tos >= 10 ? (es ? "Riesgo aspiración" : "Aspiration risk") : tos >= 5 ? (es ? "Vigilar" : "Monitor") : (es ? "Normal" : "Normal")) : undefined} />
        {alsfrs != null && (
          <PanelKpiCard label="ALSFRS-R Resp" value={alsfrs} unit="/4"
            status={alsfrs >= 3 ? "green" : alsfrs >= 2 ? "amber" : "red"}
            sublabel={alsfrs <= 1 ? (es ? "Soporte urgente" : "Urgent support") : alsfrs === 2 ? (es ? "Uso intermitente" : "Intermittent use") : (es ? "Normal" : "Normal")} />
        )}
      </div>

      <div className="bg-white dark:bg-[#0D2137] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          {es ? "FVC (%) · SpO₂ (%)" : "FVC (%) · SpO₂ (%)"}
        </p>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 40, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="gFvc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
              <XAxis dataKey="label" stroke="#6B7280" tick={{ fill: "#6B7280", fontSize: 11 }}
                interval={Math.max(0, Math.floor(data.length / 8) - 1)} />
              <YAxis yAxisId="l" domain={[30, 100]} stroke="#3B82F6" tick={{ fill: "#3B82F6", fontSize: 11 }}
                label={{ value: "FVC %", angle: -90, position: "insideLeft", fill: "#3B82F6", fontSize: 11 }} />
              <YAxis yAxisId="r" orientation="right" domain={[75, 100]} stroke="#38BDF8"
                tick={{ fill: "#38BDF8", fontSize: 11 }}
                label={{ value: "SpO₂ %", angle: 90, position: "insideRight", fill: "#38BDF8", fontSize: 11 }} />
              <Tooltip {...TT} formatter={fmt} />
              <ReferenceLine yAxisId="l" y={60} stroke="#F59E0B" strokeDasharray="5 3" label={{ value: "FVC 60%", fill: "#F59E0B", fontSize: 10 }} />
              <ReferenceLine yAxisId="l" y={50} stroke="#EF4444" strokeDasharray="5 3" label={{ value: "FVC 50%", fill: "#EF4444", fontSize: 10 }} />
              <ReferenceLine yAxisId="r" y={92} stroke="#EF4444" strokeDasharray="5 3" label={{ value: "SpO₂ 92%", fill: "#EF4444", fontSize: 10 }} />
              <Area yAxisId="l" type="monotone" dataKey="fvc" stroke="#3B82F6" strokeWidth={2}
                fill="url(#gFvc)" name="FVC (%)" connectNulls />
              <Line yAxisId="r" type="monotone" dataKey="spo2" stroke="#38BDF8" strokeWidth={2}
                dot={{ r: 3, fill: "#38BDF8" }} name="SpO₂ (%)" connectNulls />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {hasBiPAP && (
        <div className="bg-white dark:bg-[#0D2137] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {es ? "Soporte BiPAP — Horas / noche" : "BiPAP Support — Hours / night"}
          </p>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="gBiPAP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2DD4BF" stopOpacity={0.7} />
                    <stop offset="95%" stopColor="#2DD4BF" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="label" stroke="#6B7280" tick={{ fill: "#6B7280", fontSize: 10 }}
                  interval={Math.max(0, Math.floor(data.length / 8) - 1)} />
                <YAxis domain={[0, 10]} stroke="#2DD4BF" tick={{ fill: "#2DD4BF", fontSize: 10 }} />
                <Tooltip {...TT} formatter={(v: unknown) => [`${typeof v === "number" ? v.toFixed(1) : v}h`, "BiPAP"]} />
                <ReferenceLine y={8} stroke="#EF4444" strokeDasharray="4 3" label={{ value: es ? "Máx. 8h" : "Max. 8h", fill: "#EF4444", fontSize: 10 }} />
                <ReferenceLine y={2} stroke="#F59E0B" strokeDasharray="4 3" label={{ value: es ? "Inicio 2h" : "Start 2h", fill: "#F59E0B", fontSize: 10 }} />
                <Area type="monotone" dataKey="bipap" stroke="#2DD4BF" strokeWidth={2} fill="url(#gBiPAP)" name="BiPAP (h)" connectNulls />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {hasTos && (
        <div className="bg-white dark:bg-[#0D2137] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {es ? "Eventos de Tos — Riesgo de Aspiración" : "Cough Events — Aspiration Risk"}
          </p>
          <div className="h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="label" stroke="#6B7280" tick={{ fill: "#6B7280", fontSize: 10 }}
                  interval={Math.max(0, Math.floor(data.length / 8) - 1)} />
                <YAxis stroke="#9CA3AF" tick={{ fill: "#9CA3AF", fontSize: 10 }} />
                <Tooltip {...TT} formatter={(v: unknown) => [`${v} ${es ? "eventos" : "events"}`, es ? "Tos semanal" : "Weekly cough"]} />
                <ReferenceLine y={10} stroke="#EF4444" strokeDasharray="4 3" label={{ value: es ? "Riesgo alto" : "High risk", fill: "#EF4444", fontSize: 10 }} />
                <ReferenceLine y={5} stroke="#F59E0B" strokeDasharray="4 3" label={{ value: es ? "Vigilar" : "Monitor", fill: "#F59E0B", fontSize: 10 }} />
                <Bar dataKey="tos" name={es ? "Eventos Tos" : "Cough Events"} radius={[3, 3, 0, 0]}>
                  {data.map((d, i) => (
                    <Cell key={i} fill={(d.tos ?? 0) >= 10 ? "#EF4444" : (d.tos ?? 0) >= 5 ? "#F59E0B" : "#10B981"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
