import { useParams, Link } from "wouter";
import { useState, useMemo } from "react";
import { PATIENTS, PATIENT_KEY_TO_ID, formatWeek } from "@/data/patients";
import { ArrowLeft, Heart, Wind, Keyboard, Brain, Clock, AlertTriangle, Loader2, ChevronLeft, ChevronRight, Eye, Activity, Download } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MetricCard } from "@/components/MetricCard";
import { PulmonologyChart } from "@/components/charts/PulmonologyChart";
import { GastroChart } from "@/components/charts/GastroChart";
import { NeuroChart } from "@/components/charts/NeuroChart";
import { BaselineChart } from "@/components/charts/BaselineChart";
import { DigitalChart } from "@/components/charts/DigitalChart";
import { NeumologiaPanel } from "@/components/charts/NeumologiaPanel";
import { NeurologiaPanel } from "@/components/charts/NeurologiaPanel";
import { PsicologiaPanel } from "@/components/charts/PsicologiaPanel";
import { GastroPanel } from "@/components/charts/GastroPanel";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useT } from "@/lib/i18n";
import { AppControls } from "@/components/AppControls";
import { usePatients, usePatientHistory } from "@/hooks/useLiveData";
import type { ClinicalSession } from "@workspace/api-client-react";
import { TrendCard } from "@/components/TrendCard";
import { AlertTimeline } from "@/components/AlertTimeline";
import { computeTrends, detectAlerts } from "@/lib/clinicalTrends";

function computeInterfaceSuggestions(
  sessions: ClinicalSession[],
  trajectory: string,
  inputMethod: string
): Set<number> {
  const flagged = new Set<number>();
  if (trajectory !== "Worsening" || inputMethod !== "keyboard") return flagged;
  const sorted = [...sessions]
    .filter((s) => s.semana != null)
    .sort((a, b) => (a.semana ?? 0) - (b.semana ?? 0));
  const qualifying = sorted.filter((s) => (s.ikdMs ?? 0) > 700 && (s.backspaceRate ?? 0) > 0.25);
  if (qualifying.length < 3) return flagged;
  let run: typeof qualifying = [qualifying[0]];
  for (let i = 1; i < qualifying.length; i++) {
    const gap = (qualifying[i].semana ?? 0) - (qualifying[i - 1].semana ?? 0);
    if (gap <= 2) {
      run.push(qualifying[i]);
    } else {
      if (run.length >= 3) run.forEach((s) => s.semana != null && flagged.add(s.semana));
      run = [qualifying[i]];
    }
  }
  if (run.length >= 3) run.forEach((s) => s.semana != null && flagged.add(s.semana));
  return flagged;
}

