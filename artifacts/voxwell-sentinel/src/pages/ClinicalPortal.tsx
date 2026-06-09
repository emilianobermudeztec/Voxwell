import { PATIENTS, PATIENT_ID_TO_KEY } from "@/data/patients";
import { PatientCard } from "@/components/PatientCard";
import { Activity, Bell, Settings, ArrowLeft, RefreshCw, WifiOff } from "lucide-react";
import { Link } from "wouter";
import { useApp } from "@/contexts/AppContext";
import { useT } from "@/lib/i18n";
import { AppControls } from "@/components/AppControls";
import { usePatients, usePatientTriage } from "@/hooks/useLiveData";

const AVATAR_COLORS: Record<string, string> = {
  layla: "rose",
  mariana: "amber",
  marco: "violet",
  marcus: "emerald",
  mirjana: "cyan",
};

function timeAgo(isoString: string, lang: string): string {
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return lang === "es" ? "ahora mismo" : "just now";
    if (diffMin < 60) return lang === "es" ? `hace ${diffMin} min` : `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return lang === "es" ? `hace ${diffHr}h` : `${diffHr}h ago`;
    const diffDays = Math.floor(diffHr / 24);
    return lang === "es" ? `hace ${diffDays}d` : `${diffDays}d ago`;
  } catch {
    return "—";
  }
}

export default function ClinicalPortal() {
  const { lang } = useApp();
  const t = useT(lang);
  const { data: apiPatients, isFetching, isError } = usePatients();
  const { data: triageData } = usePatientTriage();

  const STALE_WARNING_MS = 5 * 60 * 1000;
  const serverSyncedAt = apiPatients?.[0]?.syncedAt ?? null;
  const syncAgeMs = serverSyncedAt ? Date.now() - new Date(serverSyncedAt).getTime() : null;
  const syncLabel = serverSyncedAt ? timeAgo(serverSyncedAt, lang) : null;
  const isStaleWarning = !isFetching && !isError && syncAgeMs !== null && syncAgeMs > STALE_WARNING_MS;

  const triageMap: Record<string, { scoreAlertaIA?: number; nivelUrgencia?: number; razonTriajeInmediato?: string }> = {};
  if (triageData) {
    for (const t of triageData) {
      triageMap[t.idPaciente] = {
        scoreAlertaIA: t.scoreAlertaIA ?? undefined,
        nivelUrgencia: t.nivelUrgencia ?? undefined,
        razonTriajeInmediato: t.razonTriajeInmediato ?? undefined,
      };
    }
  }

  const syncBanner = (() => {
    if (isError)
      return {
        dot: "bg-red-500",
        text: lang === "es" ? "Sin conexión con Google Sheets" : "No connection to Google Sheets",
        bar: "bg-red-500/10 border-b border-red-500/20 text-red-400",
        icon: <WifiOff className="w-4 h-4" />,
      };
    if (isFetching)
      return {
        dot: "bg-amber-400 animate-pulse",
        text: lang === "es" ? "Sincronizando datos..." : "Syncing data...",
        bar: "bg-amber-500/10 border-b border-amber-500/20 text-amber-400",
        icon: <RefreshCw className="w-4 h-4 animate-spin" />,
      };
    if (isStaleWarning)
      return {
        dot: "bg-amber-400",
        text: lang === "es"
          ? `Datos pueden estar desactualizados · Última sincronización ${syncLabel}`
          : `Data may be stale · Last synced ${syncLabel}`,
        bar: "bg-amber-500/10 border-b border-amber-500/20 text-amber-500",
        icon: null as React.ReactNode,
      };
    return {
      dot: "bg-emerald-500 animate-pulse",
      text: syncLabel
        ? lang === "es"
          ? `Datos sincronizados · Actualizado ${syncLabel}`
          : `Data synced · Updated ${syncLabel}`
        : t("sync_status"),
      bar: "bg-[#178BB5]/10 border-b border-[#178BB5]/20 text-[#178BB5]",
      icon: null as React.ReactNode,
    };
  })();

  const patientList = (() => {
    if (!apiPatients || apiPatients.length === 0) {
      return Object.entries(PATIENTS).map(([key, p]) => ({
        key,
        id: p.id,
        name: p.name,
        tipo: p.tipo,
        metodo: p.metodo,
        status: "—",
        avatarColor: AVATAR_COLORS[key] ?? "gray",
      }));
    }
    return apiPatients.map((ap) => {
      const key = PATIENT_ID_TO_KEY[ap.idPaciente] ?? ap.idPaciente.toLowerCase();
      return {
        key,
        id: ap.idPaciente,
        name: ap.nombre,
        tipo: ap.tipoEla,
        metodo: ap.metodoEntrada,
        status: ap.estatusActual,
        avatarColor: AVATAR_COLORS[key] ?? "gray",
      };
    });
  })();

  const urgentCount = patientList.filter((p) => {
    const triage = triageMap[p.id];
    return (triage?.nivelUrgencia ?? 0) >= 3 || (triage?.scoreAlertaIA ?? 0) > 75;
  }).length;

  return (
    <div className="min-h-[100dvh] w-full bg-gray-50 dark:bg-[#0F1623] transition-colors duration-300 pb-12">
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#151E2E] sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="w-px h-6 bg-gray-200 dark:bg-gray-800" />
            <div className="flex items-center gap-3">
              <img src="/voxwell-logo.png" alt="VoxWell Sentinel" className="h-8 w-auto object-contain" />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t("clinical_title")}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <AppControls />
            <button className="relative p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Bell className="w-5 h-5" />
              {urgentCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {urgentCount}
                </span>
              )}
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className={`${syncBanner.bar} px-6 py-2 flex items-center justify-center gap-2 text-sm font-medium`}>
        {syncBanner.icon ?? <div className={`w-2 h-2 rounded-full ${syncBanner.dot}`} />}
        {syncBanner.text}
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t("active_patients")}</h2>
              {urgentCount > 0 && (
                <span className="inline-flex items-center gap-1 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-pulse" />
                  {urgentCount} {lang === "es" ? "en triage urgente" : "urgent triage"}
                </span>
              )}
            </div>
            <p className="text-gray-500 dark:text-gray-400">{t("active_patients_desc")}</p>
          </div>
          <Link
            href="/clinical/psychology"
            className="inline-flex items-center gap-2 bg-[#178BB5] hover:bg-[#126f91] text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-[#178BB5]/20"
            data-testid="link-psychology"
          >
            {t("psychology_module")}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {patientList.map((p) => {
            const triage = triageMap[p.id] ?? {};
            return (
              <PatientCard
                key={p.id}
                patientKey={p.key}
                id={p.id}
                name={p.name}
                tipo={p.tipo}
                metodo={p.metodo}
                status={p.status}
                avatarColor={p.avatarColor}
                scoreAlertaIA={triage.scoreAlertaIA}
                nivelUrgencia={triage.nivelUrgencia}
                razonTriajeInmediato={triage.razonTriajeInmediato}
              />
            );
          })}
        </div>
      </main>
    </div>
  );
}
