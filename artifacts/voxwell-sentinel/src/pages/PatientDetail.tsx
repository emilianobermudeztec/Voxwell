import { useParams, Link } from "wouter";
import { PATIENTS } from "@/data/patients";
import { ArrowLeft, Activity, Heart, Wind, Keyboard, Brain, Clock, AlertTriangle } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MetricCard } from "@/components/MetricCard";
import { PulmonologyChart } from "@/components/charts/PulmonologyChart";
import { GastroChart } from "@/components/charts/GastroChart";
import { NeuroChart } from "@/components/charts/NeuroChart";
import { BaselineChart } from "@/components/charts/BaselineChart";
import { motion } from "framer-motion";

export default function PatientDetail() {
  const { patientId } = useParams();
  
  // patientId is the key ('carlos', 'elena', etc.)
  const patientKey = patientId as keyof typeof PATIENTS;
  const patient = PATIENTS[patientKey];

  if (!patient) {
    return <div className="p-8 text-white">Paciente no encontrado</div>;
  }

  const renderDashboard = () => {
    switch (patient.dashboardType) {
      case "pulmonology":
        return <PulmonologyChart data={patient.sessions} />;
      case "gastro":
        return <GastroChart data={patient.sessions} currentSwallow={patient.metrics.swallow!} />;
      case "neuro":
        return <NeuroChart data={patient.benchmarkData!} />;
      case "baseline":
        return <BaselineChart data={patient.sessions} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#0F1623] text-white pb-12">
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#151E2E] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/clinical" className="text-gray-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-800">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">{patient.name}</h1>
                <StatusBadge status={patient.status} />
              </div>
              <div className="text-sm text-gray-400 flex items-center gap-2 mt-1">
                <span className="font-mono">{patient.id}</span>
                <span>•</span>
                <span>{patient.tipo}</span>
                <span>•</span>
                <span>{patient.metodo}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="resumen" className="w-full">
          <TabsList className="bg-[#151E2E] border border-gray-800 p-1 mb-8">
            <TabsTrigger value="resumen" className="data-[state=active]:bg-gray-800 data-[state=active]:text-white text-gray-400">
              Resumen
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-gray-800 data-[state=active]:text-white text-gray-400">
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="historico" className="data-[state=active]:bg-gray-800 data-[state=active]:text-white text-gray-400">
              Histórico
            </TabsTrigger>
          </TabsList>

          <TabsContent value="resumen">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <MetricCard 
                title="Frecuencia Cardíaca" 
                value={patient.metrics.bpm} 
                unit="bpm" 
                icon={<Heart className="w-5 h-5 text-rose-500" />}
                trend={{ value: "↑ 5%", isPositive: false }}
              />
              {patient.metrics.ikd && (
                <MetricCard 
                  title="Inter-Key Delay" 
                  value={patient.metrics.ikd} 
                  unit="ms" 
                  icon={<Keyboard className="w-5 h-5 text-blue-500" />}
                  trend={{ value: "↑ 120ms", isPositive: false }}
                />
              )}
              {patient.metrics.fvc && (
                <MetricCard 
                  title="FVC Estimado" 
                  value={patient.metrics.fvc} 
                  unit="%" 
                  icon={<Wind className="w-5 h-5 text-sky-500" />}
                  trend={{ value: "↓ 2%", isPositive: false }}
                />
              )}
              {patient.metrics.dwell && (
                <MetricCard 
                  title="Dwell Time Promedio" 
                  value={patient.metrics.dwell} 
                  unit="ms" 
                  icon={<Clock className="w-5 h-5 text-purple-500" />}
                  trend={{ value: "↑ 400ms", isPositive: false }}
                />
              )}
              {patient.metrics.swallow && (
                <MetricCard 
                  title="Eficiencia Deglución" 
                  value={patient.metrics.swallow} 
                  unit="%" 
                  icon={<AlertTriangle className="w-5 h-5 text-amber-500" />}
                  trend={{ value: "↓ 12%", isPositive: false }}
                />
              )}
              {patient.metrics.neuro && (
                <MetricCard 
                  title="Carga Cognitiva" 
                  value={patient.metrics.neuro} 
                  unit="/100" 
                  icon={<Brain className="w-5 h-5 text-indigo-500" />}
                  trend={{ value: "Estable", isPositive: true }}
                />
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="dashboard">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#151E2E] border border-gray-800 rounded-xl p-6"
            >
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white mb-2">{patient.dashboardTitle}</h2>
                <p className="text-gray-400 text-sm">{patient.dashboardDesc}</p>
              </div>
              {renderDashboard()}
            </motion.div>
          </TabsContent>

          <TabsContent value="historico">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#151E2E] border border-gray-800 rounded-xl overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-400">
                  <thead className="text-xs uppercase bg-gray-800 text-gray-300">
                    <tr>
                      <th className="px-6 py-4">Timestamp</th>
                      <th className="px-6 py-4">BPM</th>
                      {patient.metrics.ikd && <th className="px-6 py-4">IKD (ms)</th>}
                      {patient.metrics.fvc && <th className="px-6 py-4">FVC (%)</th>}
                      {patient.metrics.dwell && <th className="px-6 py-4">Dwell (ms)</th>}
                      {patient.metrics.swallow && <th className="px-6 py-4">Swallow (%)</th>}
                      {patient.metrics.backspace !== undefined && <th className="px-6 py-4">Backspaces</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {patient.history.map((h, i) => (
                      <tr key={i} className="border-b border-gray-800 hover:bg-gray-800/50">
                        <td className="px-6 py-4 font-mono text-white">{h.ts}</td>
                        <td className="px-6 py-4">{h.bpm}</td>
                        {h.ikd && <td className="px-6 py-4">{h.ikd}</td>}
                        {h.fvc && <td className="px-6 py-4">{h.fvc}</td>}
                        {h.dwell && <td className="px-6 py-4">{h.dwell}</td>}
                        {h.swallow && <td className="px-6 py-4">{h.swallow}</td>}
                        {h.backspace !== undefined && <td className="px-6 py-4">{h.backspace}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
