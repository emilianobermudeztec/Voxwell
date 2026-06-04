import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Legend, ZAxis } from "recharts";

export function NeuroChart({ data }: { data: any[] }) {
  // Transform data for scatter chart format
  const realeyeData = data.map((d, i) => ({ x: i + 1, y: d.realeye, z: 1 }));
  const tobiiData = data.map((d, i) => ({ x: i + 1, y: d.tobii, z: 1 }));
  const irisbondData = data.map((d, i) => ({ x: i + 1, y: d.irisbond, z: 1 }));

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis type="number" dataKey="x" name="Sesión" domain={[1, 12]} stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} tickCount={12} />
          <YAxis type="number" dataKey="y" name="Precisión %" domain={[50, 100]} stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
          <ZAxis type="number" range={[60, 60]} />
          
          <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151' }} />
          <Legend wrapperStyle={{ color: '#9CA3AF' }} />
          
          <ReferenceLine x={5.5} stroke="#6B7280" strokeDasharray="3 3" label={{ position: 'top', value: 'Cambio de Luz', fill: '#9CA3AF', fontSize: 12 }} />
          <ReferenceLine y={85} stroke="#EF4444" strokeDasharray="3 3" label={{ position: 'right', value: 'Umbral Crítico', fill: '#EF4444', fontSize: 12 }} />

          <Scatter name="RealEye (Paciente)" data={realeyeData} fill="#A855F7" shape="circle" />
          <Scatter name="Tobii (Ref)" data={tobiiData} fill="#3B82F6" shape="square" />
          <Scatter name="IrisBond (Ref)" data={irisbondData} fill="#14B8A6" shape="triangle" />
        </ScatterChart>
      </ResponsiveContainer>
      <div className="absolute bottom-16 right-16 text-red-400 font-mono text-sm opacity-60">
        ZONA DE DESCALIBRACIÓN
      </div>
    </div>
  );
}
