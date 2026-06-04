import { useParams, Link } from "wouter";
import { PATIENTS } from "@/data/patients";
import { ArrowLeft, Phone, Keyboard, Heart, Wind, Eye, Droplets, Utensils, Sun, RefreshCw, Smile } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useT } from "@/lib/i18n";
import { AppControls } from "@/components/AppControls";

export default function CaretakerView() {
  const { patientId } = useParams();
  const { lang } = useApp();
  const t = useT(lang);

  const patientKey = patientId as keyof typeof PATIENTS;
  const patient = PATIENTS[patientKey];

  if (!patient) {
    return <div className="p-8 text-xl">{t("profile_not_found")}</div>;
  }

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
    patient.caretakerStatus === "Estable" ? t("status_estable") :
    patient.caretakerStatus === "Alerta" ? t("status_alerta") :
    patient.caretakerStatus === "Crítico" ? t("status_critico") : patient.caretakerStatus;

  const bannerPrefix =
    patient.caretakerBanner === "red" ? "🚨" :
    patient.caretakerBanner === "yellow" ? "⚠️" : "✅";

  return (
    <div className="min-h-[100dvh] w-full bg-white dark:bg-[#1a1208] flex flex-col transition-colors duration-300">
      {/* Top Banner */}
      <div className={`w-full py-8 px-6 text-center ${getBannerStyles(patient.caretakerBanner)}`}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/caretaker" className="p-4 bg-white/50 dark:bg-black/20 hover:bg-white dark:hover:bg-black/40 rounded-2xl transition-colors">
            <ArrowLeft className="w-8 h-8" />
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            {bannerPrefix} {lang === "es" ? `Estado de ${patient.name}` : `${patient.name}'s Status`}: {statusLabel.toUpperCase()}
          </h1>
          <AppControls dark={false} />
        </div>
      </div>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12 flex flex-col gap-12">
        {/* Recommendation */}
        <div className="bg-white dark:bg-[#1f1710] rounded-3xl border-4 border-gray-100 dark:border-orange-900/30 shadow-2xl p-10 md:p-16">
          <h2 className="text-2xl text-gray-500 dark:text-gray-400 font-bold mb-6 uppercase tracking-wider">
            {t("caretaker_recommendation_title")}
          </h2>
          <p className="text-3xl md:text-4xl font-semibold leading-relaxed text-gray-800 dark:text-white">
            {patient.recommendation}
          </p>
        </div>

        {/* Signals */}
        <div>
          <h2 className="text-2xl text-gray-500 dark:text-gray-400 font-bold mb-8 uppercase tracking-wider px-4">
            {t("caretaker_signals_title")}
          </h2>
          <div className="flex flex-col gap-6">
            {patient.signals.map((signal, idx) => (
              <div key={idx} className="flex items-center gap-8 bg-gray-50 dark:bg-[#1f1710] rounded-2xl p-8 border border-gray-100 dark:border-orange-900/20" data-testid={`signal-item-${idx}`}>
                <div className="bg-white dark:bg-[#2a1e12] p-4 rounded-xl shadow-sm">
                  {renderIcon(signal.icon)}
                </div>
                <p className="text-2xl md:text-3xl text-gray-700 dark:text-gray-200 font-medium">{signal.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency button */}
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
