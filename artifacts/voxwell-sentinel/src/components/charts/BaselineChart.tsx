import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceArea, Legend } from "recharts";

interface BaselinePoint {
  label: string;
  ikd?: number;
  bpm?: number;
}

export function BaselineChart({ data }: { data: BaselinePoint[] }) {
  const hasIkd = data.some((d) => d.ikd !== undefined);
  const hasBpm = data.some((d) => d.bpm !== undefined);

  return (
    <div className="h-[400px] w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 40, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis
            dataKey="label"
            stroke="#9CA3AF"
            tick={{ fill: "#9CA3AF", fontSize: 11 }}
            interval={Math.max(0, Math.floor(data.length / 8) - 1)}
          />
          {hasIkd && (
            <YAxis
              yAxisId="ikd"
              stroke="#10B981"
              tick={{ fill: "#10B981", fontSize: 11 }}
              domain={[200, 500]}
              label={{ value: "IKD (ms)", angle: -90, position: "insideLeft", fill: "#10B981", fontSize: 11 }}
            />
          )}
          {hasBpm && (
            <YAxis
              yAxisId="bpm"
              orientation="right"
              stroke="#60A5FA"
              tick={{ fill: "#60A5FA", fontSize: 11 }}
              domain={[50, 100]}
              label={{ value: "BPM", angle: 90, position: "insideRight", fill: "#60A5FA", fontSize: 11 }}
            />
          )}

          <Tooltip
            contentStyle={{ backgroundColor: "#1F2937", borderColor: "#374151", color: "#F3F4F6" }}
            formatter={(val: number, name: string) => [
              typeof val === "number" ? val.toFixed(1) : val,
              name,
            ]}
          />
          <Legend wrapperStyle={{ color: "#9CA3AF" }} />

          {hasIkd && (
            <ReferenceArea yAxisId="ikd" y1={280} y2={380} fill="#10B981" fillOpacity={0.08} />
          )}
          {hasBpm && (
            <ReferenceArea yAxisId="bpm" y1={65} y2={80} fill="#60A5FA" fillOpacity={0.06} />
          )}

          {hasIkd && (
            <Line
              yAxisId="ikd"
              type="monotone"
              dataKey="ikd"
              stroke="#10B981"
              strokeWidth={2}
              dot={false}
              name="IKD (ms)"
              connectNulls
            />
          )}
          {hasBpm && (
            <Line
              yAxisId="bpm"
              type="monotone"
              dataKey="bpm"
              stroke="#60A5FA"
              strokeWidth={2}
              dot={false}
              name="BPM"
              connectNulls
            />
          )}
        </LineChart>
      </ResponsiveContainer>
      <div className="absolute top-8 right-14 text-[#10B981] font-mono text-xs opacity-50">
        BANDA NOMINAL
      </div>
      <p className="text-center text-xs text-gray-500 mt-1">
        {data.length} sesiones reales · Control ambulatorio
      </p>
    </div>
  );
}
