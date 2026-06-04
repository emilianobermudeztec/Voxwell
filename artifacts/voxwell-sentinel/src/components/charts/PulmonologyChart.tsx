import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";

export function PulmonologyChart({ data }: { data: any[] }) {
  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis dataKey="label" stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
          <YAxis yAxisId="left" stroke="#F87171" tick={{ fill: '#F87171' }} domain={[0, 1000]} />
          <YAxis yAxisId="right" orientation="right" stroke="#60A5FA" tick={{ fill: '#60A5FA' }} domain={[0, 100]} />
          
          <Tooltip 
            contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F3F4F6' }}
            itemStyle={{ color: '#F3F4F6' }}
          />
          
          <ReferenceLine y={500} yAxisId="left" stroke="#EF4444" strokeDasharray="3 3" label={{ position: 'top', value: 'Umbral IKD', fill: '#EF4444', fontSize: 12 }} />
          <ReferenceLine y={60} yAxisId="right" stroke="#3B82F6" strokeDasharray="3 3" label={{ position: 'top', value: 'Umbral FVC', fill: '#3B82F6', fontSize: 12 }} />

          <Area yAxisId="left" type="monotone" dataKey="ikd" fill="#EF4444" stroke="#EF4444" fillOpacity={0.2} name="IKD (ms)" />
          <Line yAxisId="right" type="monotone" dataKey="fvc" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, fill: '#1F2937', stroke: '#3B82F6' }} name="FVC (%)" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
