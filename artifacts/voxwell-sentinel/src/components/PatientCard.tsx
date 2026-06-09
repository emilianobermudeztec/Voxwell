import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "./StatusBadge";
import { ChevronRight, AlertTriangle, Activity } from "lucide-react";
import { Link } from "wouter";
import { useApp } from "@/contexts/AppContext";
import { useT } from "@/lib/i18n";

interface PatientCardProps {
  patientKey: string;
  id: string;
  name: string;
  tipo: string;
  metodo: string;
  status: string;
  avatarColor: string;
  scoreAlertaIA?: number;
  nivelUrgencia?: number;
  razonTriajeInmediato?: string;
}

export function PatientCard({
  patientKey,
  id,
  name,
  tipo,
  metodo,
  status,
  avatarColor,
  scoreAlertaIA,
  nivelUrgencia,
  razonTriajeInmediato,
}: PatientCardProps) {
  const { lang } = useApp();
  const t = useT(lang);

  const colorMap: Record<string, string> = {
    blue: "bg-blue-600",
    teal: "bg-[#178BB5]",
    purple: "bg-purple-600",
    gray: "bg-gray-600",
    rose: "bg-rose-600",
    amber: "bg-amber-600",
    violet: "bg-violet-600",
    emerald: "bg-emerald-600",
    cyan: "bg-cyan-600",
    orange: "bg-orange-600",
  };

  const bgClass = colorMap[avatarColor] || "bg-gray-600";
  const initials = name.substring(0, 2).toUpperCase();

  const localizedStatus =
    status === "Estable" ? t("status_estable") :
    status === "Alerta" ? t("status_alerta") :
    status === "Crítico" ? t("status_critico") : status;

  const isUrgent = (nivelUrgencia ?? 0) >= 3 || (scoreAlertaIA ?? 0) > 75;
  const isElevated = !isUrgent && ((nivelUrgencia ?? 0) >= 2 || (scoreAlertaIA ?? 0) > 50);

  const scoreColor = isUrgent
    ? "text-red-400 bg-red-500/10 border-red-500/30"
    : isElevated
    ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
    : "text-gray-400 bg-gray-500/10 border-gray-500/30";

  return (
    <Link href={`/clinical/${patientKey}`} className="block focus:outline-none" data-testid={`card-patient-${patientKey}`}>
      <Card className="bg-white dark:bg-[#151E2E] border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 transition-all cursor-pointer group shadow-sm overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <Avatar className="h-16 w-16 border-2 border-gray-200 dark:border-gray-800 shrink-0">
              <AvatarFallback className={`${bgClass} text-white text-xl font-bold`}>
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white truncate">{name}</h3>
                <span className="text-xs font-mono text-gray-400 shrink-0">{id}</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                <span className="truncate">{tipo}</span>
                <span className="w-1 h-1 rounded-full bg-gray-400 shrink-0" />
                <span className="truncate">{metodo}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {scoreAlertaIA != null && (
                <div className={`flex items-center gap-1 border rounded-lg px-2 py-1 ${scoreColor}`}>
                  <Activity className="w-3 h-3" />
                  <span className="text-xs font-bold font-mono">{Math.round(scoreAlertaIA)}</span>
                </div>
              )}
              <StatusBadge status={localizedStatus} rawStatus={status} />
              <ChevronRight className="w-6 h-6 text-gray-400 dark:text-gray-600 group-hover:text-gray-600 dark:group-hover:text-gray-400 transition-colors" />
            </div>
          </div>

          {razonTriajeInmediato && (
            <div className={`mt-3 flex items-start gap-2 rounded-lg px-3 py-2 ${
              isUrgent
                ? "bg-red-500/10 border border-red-500/20"
                : "bg-amber-500/10 border border-amber-500/20"
            }`}>
              <AlertTriangle className={`w-4 h-4 mt-0.5 shrink-0 ${isUrgent ? "text-red-400" : "text-amber-400"}`} />
              <p className={`text-xs leading-relaxed ${isUrgent ? "text-red-300" : "text-amber-300"}`}>
                {razonTriajeInmediato}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
