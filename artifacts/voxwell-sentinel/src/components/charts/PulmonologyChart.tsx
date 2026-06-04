import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";

interface PulmoPoint {
  label: string;
  ikd?: number;
  fvc?: number;
}

export function PulmonologyChart({ data }: { data: PulmoPoint[] }) {
  return (
    <div className="h-[400px] w-full">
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
            formatter={(val: number, name: string) => [
              typeof val === "number" ? val.toFixed(1) : val,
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
  );
}
