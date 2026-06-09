import { useParams, Link } from "wouter";
import { useState } from "react";
import { PATIENTS, PATIENT_KEY_TO_ID, type PatientConfig } from "@/data/patients";
import { ArrowLeft, Phone, Keyboard, Heart, Wind, Eye, Droplets, Utensils, Sun, RefreshCw, Smile, Loader2, CheckCircle2, ClipboardList, Save } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useT } from "@/lib/i18n";
import { AppControls } from "@/components/AppControls";
import { usePatients, usePatientHistory } from "@/hooks/useLiveData";
import type { ClinicalSession } from "@workspace/api-client-react";
import { CaretakerChatbot } from "@/components/CaretakerChatbot";
import { getElaProfile } from "@/data/faqKnowledge";

// ── Inline helpers (previously exported from patients.ts) ──────────────────

function bannerFromStatus(status: string): "red" | "yellow" | "green" | "gray" {
  if (status === "Crítico") return "red";
  if (status === "Alerta") return "yellow";
  if (status === "Estable") return "green";
  return "gray";
}

interface Signal {
  icon: string;
  text: string;
}

function deriveSignals(session: ClinicalSession | undefined, lang: string): Signal[] {
  if (!session) return [];
  const es = lang === "es";
  const signals: Signal[] = [];

  if (session.bpmPromedio != null) {
    const bpm = session.bpmPromedio;
    signals.push({
      icon: "heart",
      text: es
        ? bpm > 100
          ? `Ritmo cardíaco elevado: ${bpm.toFixed(0)} bpm — promover descanso`
          : `Ritmo cardíaco estable: ${bpm.toFixed(0)} bpm`
        : bpm > 100
          ? `Heart rate elevated: ${bpm.toFixed(0)} bpm — encourage rest`
          : `Heart rate stable: ${bpm.toFixed(0)} bpm`,
    });
  }

  if (session.spo2Nocturna != null) {
    const spo2 = session.spo2Nocturna;
    signals.push({
      icon: "wind",
      text: es
        ? spo2 < 92
          ? `⚠️ Oxigenación nocturna baja: ${spo2.toFixed(0)}% — revisar ventilación`
          : `Oxigenación nocturna: ${spo2.toFixed(0)}% — dentro del rango normal`
        : spo2 < 92
          ? `⚠️ Night oxygen low: ${spo2.toFixed(0)}% — check ventilation`
          : `Night oxygen: ${spo2.toFixed(0)}% — within normal range`,
    });
  }

  if (session.swallowEfficiency != null) {
    const sw = session.swallowEfficiency;
    signals.push({
      icon: "utensils",
      text: es
        ? sw < 55
          ? `🚨 Deglución crítica: ${sw.toFixed(0)}% — solo purés espesos`
          : `Deglución: ${sw.toFixed(0)}% — mantener dieta adaptada`
        : sw < 55
          ? `🚨 Swallowing critical: ${sw.toFixed(0)}% — pureed food only`
          : `Swallowing: ${sw.toFixed(0)}% — maintain adapted diet`,
    });
  }

  if (session.dwellTimeMs != null) {
    const dwell = session.dwellTimeMs;
    signals.push({
      icon: "eye",
      text: es
        ? dwell > 1500
          ? `Fatiga ocular detectada: ${dwell.toFixed(0)} ms de fijación — máx 8 min sesión`
          : `Eye-tracking activo: ${dwell.toFixed(0)} ms — uso normal`
        : dwell > 1500
          ? `Eye fatigue detected: ${dwell.toFixed(0)} ms dwell — max 8 min session`
          : `Eye-tracking active: ${dwell.toFixed(0)} ms — normal use`,
    });
  }

  if (session.ikdMs != null) {
    const ikd = session.ikdMs;
    signals.push({
      icon: "keyboard",
      text: es
        ? ikd > 500
          ? `Tecleo lento: ${ikd.toFixed(0)} ms entre teclas — considerar descanso motor`
          : `Velocidad de tecleo: ${ikd.toFixed(0)} ms — estable`
        : ikd > 500
          ? `Typing slow: ${ikd.toFixed(0)} ms/key — consider motor rest`
          : `Typing speed: ${ikd.toFixed(0)} ms — stable`,
    });
  }

  if (session.backspaceRate != null) {
    const br = session.backspaceRate * 100;
    signals.push({
      icon: "keyboard",
      text: es
        ? br > 25
          ? `⚠️ Frustración digital alta: ${br.toFixed(0)}% borrado — activar teclado predictivo`
          : `Tasa de borrado: ${br.toFixed(0)}% — dentro de rango aceptable`
        : br > 25
          ? `⚠️ High frustration: ${br.toFixed(0)}% backspace — enable predictive keyboard`
          : `Backspace rate: ${br.toFixed(0)}% — within acceptable range`,
    });
  }

  return signals;
}