export default function PatientDetail() {
  const { patientId } = useParams();
  const { lang } = useApp();
  const t = useT(lang);

  const patientKey = patientId as string;
  const staticPatient = PATIENTS[patientKey];
  const patientApiId = PATIENT_KEY_TO_ID[patientKey] ?? "";

  const { data: apiPatients } = usePatients();
  const { data: history, isLoading: historyLoading } = usePatientHistory(patientApiId);

  if (!staticPatient) {
    return <div className="p-8 text-white">{t("patient_not_found")}</div>;
  }

  const apiPatient = apiPatients?.find((p) => p.idPaciente === patientApiId);
  const liveStatus = apiPatient?.estatusActual ?? "—";
  const localizedStatus =
    liveStatus === "Estable" ? t("status_estable") :
    liveStatus === "Alerta" ? t("status_alerta") :
    liveStatus === "Crítico" ? t("status_critico") : liveStatus;

  const sessions: ClinicalSession[] = history ?? [];
  const lastSession = sessions.length > 0 ? sessions[sessions.length - 1] : undefined;

  // ── Chart data transforms ────────────────────────────────────────────────
  const pulmoData = sessions.map((s) => ({
    label: formatWeek(s.semana),
    ikd: s.ikdMs,
    fvc: s.fvcPercent,
    bipap: s.horasUsoBiPAP,
  }));

  const gastroData = sessions.map((s) => ({
    label: formatWeek(s.semana),
    swallow: s.swallowEfficiency,
    dwell: s.dwellTimeMs,
    porciones: s.porcionesComidaDia,
    tiempoMin: s.tiempoAlimentacionMin,
    consistencia: s.consistenciaAlimento,
  }));

  // Neuro (Marco - Eye-Tracking fatigue): include ALL sessions so NaN gaps
  // render as visible breaks (connectNulls=false in NeuroChart).
  const neuroData = sessions.map((s) => ({
    semana: s.semana ?? 0,
    dwell: s.dwellTimeMs ?? undefined,
    blink: s.blinkRatePm ?? undefined,
  }));

  const baselineData = sessions.map((s) => ({
    label: formatWeek(s.semana),
    ikd: s.ikdMs,
    bpm: s.bpmPromedio,
  }));

  // Digital (Mirjana - keyboard frustration): backspaceRate 0-1 → display as %
  const digitalData = sessions.map((s) => ({
    label: formatWeek(s.semana),
    backspace: s.backspaceRate != null ? s.backspaceRate * 100 : undefined,
    words: s.palabrasSesion ?? undefined,
  }));

  const currentSwallow = lastSession?.swallowEfficiency ?? 0;

  const renderDashboard = () => {
    if (historyLoading) {
      return (
        <div className="h-[400px] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#178BB5] animate-spin" />
        </div>
      );
    }
    switch (staticPatient.dashboardType) {
      case "pulmonology": return <PulmonologyChart data={pulmoData} />;
      case "gastro": return <GastroChart data={gastroData} currentSwallow={currentSwallow} />;
      case "neuro": return <NeuroChart data={neuroData} />;
      case "baseline": return <BaselineChart data={baselineData} />;
      case "digital": return <DigitalChart data={digitalData} />;
      default: return null;
    }
  };

  const PAGE_SIZE = 60;
  const [historyPage, setHistoryPage] = useState(0);
  const sortedHistory = [...sessions].reverse();
  const totalPages = Math.ceil(sortedHistory.length / PAGE_SIZE);
  const displayHistory = sortedHistory.slice(historyPage * PAGE_SIZE, (historyPage + 1) * PAGE_SIZE);

  const hasIkd = sessions.some((s) => s.ikdMs != null);
  const hasFvc = sessions.some((s) => s.fvcPercent != null);
  const hasDwell = sessions.some((s) => s.dwellTimeMs != null);
  const hasSwallow = sessions.some((s) => s.swallowEfficiency != null);
  const hasBackspace = sessions.some((s) => s.backspaceRate != null);
  const hasNeuro = sessions.some((s) => s.neurocognitivaScore != null);
  const hasSpo2 = sessions.some((s) => s.spo2Nocturna != null);
  const hasPhq9 = sessions.some((s) => s.phq9Proxy != null);
  const hasBlink = sessions.some((s) => s.blinkRatePm != null);

  const trends = useMemo(() => computeTrends(sessions), [sessions]);
  const alertEvents = useMemo(() => detectAlerts(sessions), [sessions]);

  const suggestedWeeks = useMemo(
    () => computeInterfaceSuggestions(sessions, staticPatient.trajectory, staticPatient.inputMethod),
    [sessions, staticPatient.trajectory, staticPatient.inputMethod]
  );
  const hasInterfaceSuggestion = suggestedWeeks.size > 0;

  const exportCSV = () => {
    const headers = [
      "Semana","Etapa","BPM","SpO2_%","IKD_ms","FVC_%","DwellTime_ms","BlinkRate_pm",
      "Swallow_%","Backspace_%","Neurocognitiva","PHQ9","GAD7","ALSFRS_R_Resp",
      "BiPAP_h_noche","Eventos_Tos","Porciones_dia","Tiempo_Alimentacion_min",
      "Consistencia","Score_IA","Nivel_Urgencia","Sugerencia_Cambio_Interfaz",
    ];
    const rows = [...sessions]
      .sort((a, b) => (a.semana ?? 0) - (b.semana ?? 0))
      .map((s) => [
        s.semana ?? "", s.etapa ?? "", s.bpmPromedio?.toFixed(1) ?? "",
        s.spo2Nocturna?.toFixed(1) ?? "", s.ikdMs?.toFixed(0) ?? "",
        s.fvcPercent?.toFixed(1) ?? "", s.dwellTimeMs?.toFixed(0) ?? "",
        s.blinkRatePm?.toFixed(1) ?? "", s.swallowEfficiency?.toFixed(1) ?? "",
        s.backspaceRate != null ? (s.backspaceRate * 100).toFixed(1) : "",
        s.neurocognitivaScore?.toFixed(1) ?? "", s.phq9Proxy?.toFixed(0) ?? "",
        s.gad7Proxy?.toFixed(0) ?? "", s.alsfrsRResp ?? "",
        s.horasUsoBiPAP?.toFixed(1) ?? "", s.eventosTos ?? "",
        s.porcionesComidaDia ?? "", s.tiempoAlimentacionMin ?? "",
        s.consistenciaAlimento ?? "", s.scoreAlertaIA?.toFixed(0) ?? "",
        s.nivelUrgencia ?? "",
        s.semana != null && suggestedWeeks.has(s.semana) ? "MIGRAR A EYE-TRACKING" : "",
      ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${patientApiId}_${staticPatient.key}_sesiones.csv`;
    a.click();
    URL.revokeObjectURL(url);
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
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{staticPatient.name}</h1>
                <StatusBadge status={localizedStatus} rawStatus={liveStatus} />
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-1">
                <span className="font-mono">{staticPatient.id}</span>
                <span>•</span>
                <span>{staticPatient.tipo}</span>
                <span>•</span>
                <span>{staticPatient.metodo}</span>
                {sessions.length > 0 && (
                  <>
                    <span>•</span>
                    <span className="text-[#178BB5]">{sessions.length} {lang === "es" ? "sesiones reales" : "real sessions"}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <AppControls />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="resumen" className="w-full">
          <div className="overflow-x-auto mb-8">
            <TabsList className="bg-gray-100 dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 p-1 inline-flex min-w-max w-full">
              <TabsTrigger
                value="resumen"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-gray-400 whitespace-nowrap"
                data-testid="tab-summary"
              >
                {t("tab_summary")}
              </TabsTrigger>
              <TabsTrigger
                value="dashboard"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-gray-400 whitespace-nowrap"
                data-testid="tab-dashboard"
              >
                {t("tab_dashboard")}
              </TabsTrigger>
              <TabsTrigger
                value="neumologia"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-gray-400 whitespace-nowrap"
              >
                <Wind className="w-3.5 h-3.5 mr-1.5 inline" />
                {t("tab_neumologia")}
              </TabsTrigger>
              <TabsTrigger
                value="neurologia"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-gray-400 whitespace-nowrap"
              >
                <Keyboard className="w-3.5 h-3.5 mr-1.5 inline" />
                {t("tab_neurologia")}
              </TabsTrigger>
              <TabsTrigger
                value="psicologia"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-gray-400 whitespace-nowrap"
              >
                <Brain className="w-3.5 h-3.5 mr-1.5 inline" />
                {t("tab_psicologia")}
              </TabsTrigger>
              <TabsTrigger
                value="gastro"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-gray-400 whitespace-nowrap"
              >
                <Heart className="w-3.5 h-3.5 mr-1.5 inline" />
                {t("tab_gastro")}
              </TabsTrigger>
              <TabsTrigger
                value="historico"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-gray-400 whitespace-nowrap"
                data-testid="tab-history"
              >
                {t("tab_history")}
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="resumen">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {lastSession?.bpmPromedio != null && (
                <MetricCard
                  title={t("metric_bpm")}
                  value={Math.round(lastSession.bpmPromedio)}
                  unit="bpm"
                  icon={<Heart className="w-5 h-5 text-rose-500" />}
                  trend={{ value: lastSession.bpmPromedio > 100 ? "↑ Elevado" : "Normal", isPositive: lastSession.bpmPromedio <= 100 }}
                />
              )}
              {lastSession?.spo2Nocturna != null && (
                <MetricCard
                  title="SpO₂ Nocturna"
                  value={Math.round(lastSession.spo2Nocturna)}
                  unit="%"
                  icon={<Activity className="w-5 h-5 text-sky-400" />}
                  trend={{ value: lastSession.spo2Nocturna < 92 ? "↓ Hipoxia" : "Normal", isPositive: lastSession.spo2Nocturna >= 92 }}
                />
              )}
              {lastSession?.ikdMs != null && (
                <MetricCard
                  title={t("metric_ikd")}
                  value={Math.round(lastSession.ikdMs)}
                  unit="ms"
                  icon={<Keyboard className="w-5 h-5 text-blue-500" />}
                  trend={{ value: lastSession.ikdMs > 500 ? "↑ Lento" : "Normal", isPositive: lastSession.ikdMs <= 500 }}
                />
              )}
              {lastSession?.fvcPercent != null && (
                <MetricCard
                  title={t("metric_fvc")}
                  value={Math.round(lastSession.fvcPercent)}
                  unit="%"
                  icon={<Wind className="w-5 h-5 text-sky-500" />}
                  trend={{ value: lastSession.fvcPercent < 60 ? "↓ Bajo" : "Normal", isPositive: lastSession.fvcPercent >= 60 }}
                />
              )}
              {lastSession?.dwellTimeMs != null && (
                <MetricCard
                  title={t("metric_dwell")}
                  value={Math.round(lastSession.dwellTimeMs)}
                  unit="ms"
                  icon={<Eye className="w-5 h-5 text-purple-500" />}
                  trend={{ value: lastSession.dwellTimeMs > 2000 ? "↑ Fatiga ocular" : "Normal", isPositive: lastSession.dwellTimeMs <= 2000 }}
                />
              )}
              {lastSession?.blinkRatePm != null && (
                <MetricCard
                  title="Blink Rate"
                  value={Math.round(lastSession.blinkRatePm)}
                  unit="/min"
                  icon={<Eye className="w-5 h-5 text-cyan-400" />}
                  trend={{ value: lastSession.blinkRatePm < 12 ? "↓ Fatiga severa" : "Normal", isPositive: lastSession.blinkRatePm >= 12 }}
                />
              )}
              {lastSession?.swallowEfficiency != null && (
                <MetricCard
                  title={t("metric_swallow")}
                  value={Math.round(lastSession.swallowEfficiency)}
                  unit="%"
                  icon={<AlertTriangle className="w-5 h-5 text-amber-500" />}
                  trend={{ value: lastSession.swallowEfficiency < 55 ? "↓ Crítico" : "Normal", isPositive: lastSession.swallowEfficiency >= 55 }}
                />
              )}
              {lastSession?.neurocognitivaScore != null && (
                <MetricCard
                  title={t("metric_neuro")}
                  value={Math.round(lastSession.neurocognitivaScore)}
                  unit="/100"
                  icon={<Brain className="w-5 h-5 text-indigo-500" />}
                  trend={{ value: lastSession.neurocognitivaScore >= 80 ? "Estable" : "↓ Atención", isPositive: lastSession.neurocognitivaScore >= 80 }}
                />
              )}
              {lastSession?.backspaceRate != null && (
                <MetricCard
                  title="Backspace Rate"
                  value={Math.round(lastSession.backspaceRate * 100)}
                  unit="%"
                  icon={<Clock className="w-5 h-5 text-red-400" />}
                  trend={{ value: lastSession.backspaceRate > 0.25 ? "↑ Frustración" : "Normal", isPositive: lastSession.backspaceRate <= 0.25 }}
                />
              )}
              {lastSession?.phq9Proxy != null && (
                <MetricCard
                  title="PHQ-9 Proxy"
                  value={Math.round(lastSession.phq9Proxy)}
                  unit="/27"
                  icon={<Brain className="w-5 h-5 text-pink-400" />}
                  trend={{ value: lastSession.phq9Proxy >= 15 ? "↑ Severo" : lastSession.phq9Proxy >= 10 ? "Moderado" : "Leve", isPositive: lastSession.phq9Proxy < 10 }}
                />
              )}
              {!lastSession && historyLoading && (
                <div className="col-span-full flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-[#178BB5] animate-spin" />
                </div>
              )}
              {!lastSession && !historyLoading && (
                <div className="col-span-full text-center py-12 text-gray-400 dark:text-gray-600">
                  {lang === "es" ? "Sin datos de sesión disponibles" : "No session data available"}
                </div>
              )}

              {hasInterfaceSuggestion && (
                <div className="col-span-full mt-4">
                  <div className="rounded-xl border-2 border-amber-400/40 bg-amber-50 dark:bg-amber-900/10 p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Eye className="w-5 h-5 text-amber-500" />
                      <h3 className="text-base font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                        {lang === "es" ? "Pasos Siguientes — Transición a Eye-Tracking" : "Next Steps — Eye-Tracking Migration"}
                      </h3>
                    </div>
                    <p className="text-sm text-amber-800 dark:text-amber-200 mb-5">
                      {lang === "es"
                        ? "El patrón de uso de las últimas semanas sugiere que el paciente podría beneficiarse de migrar a interfaz ocular. A continuación se describe el protocolo recomendado:"
                        : "Recent usage patterns suggest the patient may benefit from migrating to eye-tracking input. The recommended protocol is:"}
                    </p>
                    <ol className="space-y-3">
                      {(lang === "es"
                        ? [
                            { step: "1", title: "Evaluación clínica de fatiga digital", desc: "Revisar IKD, Backspace Rate y dwell time con el equipo de neurología para confirmar indicación formal.", status: "active" },
                            { step: "2", title: "Solicitud de dispositivo Eye-Tracking", desc: "Gestionar con el equipo TecSalud la adquisición o préstamo del dispositivo (Tobii PCEye / EyeGaze Edge).", status: "pending" },
                            { step: "3", title: "Configuración y calibración inicial", desc: "Sesión presencial de calibración ocular con el logopeda/TO. Duración estimada: 45 min.", status: "pending" },
                            { step: "4", title: "Período de entrenamiento supervisado (2 semanas)", desc: "Uso paralelo teclado + eye-tracking. El sistema registra métricas comparativas automáticamente.", status: "pending" },
                            { step: "5", title: "Migración completa", desc: "Desactivación del acceso por teclado físico. Seguimiento semanal durante 4 semanas post-migración.", status: "pending" },
                          ]
                        : [
                            { step: "1", title: "Clinical digital fatigue assessment", desc: "Review IKD, Backspace Rate and dwell time with the neurology team for formal indication.", status: "active" },
                            { step: "2", title: "Eye-tracking device request", desc: "Coordinate device acquisition or loan with the TecSalud team (Tobii PCEye / EyeGaze Edge).", status: "pending" },
                            { step: "3", title: "Initial setup and calibration", desc: "In-person ocular calibration session with speech therapist / OT. Estimated duration: 45 min.", status: "pending" },
                            { step: "4", title: "Supervised training period (2 weeks)", desc: "Parallel use of keyboard + eye-tracking. System records comparative metrics automatically.", status: "pending" },
                            { step: "5", title: "Full migration", desc: "Physical keyboard access disabled. Weekly follow-up for 4 weeks post-migration.", status: "pending" },
                          ]
                      ).map((item) => (
                        <li key={item.step} className="flex gap-3">
                          <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 ${
                            item.status === "active"
                              ? "bg-amber-500 text-white"
                              : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                          }`}>
                            {item.status === "active" ? "→" : item.step}
                          </div>
                          <div>
                            <p className={`text-sm font-semibold ${item.status === "active" ? "text-amber-800 dark:text-amber-200" : "text-gray-700 dark:text-gray-300"}`}>
                              {item.title}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.desc}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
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
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{staticPatient.dashboardTitle}</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{staticPatient.dashboardDesc}</p>
                {sessions.length > 0 && (
                  <p className="text-[#178BB5] text-xs mt-1 font-medium">
                    {sessions.length} {lang === "es" ? "registros reales del Google Sheets" : "real records from Google Sheets"}
                  </p>
                )}
              </div>
              {renderDashboard()}

              {!historyLoading && trends.length > 0 && (
                <div className="mt-8 space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                      {lang === "es" ? "Tendencias — vs. hace 4 semanas" : "Trends — vs. 4 weeks ago"}
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {trends.map((tr) => (
                        <TrendCard key={tr.key} trend={tr} lang={lang} />
                      ))}
                    </div>
                  </div>
                  {alertEvents.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                        {lang === "es" ? "Alertas Históricas" : "Historical Alerts"}
                        <span className="ml-2 text-[10px] normal-case text-gray-600 font-normal tracking-normal">
                          ({alertEvents.length} {lang === "es" ? "eventos detectados" : "events detected"})
                        </span>
                      </h3>
                      <AlertTimeline events={alertEvents} lang={lang} />
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="neumologia">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-6"
            >
              {historyLoading ? (
                <div className="flex items-center justify-center py-16"><Loader2 className="w-8 h-8 text-[#178BB5] animate-spin" /></div>
              ) : (
                <NeumologiaPanel sessions={sessions} />
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="neurologia">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-6"
            >
              {historyLoading ? (
                <div className="flex items-center justify-center py-16"><Loader2 className="w-8 h-8 text-[#178BB5] animate-spin" /></div>
              ) : (
                <NeurologiaPanel sessions={sessions} />
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="psicologia">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-6"
            >
              {historyLoading ? (
                <div className="flex items-center justify-center py-16"><Loader2 className="w-8 h-8 text-[#178BB5] animate-spin" /></div>
              ) : (
                <PsicologiaPanel sessions={sessions} />
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="gastro">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-6"
            >
              {historyLoading ? (
                <div className="flex items-center justify-center py-16"><Loader2 className="w-8 h-8 text-[#178BB5] animate-spin" /></div>
              ) : (
                <GastroPanel sessions={sessions} />
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="historico">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden"
            >
              {historyLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 text-[#178BB5] animate-spin" />
                </div>
              ) : (
                <>
                  <div className="px-6 py-3 bg-[#178BB5]/10 text-[#178BB5] text-sm font-medium border-b border-[#178BB5]/20 flex items-center justify-between gap-3">
                    <span className="whitespace-nowrap">
                      {lang === "es"
                        ? `${sessions.length} registros totales · Página ${historyPage + 1} de ${totalPages}`
                        : `${sessions.length} total records · Page ${historyPage + 1} of ${totalPages}`}
                    </span>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <button
                        onClick={exportCSV}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#178BB5]/20 hover:bg-[#178BB5]/35 text-[#178BB5] text-xs font-semibold transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t("history_export_csv")}
                      </button>
                      {totalPages > 1 && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setHistoryPage((p) => Math.max(0, p - 1))}
                            disabled={historyPage === 0}
                            className="p-1 rounded hover:bg-[#178BB5]/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            aria-label="Previous page"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-xs font-mono">{historyPage + 1}/{totalPages}</span>
                          <button
                            onClick={() => setHistoryPage((p) => Math.min(totalPages - 1, p + 1))}
                            disabled={historyPage >= totalPages - 1}
                            className="p-1 rounded hover:bg-[#178BB5]/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            aria-label="Next page"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                      <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                        <tr>
                          <th className="px-4 py-4">{t("history_week")}</th>
                          <th className="px-4 py-4">{t("history_stage")}</th>
                          <th className="px-4 py-4">{t("history_bpm")}</th>
                          {hasSpo2 && <th className="px-4 py-4">{t("history_spo2")}</th>}
                          {hasIkd && <th className="px-4 py-4">{t("history_ikd")}</th>}
                          {hasFvc && <th className="px-4 py-4">{t("history_fvc")}</th>}
                          {hasDwell && <th className="px-4 py-4">{t("history_dwell")}</th>}
                          {hasBlink && <th className="px-4 py-4">{t("history_blink_rate")}</th>}
                          {hasSwallow && <th className="px-4 py-4">{t("history_swallow")}</th>}
                          {hasBackspace && <th className="px-4 py-4">{t("history_backspace_pct")}</th>}
                          {hasNeuro && <th className="px-4 py-4">{t("metric_neuro")}</th>}
                          {hasPhq9 && <th className="px-4 py-4">PHQ-9</th>}
                          {hasInterfaceSuggestion && <th className="px-4 py-4 text-amber-500">{t("history_interface_flag")}</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {displayHistory.map((h, i) => (
                          <tr key={i} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <td className="px-4 py-3 font-mono text-gray-900 dark:text-white font-bold text-xs">{h.semana ?? "—"}</td>
                            <td className="px-4 py-3 text-xs text-gray-500">{h.etapa ?? "—"}</td>
                            <td className="px-4 py-3">{h.bpmPromedio?.toFixed(1) ?? "—"}</td>
                            {hasSpo2 && <td className="px-4 py-3">{h.spo2Nocturna?.toFixed(1) ?? <span className="text-amber-500">—</span>}</td>}
                            {hasIkd && <td className="px-4 py-3">{h.ikdMs?.toFixed(0) ?? "—"}</td>}
                            {hasFvc && <td className="px-4 py-3">{h.fvcPercent != null ? h.fvcPercent.toFixed(1) : <span className="text-amber-500 text-xs">NaN</span>}</td>}
                            {hasDwell && <td className="px-4 py-3">{h.dwellTimeMs?.toFixed(0) ?? "—"}</td>}
                            {hasBlink && <td className="px-4 py-3">{h.blinkRatePm?.toFixed(1) ?? "—"}</td>}
                            {hasSwallow && <td className="px-4 py-3">{h.swallowEfficiency?.toFixed(1) ?? "—"}</td>}
                            {hasBackspace && <td className="px-4 py-3">{h.backspaceRate != null ? `${(h.backspaceRate * 100).toFixed(1)}` : "—"}</td>}
                            {hasNeuro && <td className="px-4 py-3">{h.neurocognitivaScore?.toFixed(1) ?? "—"}</td>}
                            {hasPhq9 && <td className="px-4 py-3">{h.phq9Proxy?.toFixed(0) ?? "—"}</td>}
                            {hasInterfaceSuggestion && (
                              <td className="px-4 py-3">
                                {h.semana != null && suggestedWeeks.has(h.semana) ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded px-1.5 py-0.5 whitespace-nowrap">
                                    {t("interface_flag_value")}
                                  </span>
                                ) : "—"}
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {totalPages > 1 && (
                    <div className="px-6 py-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-center gap-4 text-sm text-[#178BB5]">
                      <button
                        onClick={() => setHistoryPage((p) => Math.max(0, p - 1))}
                        disabled={historyPage === 0}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-[#178BB5]/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-medium"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        {lang === "es" ? "Anterior" : "Previous"}
                      </button>
                      <span className="text-gray-400 text-xs font-mono">
                        {lang === "es"
                          ? `Sesiones ${historyPage * PAGE_SIZE + 1}–${Math.min((historyPage + 1) * PAGE_SIZE, sortedHistory.length)} de ${sortedHistory.length}`
                          : `Sessions ${historyPage * PAGE_SIZE + 1}–${Math.min((historyPage + 1) * PAGE_SIZE, sortedHistory.length)} of ${sortedHistory.length}`}
                      </span>
                      <button
                        onClick={() => setHistoryPage((p) => Math.min(totalPages - 1, p + 1))}
                        disabled={historyPage >= totalPages - 1}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-[#178BB5]/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-medium"
                      >
                        {lang === "es" ? "Siguiente" : "Next"}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
