import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ZAxis,
} from "recharts";

interface NeuroPoint {
  score: number;
  backspace: number;
}

function ScatterDot(props: any) {
  const { cx, cy, payload } = props;
  const isAlert = payload.score < 80 || payload.backspace > 25;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={5}
      fill={isAlert ? "#EF4444" : "#A855F7"}
      fillOpacity={0.75}
      stroke={isAlert ? "#DC2626" : "#7C3AED"}
      strokeWidth={1}
    />
  );
}

export function NeuroChart({ data }: { data: NeuroPoint[] }) {
  const alertCount = data.filter((d) => d.score < 80 || d.backspace > 25).length;
  const normalCount = data.length - alertCount;

  return (
    <div className="h-[400px] w-full relative">
      <div className="absolute top-2 right-4 flex gap-4 text-xs z-10">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-purple-500 inline-block" />
          <span className="text-gray-400">Normal ({normalCount})</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
          <span className="text-gray-400">Alerta ({alertCount})</span>
        </span>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 30 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            type="number"
            dataKey="score"
            name="Puntaje Neurocognitivo"
            domain={[60, 100]}
            stroke="#9CA3AF"
            tick={{ fill: "#9CA3AF", fontSize: 11 }}
            label={{ value: "Puntaje Neurocognitivo →", position: "insideBottom", offset: -10, fill: "#9CA3AF", fontSize: 11 }}
          />
          <YAxis
            type="number"
            dataKey="backspace"
            name="Backspace Rate %"
            domain={[0, 60]}
            stroke="#9CA3AF"
            tick={{ fill: "#9CA3AF", fontSize: 11 }}
            label={{ value: "Backspace Rate (%) ↑", angle: -90, position: "insideLeft", fill: "#9CA3AF", fontSize: 11 }}
          />
          <ZAxis range={[40, 40]} />

          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            contentStyle={{ backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6" }}
            formatter={(val: number, name: string) => [`${val.toFixed(1)}`, name]}
          />

          <ReferenceLine x={80} stroke="#EF4444" strokeDasharray="4 4" label={{ position: "top", value: "Umbral cognitivo", fill: "#EF4444", fontSize: 10 }} />
          <ReferenceLine y={25} stroke="#F59E0B" strokeDasharray="4 4" label={{ position: "right", value: "Umbral frustración", fill: "#F59E0B", fontSize: 10 }} />

          <Scatter
            name="Sesiones"
            data={data}
            shape={<ScatterDot />}
          />
        </ScatterChart>
      </ResponsiveContainer>
      <p className="text-center text-xs text-gray-500 -mt-2">
        {data.length} sesiones reales · Correlación cognición–frustración
      </p>
    </div>
  );
}
