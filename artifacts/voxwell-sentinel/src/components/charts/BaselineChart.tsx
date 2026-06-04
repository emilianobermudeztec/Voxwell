import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceArea } from "recharts";

export function BaselineChart({ data }: { data: any[] }) {
  return (
    <div className="h-[400px] w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis dataKey="label" stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
          <YAxis stroke="#10B981" tick={{ fill: '#10B981' }} domain={[250, 400]} />
          
          <Tooltip 
            contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F3F4F6' }}
          />
          
          <ReferenceArea y1={290} y2={330} fill="#10B981" fillOpacity={0.1} />

          <Line type="monotone" dataKey="ikd" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#1F2937', stroke: '#10B981' }} name="IKD (ms)" />
        </LineChart>
      </ResponsiveContainer>
      <div className="absolute top-1/2 right-12 -translate-y-1/2 text-[#10B981] font-mono text-sm opacity-60">
        BANDA NOMINAL
      </div>
    </div>
  );
}
