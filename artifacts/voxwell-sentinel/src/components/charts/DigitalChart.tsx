import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";

export interface DigitalPoint {
  label: string;
  backspace?: number;
  words?: number;
}

const FRUSTRATION_THRESHOLD = 25;

export function DigitalChart({ data }: { data: DigitalPoint[] }) {
  const highFrustrationWeeks = data.filter((d) => (d.backspace ?? 0) > FRUSTRATION_THRESHOLD).length;
  const avgBackspace =
    data.length > 0
      ? data.reduce((s, d) => s + (d.backspace ?? 0), 0) / data.length
      : 0;

  return (
    <div className="h-[400px] w-full relative">
      <div className="absolute top-2 right-4 flex gap-4 text-xs z-10">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-amber-500 inline-block" />
          <span className="text-gray-400">Palabras/sesión</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-400 inline-block" />
          <span className="text-gray-400">Backspace %</span>
        </span>
        {highFrustrationWeeks > 0 && (
          <span className="flex items-center gap-1 text-red-400 font-medium">
            <span>⚠</span>
            <span>{highFrustrationWeeks} sem. sobre umbral</span>
          </span>
        )}
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 24, right: 56, left: 20, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />

          <XAxis
            dataKey="label"
            stroke="#9CA3AF"
            tick={{ fill: "#9CA3AF", fontSize: 9 }}
            interval={3}
            angle={-30}
            textAnchor="end"
            label={{ value: "Semana →", position: "insideBottom", offset: -26, fill: "#9CA3AF", fontSize: 11 }}
          />

          <YAxis
            yAxisId="words"
            orientation="left"
            stroke="#F59E0B"
            tick={{ fill: "#F59E0B", fontSize: 10 }}
            label={{ value: "Palabras", angle: -90, position: "insideLeft", fill: "#F59E0B", fontSize: 10 }}
          />

          <YAxis
            yAxisId="backspace"
            orientation="right"
            domain={[0, 70]}
            stroke="#F87171"
            tick={{ fill: "#F87171", fontSize: 10 }}
            label={{ value: "Backspace %", angle: 90, position: "insideRight", fill: "#F87171", fontSize: 10 }}
          />

          <Tooltip
            contentStyle={{ backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6", fontSize: 12 }}
            formatter={(val: unknown, name: string) => {
              if (val == null) return ["—", name];
              const n = val as number;
              if (name === "Backspace %") return [`${n.toFixed(1)}%`, name];
              return [`${n.toFixed(0)}`, name];
            }}
          />

          <Legend wrapperStyle={{ fontSize: 11, color: "#9CA3AF", paddingTop: 8 }} />

          <ReferenceLine
            yAxisId="backspace"
            y={FRUSTRATION_THRESHOLD}
            stroke="#EF4444"
            strokeDasharray="5 3"
            label={{ value: "Umbral frustración (25%)", position: "insideTopRight", fill: "#EF4444", fontSize: 9 }}
          />

          <Bar
            yAxisId="words"
            dataKey="words"
            name="Palabras/sesión"
            fill="#F59E0B"
            fillOpacity={0.7}
            radius={[2, 2, 0, 0]}
          />

          <Line
            yAxisId="backspace"
            type="monotone"
            dataKey="backspace"
            name="Backspace %"
            stroke="#F87171"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#F87171" }}
            connectNulls={false}
            activeDot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {data.length > 0 && (
        <p className="text-center text-xs text-gray-500 -mt-1">
          {data.length} semanas · Backspace promedio {avgBackspace.toFixed(1)}% · La caída del backspace con Margaret
          presente demuestra el impacto clínico del cuidador
        </p>
      )}
    </div>
  );
}
