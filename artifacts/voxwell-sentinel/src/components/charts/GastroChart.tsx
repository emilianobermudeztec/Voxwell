import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  Bar,
  Cell,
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
  porciones?: number;
  tiempoMin?: number;
  consistencia?: string;
}

const CONSISTENCIA_COLOR: Record<string, string> = {
  "Sólido Regular": "#10B981",
  "Dieta Suave": "#F59E0B",
  "Puré Espeso": "#F97316",
  "Líquidos con Espesante": "#EF4444",
};

const CONSISTENCIA_BG: Record<string, string> = {
  "Sólido Regular": "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  "Dieta Suave": "bg-amber-500/20 text-amber-400 border-amber-500/30",
  "Puré Espeso": "bg-orange-500/20 text-orange-400 border-orange-500/30",
  "Líquidos con Espesante": "bg-red-500/20 text-red-400 border-red-500/30",
};

export function GastroChart({ data, currentSwallow }: { data: GastroPoint[]; currentSwallow: number }) {
  const swallowColor =
    currentSwallow < 40 ? "#EF4444" : currentSwallow < 60 ? "#F59E0B" : "#10B981";

  const gaugeData = [{ name: "Swallow", value: currentSwallow, fill: swallowColor }];

  const lastPoint = data[data.length - 1];
  const currentConsistencia = lastPoint?.consistencia ?? "Sólido Regular";
  const currentPorciones = lastPoint?.porciones ?? null;
  const currentTiempo = lastPoint?.tiempoMin ?? null;
  const consistenciaStyle = CONSISTENCIA_BG[currentConsistencia] ?? "bg-gray-500/20 text-gray-400 border-gray-500/30";

  const hasPorciones = data.some((d) => d.porciones != null);

  return (
    <div className="space-y-4">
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
                  formatter={(val: unknown, name: string) => [
                    typeof val === "number" ? val.toFixed(1) : String(val),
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

      {hasPorciones && (
        <div className="bg-[#151E2E] rounded-xl border border-gray-800 p-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-gray-400 text-sm font-medium">Nutrición y Alimentación</h4>
            <div className="flex items-center gap-3">
              {currentPorciones != null && (
                <span className="text-xs text-gray-400">
                  <span className="text-white font-semibold">{currentPorciones}</span> porciones/día
                </span>
              )}
              {currentTiempo != null && (
                <span className="text-xs text-gray-400">
                  <span className="text-amber-400 font-semibold">{currentTiempo}</span> min/comida
                </span>
              )}
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${consistenciaStyle}`}>
                {currentConsistencia}
              </span>
            </div>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 5, right: 30, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#9CA3AF"
                  tick={{ fill: "#9CA3AF", fontSize: 11 }}
                  interval={Math.max(0, Math.floor(data.length / 8) - 1)}
                />
                <YAxis yAxisId="left" stroke="#34D399" tick={{ fill: "#34D399", fontSize: 11 }} domain={[0, 5]} label={{ value: "Porciones", angle: -90, position: "insideLeft", fill: "#34D399", fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" stroke="#FCD34D" tick={{ fill: "#FCD34D", fontSize: 11 }} domain={[0, 100]} label={{ value: "Min/comida", angle: 90, position: "insideRight", fill: "#FCD34D", fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6" }}
                  formatter={(val: unknown, name: string) => {
                    if (name === "Tiempo (min)") return [`${typeof val === "number" ? val.toFixed(0) : val} min`, name];
                    return [typeof val === "number" ? val.toFixed(1) : String(val), name];
                  }}
                  labelFormatter={(label: string) => {
                    const point = data.find((d) => d.label === label);
                    const cons = point?.consistencia ?? "";
                    return `${label}${cons ? ` · ${cons}` : ""}`;
                  }}
                />
                <ReferenceLine y={2} yAxisId="left" stroke="#EF4444" strokeDasharray="3 3" label={{ value: "Riesgo PEG", fill: "#EF4444", fontSize: 9 }} />
                <Bar yAxisId="left" dataKey="porciones" name="Porciones/día" radius={[3, 3, 0, 0]}>
                  {data.map((d, i) => {
                    const color = d.porciones != null && d.porciones < 2 ? "#EF4444" :
                      d.porciones != null && d.porciones < 3 ? "#F59E0B" : "#34D399";
                    return <Cell key={i} fill={color} fillOpacity={0.7} />;
                  })}
                </Bar>
                <Line yAxisId="right" type="monotone" dataKey="tiempoMin" stroke="#FCD34D" strokeWidth={2} dot={false} name="Tiempo (min)" connectNulls />
                <ReferenceLine y={60} yAxisId="right" stroke="#F97316" strokeDasharray="3 3" label={{ value: "Fatiga >60min", fill: "#F97316", fontSize: 9 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500/60 inline-block" /> Sólido Regular</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-500/60 inline-block" /> Dieta Suave</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-orange-500/60 inline-block" /> Puré Espeso</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500/60 inline-block" /> Líquidos con Espesante</span>
          </div>
        </div>
      )}
    </div>
  );
}
