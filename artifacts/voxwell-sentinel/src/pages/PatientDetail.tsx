import { useParams, Link } from "wouter";
import { PATIENTS } from "@/data/patients";
import { ArrowLeft, Heart, Wind, Keyboard, Brain, Clock, AlertTriangle } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MetricCard } from "@/components/MetricCard";
import { PulmonologyChart } from "@/components/charts/PulmonologyChart";
import { GastroChart } from "@/components/charts/GastroChart";
import { NeuroChart } from "@/components/charts/NeuroChart";
import { BaselineChart } from "@/components/charts/BaselineChart";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useT } from "@/lib/i18n";
import { AppControls } from "@/components/AppControls";

export default function PatientDetail() {
  const { patientId } = useParams();
  const { lang } = useApp();
  const t = useT(lang);

  const patientKey = patientId as keyof typeof PATIENTS;
  const patient = PATIENTS[patientKey];

  if (!patient) {
    return <div className="p-8 text-white">{t("patient_not_found")}</div>;
  }

  const localizedStatus =
    patient.status === "Estable" ? t("status_estable") :
    patient.status === "Alerta" ? t("status_alerta") :
    patient.status === "Crítico" ? t("status_critico") : patient.status;

  const renderDashboard = () => {
    switch (patient.dashboardType) {
      case "pulmonology": return <PulmonologyChart data={patient.sessions} />;
      case "gastro": return <GastroChart data={patient.sessions} currentSwallow={patient.metrics.swallow!} />;
      case "neuro": return <NeuroChart data={patient.benchmarkData!} />;
      case "baseline": return <BaselineChart data={patient.sessions} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-gray-50 dark:bg-[#0F1623] text-gray-900 dark:text-white pb-12 transition-colors duration-300">
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#151E2E] sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/clinical" className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{patient.name}</h1>
                <StatusBadge status={localizedStatus} rawStatus={patient.status} />
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-1">
                <span className="font-mono">{patient.id}</span>
                <span>•</span>
                <span>{patient.tipo}</span>
                <span>•</span>
                <span>{patient.metodo}</span>
              </div>
            </div>
          </div>
          <AppControls />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="resumen" className="w-full">
          <TabsList className="bg-gray-100 dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 p-1 mb-8">
            <TabsTrigger
              value="resumen"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-gray-400"
              data-testid="tab-summary"
            >
              {t("tab_summary")}
            </TabsTrigger>
            <TabsTrigger
              value="dashboard"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-gray-400"
              data-testid="tab-dashboard"
            >
              {t("tab_dashboard")}
            </TabsTrigger>
            <TabsTrigger
              value="historico"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-gray-400"
              data-testid="tab-history"
            >
              {t("tab_history")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="resumen">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <MetricCard
                title={t("metric_bpm")}
                value={patient.metrics.bpm}
                unit="bpm"
                icon={<Heart className="w-5 h-5 text-rose-500" />}
                trend={{ value: "↑ 5%", isPositive: false }}
              />
              {patient.metrics.ikd && (
                <MetricCard
                  title={t("metric_ikd")}
                  value={patient.metrics.ikd}
                  unit="ms"
                  icon={<Keyboard className="w-5 h-5 text-blue-500" />}
                  trend={{ value: "↑ 120ms", isPositive: false }}
                />
              )}
              {patient.metrics.fvc && (
                <MetricCard
                  title={t("metric_fvc")}
                  value={patient.metrics.fvc}
                  unit="%"
                  icon={<Wind className="w-5 h-5 text-sky-500" />}
                  trend={{ value: "↓ 2%", isPositive: false }}
                />
              )}
              {patient.metrics.dwell && (
                <MetricCard
                  title={t("metric_dwell")}
                  value={patient.metrics.dwell}
                  unit="ms"
                  icon={<Clock className="w-5 h-5 text-purple-500" />}
                  trend={{ value: "↑ 400ms", isPositive: false }}
                />
              )}
              {patient.metrics.swallow && (
                <MetricCard
                  title={t("metric_swallow")}
                  value={patient.metrics.swallow}
                  unit="%"
                  icon={<AlertTriangle className="w-5 h-5 text-amber-500" />}
                  trend={{ value: "↓ 12%", isPositive: false }}
                />
              )}
              {patient.metrics.neuro && (
                <MetricCard
                  title={t("metric_neuro")}
                  value={patient.metrics.neuro}
                  unit="/100"
                  icon={<Brain className="w-5 h-5 text-indigo-500" />}
                  trend={{ value: lang === "es" ? "Estable" : "Stable", isPositive: true }}
                />
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="dashboard">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-6"
            >
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{patient.dashboardTitle}</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{patient.dashboardDesc}</p>
              </div>
              {renderDashboard()}
            </motion.div>
          </TabsContent>

          <TabsContent value="historico">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                  <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                    <tr>
                      <th className="px-6 py-4">{t("history_timestamp")}</th>
                      <th className="px-6 py-4">{t("history_bpm")}</th>
                      {patient.metrics.ikd && <th className="px-6 py-4">{t("history_ikd")}</th>}
                      {patient.metrics.fvc && <th className="px-6 py-4">{t("history_fvc")}</th>}
                      {patient.metrics.dwell && <th className="px-6 py-4">{t("history_dwell")}</th>}
                      {patient.metrics.swallow && <th className="px-6 py-4">{t("history_swallow")}</th>}
                      {patient.metrics.backspace !== undefined && <th className="px-6 py-4">{t("history_backspace")}</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {patient.history.map((h, i) => (
                      <tr key={i} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="px-6 py-4 font-mono text-gray-900 dark:text-white">{h.ts}</td>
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
