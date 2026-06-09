import { useState, useMemo } from "react";
import {
  ResponsiveContainer, ComposedChart, AreaChart, Area, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
} from "recharts";
import type { ClinicalSession } from "@workspace/api-client-react";
import { TimeRangeFilter, type TimeRange, filterSessions } from "@/components/TimeRangeFilter";
import { PanelKpiCard } from "@/components/PanelKpiCard";
import { Keyboard, Eye, Activity, AlertTriangle } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

const TT = { contentStyle: { backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6" }, itemStyle: { color: "#F3F4F6" } };
const fmt = (val: unknown, name: string): [string, string] => [typeof val === "number" ? val.toFixed(1) : String(val), name];

export function NeurologiaPanel({ sessions }: { sessions: ClinicalSession[] }) {
  const { lang } = useApp();
  const es = lang === "es";

  const [range, setRange] = useState<TimeRange>("3m");
  const filtered = useMemo(() => filterSessions(sessions, range), [sessions, range]);
  const last = filtered[filtered.length - 1];

  const data = filtered.map((s) => ({
    label: `S${s.semana ?? ""}`,
    ikd: s.ikdMs ?? undefined,
    backspace: s.backspaceRate != null ? +(s.backspaceRate * 100).toFixed(1) : undefined,
    dwell: s.dwellTimeMs ?? undefined,
    blink: s.blinkRatePm ?? undefined,
  }));

  const ikd = last?.ikdMs;
  const backspace = last?.backspaceRate;
  const dwell = last?.dwellTimeMs;
  const blink = last?.blinkRatePm;

  const consecutiveHighIkd = useMemo(() => {
    const sorted = [...sessions].sort((a, b) => (a.semana ?? 0) - (b.semana ?? 0));
    let count = 0;
    for (const s of [...sorted].reverse()) {
      if ((s.ikdMs ?? 0) > 700 && (s.backspaceRate ?? 0) > 0.25) count++;
      else break;
    }
    return count;
  }, [sessions]);

  const migrateWarning = consecutiveHighIkd >= 3;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {es ? "Neurología — Interfaz de Hardware" : "Neurology — Hardware Interface"}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            IKD · Backspace Rate · Dwell Time · Blink Rate
          </p>
        </div>
        <TimeRangeFilter selected={range} onChange={setRange} count={filtered.length} />
      </div>

      {migrateWarning && (
        <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/40 rounded-xl px-4 py-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-amber-400 font-semibold text-sm">
              {es ? "Sugerencia: MIGRAR A EYE-TRACKING" : "Suggestion: MIGRATE TO EYE-TRACKING"}
            </p>
            <p className="text-amber-300/70 text-xs mt-0.5">
              {es
                ? `${consecutiveHighIkd} semanas consecutivas con IKD > 700ms y Backspace Rate > 25% detectadas. Se recomienda evaluar transición a Eye-Tracking para preservar comunicación funcional.`
                : `${consecutiveHighIkd} consecutive weeks with IKD > 700ms and Backspace Rate > 25% detected. Transition to Eye-Tracking is recommended to preserve functional communication.`}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <PanelKpiCard label="IKD" value={ikd != null ? Math.round(ikd) : null} unit="ms" icon={<Keyboard className="w-3.5 h-3.5" />}
          status={ikd == null ? "neutral" : ikd <= 500 ? "green" : ikd <= 700 ? "amber" : "red"}
          sublabel={ikd != null ? (ikd > 700 ? (es ? "Fatiga severa" : "Severe fatigue") : ikd > 500 ? (es ? "Enlentecimiento" : "Slowing") : (es ? "Normal" : "Normal")) : undefined} />
        <PanelKpiCard label="Backspace" value={backspace != null ? (backspace * 100).toFixed(1) : null} unit="%" icon={<Activity className="w-3.5 h-3.5" />}
          status={backspace == null ? "neutral" : backspace <= 0.15 ? "green" : backspace <= 0.25 ? "amber" : "red"}
          sublabel={backspace != null ? (backspace > 0.35 ? (es ? "Frustración crítica" : "Critical frustration") : backspace > 0.25 ? (es ? "Frustración alta" : "High frustration") : (es ? "Normal" : "Normal")) : undefined} />
        <PanelKpiCard label="Dwell Time" value={dwell != null ? Math.round(dwell) : null} unit="ms" icon={<Eye className="w-3.5 h-3.5" />}
          status={dwell == null ? "neutral" : dwell <= 1500 ? "green" : dwell <= 2000 ? "amber" : "red"}
          sublabel={dwell != null ? (dwell > 2000 ? (es ? "Fatiga ocular severa" : "Severe eye fatigue") : dwell > 1500 ? (es ? "Vigilar" : "Monitor") : (es ? "Normal" : "Normal")) : undefined} />
        {blink != null && (
          <PanelKpiCard label="Blink Rate" value={Math.round(blink)} unit="/min" icon={<Eye className="w-3.5 h-3.5" />}
            status={blink >= 15 ? "green" : blink >= 10 ? "amber" : "red"}
            sublabel={blink < 10 ? (es ? "Fatiga severa" : "Severe fatigue") : blink < 15 ? (es ? "Vigilar" : "Monitor") : (es ? "Normal" : "Normal")} />
        )}
      </div>

      <div className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          {es ? "IKD (ms) · Backspace Rate (%)" : "IKD (ms) · Backspace Rate (%)"}
        </p>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 50, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="gIkd" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
              <XAxis dataKey="label" stroke="#6B7280" tick={{ fill: "#6B7280", fontSize: 11 }}
                interval={Math.max(0, Math.floor(data.length / 8) - 1)} />
              <YAxis yAxisId="l" domain={[0, 1200]} stroke="#EF4444" tick={{ fill: "#EF4444", fontSize: 11 }}
                label={{ value: "IKD (ms)", angle: -90, position: "insideLeft", fill: "#EF4444", fontSize: 11 }} />
              <YAxis yAxisId="r" orientation="right" domain={[0, 60]} stroke="#F59E0B"
                tick={{ fill: "#F59E0B", fontSize: 11 }}
                label={{ value: "Backspace %", angle: 90, position: "insideRight", fill: "#F59E0B", fontSize: 11 }} />
              <Tooltip {...TT} formatter={fmt} />
              <ReferenceLine yAxisId="l" y={700} stroke="#EF4444" strokeDasharray="5 3" label={{ value: "IKD 700", fill: "#EF4444", fontSize: 10 }} />
              <ReferenceLine yAxisId="l" y={500} stroke="#F59E0B" strokeDasharray="5 3" label={{ value: "IKD 500", fill: "#F59E0B", fontSize: 10 }} />
              <ReferenceLine yAxisId="r" y={25} stroke="#F59E0B" strokeDasharray="5 3" label={{ value: "Bk 25%", fill: "#F59E0B", fontSize: 10 }} />
              <Area yAxisId="l" type="monotone" dataKey="ikd" stroke="#EF4444" strokeWidth={2}
                fill="url(#gIkd)" name="IKD (ms)" connectNulls />
              <Line yAxisId="r" type="monotone" dataKey="backspace" stroke="#F59E0B" strokeWidth={2}
                dot={{ r: 3, fill: "#F59E0B" }} name="Backspace (%)" connectNulls />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {data.some((d) => d.dwell != null) && (
        <div className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {es ? "Dwell Time (ms) · Blink Rate (/min)" : "Dwell Time (ms) · Blink Rate (/min)"}
          </p>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 10, right: 50, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="gDwell" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#A78BFA" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="label" stroke="#6B7280" tick={{ fill: "#6B7280", fontSize: 11 }}
                  interval={Math.max(0, Math.floor(data.length / 8) - 1)} />
                <YAxis yAxisId="l" domain={[0, 4000]} stroke="#A78BFA" tick={{ fill: "#A78BFA", fontSize: 11 }}
                  label={{ value: "Dwell (ms)", angle: -90, position: "insideLeft", fill: "#A78BFA", fontSize: 11 }} />
                <YAxis yAxisId="r" orientation="right" domain={[0, 30]} stroke="#22D3EE"
                  tick={{ fill: "#22D3EE", fontSize: 11 }}
                  label={{ value: "Blink/min", angle: 90, position: "insideRight", fill: "#22D3EE", fontSize: 11 }} />
                <Tooltip {...TT} formatter={fmt} />
                <ReferenceLine yAxisId="l" y={2000} stroke="#EF4444" strokeDasharray="5 3" label={{ value: es ? "Fatiga 2000" : "Fatigue 2000", fill: "#EF4444", fontSize: 10 }} />
                <ReferenceLine yAxisId="r" y={12} stroke="#EF4444" strokeDasharray="5 3" label={{ value: "Blink 12", fill: "#EF4444", fontSize: 10 }} />
                <Area yAxisId="l" type="monotone" dataKey="dwell" stroke="#A78BFA" strokeWidth={2}
                  fill="url(#gDwell)" name="Dwell Time (ms)" connectNulls={false} />
                <Line yAxisId="r" type="monotone" dataKey="blink" stroke="#22D3EE" strokeWidth={2}
                  dot={{ r: 3, fill: "#22D3EE" }} name="Blink Rate (/min)" connectNulls={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