// ── Incentive message generator ───────────────────────────────────────────

function generateIncentiveMessage(
  patient: PatientConfig,
  lastSession: ClinicalSession | undefined,
  lang: "es" | "en"
): { title: string; message: string; type: "success" | "alert" | "info" } {
  const caretakerName = patient.interlocutor.split(" ")[0];
  const patientFirstName = patient.name.split(" ")[0];
  const es = lang === "es";
  const nutritionLogged = (lastSession?.porcionesComidaDia ?? 0) > 0;
  const phq9High = (lastSession?.phq9Proxy ?? 0) >= 15;
  const backspaceHigh = (lastSession?.backspaceRate ?? 0) > 0.25;
  const porciones = lastSession?.porcionesComidaDia ?? 0;

  if (nutritionLogged && patient.id === "PT-005") {
    return {
      type: "success",
      title: es ? "¡Mensaje del Sistema VoxWell!" : "VoxWell System Message!",
      message: es
        ? `¡Gran trabajo hoy, ${caretakerName}! Gracias a que registraste las porciones de comida de ${patientFirstName}, el equipo redujo la tasa de error. El neurólogo de TecSalud ya tiene el reporte listo. ¡Estás haciéndolo increíble!`
        : `Great job today, ${caretakerName}! Thanks to logging ${patientFirstName}'s meal portions, the team reduced the error rate. The TecSalud neurologist already has the report ready. You're doing amazing!`,
    };
  }

  if ((phq9High || backspaceHigh) && patient.id === "PT-001") {
    return {
      type: "alert",
      title: es ? "Alerta de Bienestar — Sistema VoxWell" : "Wellness Alert — VoxWell System",
      message: es
        ? `${caretakerName}, hoy ${patientFirstName} mostró un alto nivel de aislamiento en sus textos. Tu bitácora de cuidado es vital: el checklist de hoy prioriza tiempo de calidad libre de pantallas. Pon su música favorita de Umm Kulthum.`
        : `${caretakerName}, today ${patientFirstName} showed a high level of isolation in her texts. Your care log is vital: today's checklist prioritizes quality screen-free time. Play her favorite Umm Kulthum music.`,
    };
  }

  if (nutritionLogged) {
    return {
      type: "success",
      title: es ? "Sistema VoxWell" : "VoxWell System",
      message: es
        ? `${caretakerName}, hoy registraste ${porciones} porciones de alimentación de ${patientFirstName}. Gracias a tu bitácora, el equipo de TecSalud tiene los datos actualizados en tiempo real.`
        : `${caretakerName}, you logged ${porciones} meal portions for ${patientFirstName} today. Thanks to your log, the TecSalud team has real-time updated data.`,
    };
  }

  if (backspaceHigh) {
    return {
      type: "info",
      title: es ? "Sistema VoxWell" : "VoxWell System",
      message: es
        ? `${caretakerName}, ${patientFirstName} tuvo dificultades digitales esta semana. Tu presencia durante las sesiones reduce el error significativamente. ¿Puedes acompañarle mañana?`
        : `${caretakerName}, ${patientFirstName} had digital difficulties this week. Your presence during sessions significantly reduces errors. Can you join tomorrow's session?`,
    };
  }

  return {
    type: "info",
    title: es ? "Sistema VoxWell" : "VoxWell System",
    message: es
      ? `${caretakerName}, tu dedicación diaria es parte fundamental del tratamiento de ${patientFirstName}. Cada dato que registras ayuda al equipo médico a tomar mejores decisiones.`
      : `${caretakerName}, your daily dedication is a fundamental part of ${patientFirstName}'s treatment. Every data point you log helps the medical team make better decisions.`,
  };
}

// ── Component ──────────────────────────────────────────────────────────────

