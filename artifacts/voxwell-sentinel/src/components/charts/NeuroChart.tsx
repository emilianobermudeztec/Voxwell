import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceArea,
} from "recharts";

export interface NeuroPoint {
  semana: number;
  dwell?: number;
  blink?: number;
}

const PHASE_AREAS = [
  { x1: 9, x2: 18, label: "Midpoint (40% NaN)", fill: "#F59E0B", opacity: 0.06 },
  { x1: 19, x2: 28, label: "Final Stage (80% NaN)", fill: "#EF4444", opacity: 0.09 },
];

export function NeuroChart({ data }: { data: NeuroPoint[] }) {
  const gapCount = data.filter((d) => d.dwell == null && d.blink == null).length;
  const hasData = data.length > 0;

  return (
    <div className="h-[400px] w-full relative">
      <div className="absolute top-2 right-4 flex gap-4 text-xs z-10">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-violet-500 inline-block" />
          <span className="text-gray-400">Dwell Time (ms)</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-cyan-400 inline-block" />
          <span className="text-gray-400">Blink Rate (/min)</span>
        </span>
        {gapCount > 0 && (
          <span className="flex items-center gap-1 text-amber-400 font-medium">
            <span>⚡</span>
            <span>{gapCount} lagunas de datos</span>
          </span>
        )}
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 24, right: 48, left: 20, bottom: 30 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />

          {PHASE_AREAS.map((p) => (
            <ReferenceArea
              key={p.label}
              x1={p.x1}
              x2={p.x2}
              fill={p.fill}
              fillOpacity={p.opacity}
              yAxisId="dwell"
            />
          ))}

          <XAxis
            dataKey="semana"
            stroke="#9CA3AF"
            tick={{ fill: "#9CA3AF", fontSize: 10 }}
            label={{ value: "Semana →", position: "insideBottom", offset: -10, fill: "#9CA3AF", fontSize: 11 }}
          />

          <YAxis
            yAxisId="dwell"
            orientation="left"
            stroke="#8B5CF6"
            tick={{ fill: "#8B5CF6", fontSize: 10 }}
            label={{ value: "Dwell (ms)", angle: -90, position: "insideLeft", fill: "#8B5CF6", fontSize: 10 }}
          />

          <YAxis
            yAxisId="blink"
            orientation="right"
            stroke="#22D3EE"
            tick={{ fill: "#22D3EE", fontSize: 10 }}
            label={{ value: "Blink/min", angle: 90, position: "insideRight", fill: "#22D3EE", fontSize: 10 }}
          />

          <Tooltip
            contentStyle={{ backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6", fontSize: 12 }}
            formatter={(val: unknown, name: string) =>
              val != null ? [`${(val as number).toFixed(1)}`, name] : ["— dato ausente", name]
            }
            labelFormatter={(l) => `Semana ${l}`}
          />

          <Legend
            wrapperStyle={{ fontSize: 11, color: "#9CA3AF", paddingTop: 8 }}
          />

          <Line
            yAxisId="dwell"
            type="monotone"
            dataKey="dwell"
            name="Dwell Time (ms)"
            stroke="#8B5CF6"
            strokeWidth={2}
            dot={{ r: 3, fill: "#8B5CF6" }}
            connectNulls={false}
            activeDot={{ r: 5 }}
          />

          <Line
            yAxisId="blink"
            type="monotone"
            dataKey="blink"
            name="Blink Rate/min"
            stroke="#22D3EE"
            strokeWidth={2}
            dot={{ r: 3, fill: "#22D3EE" }}
            connectNulls={false}
            activeDot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {hasData && (
        <p className="text-center text-xs text-gray-500 -mt-1">
          {data.length} semanas · Los cortes visibles = abandono por fatiga ocular (clínicamente esperado)
        </p>
      )}
    </div>
  );
}
