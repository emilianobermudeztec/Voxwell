import { Link } from "wouter";
import { PATIENTS, PATIENT_ID_TO_KEY } from "@/data/patients";
import { HeartHandshake, ArrowLeft } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useT } from "@/lib/i18n";
import { AppControls } from "@/components/AppControls";
import { usePatients } from "@/hooks/useLiveData";

export default function CaretakerSelect() {
  const { lang } = useApp();
  const t = useT(lang);
  const { data: apiPatients } = usePatients();

  const patientList = (() => {
    if (!apiPatients || apiPatients.length === 0) {
      return Object.entries(PATIENTS).map(([key, p]) => ({
        key,
        name: p.name,
        status: "—",
      }));
    }
    return apiPatients.map((ap) => {
      const key = PATIENT_ID_TO_KEY[ap.idPaciente] ?? ap.idPaciente.toLowerCase();
      const staticP = PATIENTS[key];
      return {
        key,
        name: staticP?.name ?? ap.nombre,
        status: ap.estatusActual,
      };
    });
  })();

  return (
    <div className="min-h-[100dvh] w-full bg-orange-50/50 dark:bg-[#1a1208]">
      <header className="bg-white dark:bg-[#1f1710] border-b border-orange-100 dark:border-orange-900/30 py-5 px-8 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700">
            <ArrowLeft className="w-8 h-8" />
          </Link>
          <div className="flex items-center gap-3">
            <HeartHandshake className="w-10 h-10 text-orange-500" />
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{t("caretaker_title")}</h1>
          </div>
        </div>
        <AppControls dark={false} />
      </header>

      <main className="max-w-5xl mx-auto px-8 py-16">
        <h2 className="text-4xl font-bold text-center text-gray-800 dark:text-white mb-4">{t("caretaker_question")}</h2>
        <p className="text-xl text-center text-gray-500 dark:text-gray-400 mb-16">{t("caretaker_question_desc")}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {patientList.map(({ key, name, status }) => {
            const statusLabel =
              status === "Estable" ? t("status_estable") :
              status === "Alerta" ? t("status_alerta") :
              status === "Crítico" ? t("status_critico") : status;

            const statusColor =
              status === "Crítico" ? "text-red-600" :
              status === "Alerta" ? "text-amber-600" :
              status === "Estable" ? "text-emerald-600" :
              "text-gray-400";

            return (
              <Link key={key} href={`/caretaker/${key}`} className="block focus:outline-none" data-testid={`card-caretaker-${key}`}>
                <div className="bg-white dark:bg-[#1f1710] rounded-3xl p-10 border-2 border-orange-100 dark:border-orange-900/30 hover:border-orange-300 dark:hover:border-orange-600/50 hover:shadow-2xl transition-all text-center cursor-pointer group">
                  <div className="w-32 h-32 mx-auto rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-4xl font-bold text-orange-600 mb-6 group-hover:scale-110 transition-transform">
                    {name.substring(0, 2).toUpperCase()}
                  </div>
                  <h3 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">{name}</h3>
                  <p className={`text-2xl font-semibold ${statusColor} mb-2`}>{statusLabel}</p>
                  <p className="text-xl text-gray-400">{t("caretaker_tap")}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