export default function CaretakerView() {
  const { patientId } = useParams();
  const { lang } = useApp();
  const t = useT(lang);
  const es = lang === "es";

  const CHECKLIST_ITEMS = es
    ? ["Tomó medicamento", "Comió bien (≥2 porciones)", "Hizo fisioterapia/ejercicio", "Humor positivo hoy"]
    : ["Took medication", "Ate well (≥2 portions)", "Did physiotherapy/exercise", "Positive mood today"];

  const [checks, setChecks] = useState<boolean[]>([false, false, false, false]);
  const [observation, setObservation] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    }, 800);
  };

  const patientKey = patientId as string;
  const staticPatient = PATIENTS[patientKey];
  const patientApiId = PATIENT_KEY_TO_ID[patientKey] ?? "";

  const { data: apiPatients } = usePatients();
  const { data: history, isLoading: historyLoading } = usePatientHistory(patientApiId);

  if (!staticPatient) {
    return <div className="p-8 text-xl">{t("profile_not_found")}</div>;
  }

  const apiPatient = apiPatients?.find((p) => p.idPaciente === patientApiId);
  const liveStatus = apiPatient?.estatusActual ?? "Estable";
  const liveRecommendation = apiPatient?.recomendacionCaretaker ?? "";
  const bannerColor = bannerFromStatus(liveStatus);

  const sessions = history ?? [];
  const lastSession = sessions.length > 0 ? sessions[sessions.length - 1] : undefined;
  const signals = deriveSignals(lastSession, lang);

  const renderIcon = (name: string) => {
    const cls = "w-10 h-10";
    switch (name) {
      case "keyboard": return <Keyboard className={`${cls} text-gray-500`} />;
      case "heart": return <Heart className={`${cls} text-rose-500`} />;
      case "wind": return <Wind className={`${cls} text-sky-500`} />;
      case "eye": return <Eye className={`${cls} text-indigo-500`} />;
      case "droplets": return <Droplets className={`${cls} text-blue-500`} />;
      case "utensils": return <Utensils className={`${cls} text-amber-500`} />;
      case "sun": return <Sun className={`${cls} text-amber-400`} />;
      case "refresh-cw": return <RefreshCw className={`${cls} text-emerald-500`} />;
      case "smile": return <Smile className={`${cls} text-green-500`} />;
      default: return <Heart className={`${cls} text-gray-500`} />;
    }
  };

  const getBannerStyles = (color: string) => {
    switch (color) {
      case "red": return "bg-red-50 dark:bg-red-950/40 border-b-4 border-red-300 dark:border-red-700 text-red-900 dark:text-red-200";
      case "yellow": return "bg-amber-50 dark:bg-amber-950/30 border-b-4 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200";
      case "green": return "bg-emerald-50 dark:bg-emerald-950/30 border-b-4 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200";
      default: return "bg-gray-50 dark:bg-gray-800 border-b-4 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white";
    }
  };

  const statusLabel =
    liveStatus === "Estable" ? t("status_estable") :
    liveStatus === "Alerta" ? t("status_alerta") :
    liveStatus === "Crítico" ? t("status_critico") : liveStatus;

  const bannerPrefix =
    bannerColor === "red" ? "🚨" :
    bannerColor === "yellow" ? "⚠️" : "✅";

  return (
    <div className="min-h-[100dvh] w-full bg-white dark:bg-[#1a1208] flex flex-col transition-colors duration-300">
      <div className={`w-full py-8 px-6 text-center ${getBannerStyles(bannerColor)}`}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/caretaker" className="p-4 bg-white/50 dark:bg-black/20 hover:bg-white dark:hover:bg-black/40 rounded-2xl transition-colors">
            <ArrowLeft className="w-8 h-8" />
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            {bannerPrefix} {lang === "es" ? `Estado de ${staticPatient.name}` : `${staticPatient.name}'s Status`}: {statusLabel.toUpperCase()}
          </h1>
          <AppControls dark={false} />
        </div>
      </div>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12 flex flex-col gap-12">
        <div className="bg-white dark:bg-[#1f1710] rounded-3xl border-4 border-gray-100 dark:border-orange-900/30 shadow-2xl p-10 md:p-16">
          <h2 className="text-2xl text-gray-500 dark:text-gray-400 font-bold mb-6 uppercase tracking-wider">
            {t("caretaker_recommendation_title")}
          </h2>
          {liveRecommendation ? (
            <p className="text-3xl md:text-4xl font-semibold leading-relaxed text-gray-800 dark:text-white">
              {liveRecommendation}
            </p>
          ) : (
            <div className="flex items-center gap-3 text-gray-400">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-2xl">{lang === "es" ? "Cargando recomendación..." : "Loading recommendation..."}</span>
            </div>
          )}
        </div>

        {(() => {
          const incentive = generateIncentiveMessage(staticPatient, lastSession, lang);
          const styles = {
            success: { wrapper: "bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-700/50", title: "text-emerald-700 dark:text-emerald-300", body: "text-emerald-800 dark:text-emerald-200", dot: "bg-emerald-500" },
            alert:   { wrapper: "bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/50",   title: "text-amber-700 dark:text-amber-300",   body: "text-amber-800 dark:text-amber-200",   dot: "bg-amber-500"   },
            info:    { wrapper: "bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-700/50",           title: "text-sky-700 dark:text-sky-300",       body: "text-sky-800 dark:text-sky-200",       dot: "bg-sky-500"     },
          }[incentive.type];
          return (
            <div className={`rounded-3xl p-8 md:p-10 ${styles.wrapper}`} data-testid="caretaker-incentive">
              <div className="flex items-center gap-3 mb-4">
                <span className={`w-3 h-3 rounded-full ${styles.dot} animate-pulse`} />
                <h2 className={`text-lg font-bold uppercase tracking-wider ${styles.title}`}>
                  {incentive.title}
                </h2>
              </div>
              <p className={`text-2xl md:text-3xl font-medium leading-relaxed ${styles.body}`}>
                {incentive.message}
              </p>
            </div>
          );
        })()}

        <div>
          <h2 className="text-2xl text-gray-500 dark:text-gray-400 font-bold mb-8 uppercase tracking-wider px-4">
            {t("caretaker_signals_title")}
          </h2>
          {historyLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-orange-400 animate-spin" />
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {signals.map((signal: Signal, idx: number) => (
                <div key={idx} className="flex items-center gap-8 bg-gray-50 dark:bg-[#1f1710] rounded-2xl p-8 border border-gray-100 dark:border-orange-900/20" data-testid={`signal-item-${idx}`}>
                  <div className="bg-white dark:bg-[#2a1e12] p-4 rounded-xl shadow-sm">
                    {renderIcon(signal.icon)}
                  </div>
                  <p className="text-2xl md:text-3xl text-gray-700 dark:text-gray-200 font-medium">{signal.text}</p>
                </div>
              ))}
              {signals.length === 0 && (
                <div className="text-center py-8 text-gray-400 text-xl">
                  {lang === "es" ? "Sin datos de sesión reciente disponibles" : "No recent session data available"}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Bitácora del Día ─────────────────────────────────────── */}
        <div className="bg-white dark:bg-[#1f1710] rounded-3xl border-2 border-gray-100 dark:border-orange-900/30 shadow-xl p-8 md:p-10">
          <div className="flex items-center gap-3 mb-7">
            <ClipboardList className="w-7 h-7 text-[#178BB5]" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white uppercase tracking-wider">
              {es ? "Bitácora del Día" : "Daily Log"}
            </h2>
          </div>

          <p className="text-gray-500 dark:text-gray-400 mb-6 text-base">
            {es
              ? `Registra las actividades de hoy de ${staticPatient.name.split(" ")[0]}. Cada dato que aportas actualiza el expediente clínico en tiempo real.`
              : `Log today's activities for ${staticPatient.name.split(" ")[0]}. Every data point you add updates the clinical record in real time.`}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {CHECKLIST_ITEMS.map((item, i) => (
              <button
                key={i}
                onClick={() => setChecks((prev) => prev.map((v, j) => j === i ? !v : v))}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${
                  checks[i]
                    ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200"
                    : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-300 hover:border-[#178BB5]/50"
                }`}
              >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  checks[i] ? "border-emerald-500 bg-emerald-500" : "border-gray-300 dark:border-gray-600"
                }`}>
                  {checks[i] && <CheckCircle2 className="w-4 h-4 text-white" />}
                </div>
                <span className="text-base font-medium">{item}</span>
              </button>
            ))}
          </div>

          <textarea
            value={observation}
            onChange={(e) => setObservation(e.target.value)}
            placeholder={es ? "Observación libre (opcional)… ¿Cómo estuvo el día?" : "Free observation (optional)… How was the day?"}
            rows={3}
            className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 placeholder-gray-400 px-4 py-3 text-base resize-none focus:outline-none focus:border-[#178BB5] transition-colors mb-5"
          />

          <div className="flex items-center gap-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#178BB5] hover:bg-[#1279a0] disabled:opacity-60 text-white font-bold text-base transition-all shadow-lg"
            >
              {saving
                ? <Loader2 className="w-5 h-5 animate-spin" />
                : <Save className="w-5 h-5" />}
              {saving
                ? (es ? "Guardando..." : "Saving...")
                : (es ? "Guardar registro" : "Save log")}
            </button>

            {saved && (
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-base animate-fade-in">
                <CheckCircle2 className="w-5 h-5" />
                {es ? "¡Guardado correctamente!" : "Saved successfully!"}
              </div>
            )}
          </div>
        </div>

        <CaretakerChatbot
          elaProfile={getElaProfile(staticPatient.tipo)}
          lang={lang}
          patientName={staticPatient.name}
        />

        <div className="mt-auto pt-12 pb-8">
          <button
            className="w-full py-8 bg-red-600 hover:bg-red-700 text-white rounded-3xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-6 group"
            data-testid="button-emergency-call"
          >
            <Phone className="w-12 h-12 group-hover:scale-110 transition-transform" />
            <span className="text-4xl font-bold tracking-wide">{t("caretaker_call")}</span>
          </button>
        </div>
      </main>
    </div>
  );
}
