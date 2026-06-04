import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  RadialBarChart,
  RadialBar,
} from "recharts";

interface GastroPoint {
  label: string;
  swallow?: number;
  dwell?: number;
}

export function GastroChart({ data, currentSwallow }: { data: GastroPoint[]; currentSwallow: number }) {
  const swallowColor =
    currentSwallow < 40 ? "#EF4444" : currentSwallow < 60 ? "#F59E0B" : "#10B981";

  const gaugeData = [{ name: "Swallow", value: currentSwallow, fill: swallowColor }];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" style={{ minHeight: 400 }}>
      <div className="col-span-1 flex flex-col items-center justify-center bg-[#151E2E] rounded-xl border border-gray-800 py-6">
        <h4 className="text-gray-400 text-sm font-medium mb-4">Eficiencia Deglución Actual</h4>
        <div className="relative w-48 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="70%"
              outerRadius="100%"
              barSize={20}
              data={gaugeData}
              startAngle={180}
              endAngle={0}
            >
              <RadialBar background={{ fill: "#374151" }} dataKey="value" cornerRadius={10} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
            <span className="text-4xl font-bold text-white">{currentSwallow.toFixed(0)}%</span>
            <span
              className="text-xs font-semibold mt-1"
              style={{ color: swallowColor }}
            >
              {currentSwallow < 40 ? "Crítico" : currentSwallow < 60 ? "Alerta" : "Normal"}
            </span>
          </div>
        </div>
        <div className="mt-4 text-center px-4">
          <p className="text-xs text-gray-500">
            {data.length} sesiones · última: {data[data.length - 1]?.label ?? "—"}
          </p>
        </div>
      </div>

      <div className="col-span-1 lg:col-span-2 bg-[#151E2E] rounded-xl border border-gray-800 p-4">
        <h4 className="text-gray-400 text-sm font-medium mb-4">
          Degradación Histórica — {data.length} Sesiones Reales
        </h4>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 30, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSwallow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                  <stop offset="50%" stopColor="#F59E0B" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#9CA3AF"
                tick={{ fill: "#9CA3AF", fontSize: 11 }}
                interval={Math.max(0, Math.floor(data.length / 8) - 1)}
              />
              <YAxis yAxisId="left" stroke="#9CA3AF" tick={{ fill: "#9CA3AF", fontSize: 11 }} domain={[0, 100]} />
              <YAxis yAxisId="right" orientation="right" stroke="#A78BFA" tick={{ fill: "#A78BFA", fontSize: 11 }} domain={[0, 4000]} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6" }}
                formatter={(val: number, name: string) => [
                  typeof val === "number" ? val.toFixed(1) : val,
                  name,
                ]}
              />
              <ReferenceLine y={50} yAxisId="left" stroke="#EF4444" strokeDasharray="4 4" label={{ value: "Umbral", fill: "#EF4444", fontSize: 10 }} />
              <Area yAxisId="left" type="monotone" dataKey="swallow" stroke="#10B981" fillOpacity={1} fill="url(#colorSwallow)" name="Swallow (%)" connectNulls />
              <Line yAxisId="right" type="monotone" dataKey="dwell" stroke="#A78BFA" strokeWidth={1.5} dot={false} name="Dwell (ms)" connectNulls />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
