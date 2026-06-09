import { ResponsiveContainer, ComposedChart, AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";

interface PulmoPoint {
  label: string;
  ikd?: number;
  fvc?: number;
  bipap?: number;
}

export function PulmonologyChart({ data }: { data: PulmoPoint[] }) {
  const hasBiPAP = data.some((d) => (d.bipap ?? 0) > 0);
  const lastWithBiPAP = [...data].reverse().find((d) => (d.bipap ?? 0) > 0);
  const currentBiPAP = lastWithBiPAP?.bipap ?? 0;
  const lastFvc = [...data].reverse().find((d) => d.fvc != null)?.fvc;

  return (
    <div className="space-y-4">
      <div className="h-[360px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="#9CA3AF"
              tick={{ fill: "#9CA3AF", fontSize: 11 }}
              interval={Math.max(0, Math.floor(data.length / 10) - 1)}
            />
            <YAxis yAxisId="left" stroke="#F87171" tick={{ fill: "#F87171" }} domain={[0, 1000]} label={{ value: "IKD (ms)", angle: -90, position: "insideLeft", fill: "#F87171", fontSize: 11 }} />
            <YAxis yAxisId="right" orientation="right" stroke="#60A5FA" tick={{ fill: "#60A5FA" }} domain={[0, 100]} label={{ value: "FVC (%)", angle: 90, position: "insideRight", fill: "#60A5FA", fontSize: 11 }} />

            <Tooltip
              contentStyle={{ backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6" }}
              itemStyle={{ color: "#F3F4F6" }}
              formatter={(val: unknown, name: string) => [
                typeof val === "number" ? val.toFixed(1) : String(val),
                name,
              ]}
            />

            <ReferenceLine y={500} yAxisId="left" stroke="#EF4444" strokeDasharray="4 4" label={{ position: "top", value: "Umbral IKD", fill: "#EF4444", fontSize: 11 }} />
            <ReferenceLine y={60} yAxisId="right" stroke="#3B82F6" strokeDasharray="4 4" label={{ position: "top", value: "Umbral FVC", fill: "#3B82F6", fontSize: 11 }} />

            <Area yAxisId="left" type="monotone" dataKey="ikd" fill="#EF4444" stroke="#EF4444" fillOpacity={0.15} name="IKD (ms)" connectNulls />
            <Line yAxisId="right" type="monotone" dataKey="fvc" stroke="#3B82F6" strokeWidth={2} dot={false} name="FVC (%)" connectNulls />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {hasBiPAP && (
        <div className="bg-[#0D2137] rounded-xl border border-gray-800 p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-gray-400 text-sm font-medium">Soporte Ventilatorio — Horas BiPAP/día</h4>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400">
                Actual: <span className={`font-semibold ${currentBiPAP > 6 ? "text-red-400" : currentBiPAP > 3 ? "text-amber-400" : "text-teal-400"}`}>
                  {currentBiPAP.toFixed(1)}h
                </span>
              </span>
              {lastFvc != null && (
                <span className="text-xs text-gray-400">
                  FVC: <span className={`font-semibold ${lastFvc < 50 ? "text-red-400" : lastFvc < 60 ? "text-amber-400" : "text-blue-400"}`}>
                    {lastFvc.toFixed(0)}%
                  </span>
                </span>
              )}
            </div>
          </div>
          <div className="h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBiPAP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2DD4BF" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#2DD4BF" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#9CA3AF"
                  tick={{ fill: "#9CA3AF", fontSize: 10 }}
                  interval={Math.max(0, Math.floor(data.length / 10) - 1)}
                />
                <YAxis stroke="#2DD4BF" tick={{ fill: "#2DD4BF", fontSize: 10 }} domain={[0, 10]} label={{ value: "Horas", angle: -90, position: "insideLeft", fill: "#2DD4BF", fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6" }}
                  formatter={(val: unknown) => [`${typeof val === "number" ? val.toFixed(1) : val}h`, "BiPAP"]}
                />
                <ReferenceLine y={8} stroke="#EF4444" strokeDasharray="3 3" label={{ value: "Soporte máx.", fill: "#EF4444", fontSize: 10 }} />
                <ReferenceLine y={2} stroke="#F59E0B" strokeDasharray="3 3" label={{ value: "Inicio soporte", fill: "#F59E0B", fontSize: 10 }} />
                <Area type="monotone" dataKey="bipap" stroke="#2DD4BF" strokeWidth={2} fillOpacity={1} fill="url(#colorBiPAP)" name="BiPAP (h)" connectNulls />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
