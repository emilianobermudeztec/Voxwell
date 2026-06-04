import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, RadialBarChart, RadialBar } from "recharts";

export function GastroChart({ data, currentSwallow }: { data: any[], currentSwallow: number }) {
  const gaugeData = [
    { name: 'Swallow', value: currentSwallow, fill: currentSwallow < 50 ? '#EF4444' : currentSwallow < 70 ? '#F59E0B' : '#10B981' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
      <div className="col-span-1 flex flex-col items-center justify-center bg-[#151E2E] rounded-xl border border-gray-800">
        <h4 className="text-gray-400 text-sm font-medium mb-4">Eficiencia Deglución Actual</h4>
        <div className="relative w-48 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart 
              cx="50%" cy="50%" 
              innerRadius="70%" outerRadius="100%" 
              barSize={20} 
              data={gaugeData} 
              startAngle={180} endAngle={0}
            >
              <RadialBar background={{ fill: '#374151' }} dataKey="value" cornerRadius={10} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
            <span className="text-4xl font-bold text-white">{currentSwallow}%</span>
            <span className="text-xs font-medium text-red-400 mt-1">Crítico</span>
          </div>
        </div>
      </div>
      
      <div className="col-span-1 lg:col-span-2 bg-[#151E2E] rounded-xl border border-gray-800 p-4">
        <h4 className="text-gray-400 text-sm font-medium mb-4">Degradación Histórica (12 Sesiones)</h4>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSwallow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                  <stop offset="50%" stopColor="#F59E0B" stopOpacity={0.5}/>
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0.8}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
              <XAxis dataKey="label" stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
              <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 12 }} domain={[0, 100]} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F3F4F6' }}
              />
              <ReferenceLine y={50} stroke="#EF4444" strokeDasharray="3 3" />
              <Area type="monotone" dataKey="swallow" stroke="#10B981" fillOpacity={1} fill="url(#colorSwallow)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
