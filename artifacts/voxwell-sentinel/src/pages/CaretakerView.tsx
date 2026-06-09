import { useParams, Link } from "wouter";
import { PATIENTS, PATIENT_KEY_TO_ID } from "@/data/patients";
import { ArrowLeft, Phone, Keyboard, Heart, Wind, Eye, Droplets, Utensils, Sun, RefreshCw, Smile, Loader2 } from "lucide-react";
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

// ── Component ──────────────────────────────────────────────────────────────

export default function CaretakerView() {
  const { patientId } = useParams();
  const { lang } = useApp();
  const t = useT(lang);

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
