import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "./StatusBadge";
import { ChevronRight } from "lucide-react";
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
}

export function PatientCard({ patientKey, id, name, tipo, metodo, status, avatarColor }: PatientCardProps) {
  const { lang } = useApp();
  const t = useT(lang);

  const colorMap: Record<string, string> = {
    blue: "bg-blue-600",
    teal: "bg-[#178BB5]",
    purple: "bg-purple-600",
    gray: "bg-gray-600",
  };

  const bgClass = colorMap[avatarColor] || "bg-gray-600";
  const initials = name.substring(0, 2).toUpperCase();

  const localizedStatus =
    status === "Estable" ? t("status_estable") :
    status === "Alerta" ? t("status_alerta") :
    status === "Crítico" ? t("status_critico") : status;

  return (
    <Link href={`/clinical/${patientKey}`} className="block focus:outline-none" data-testid={`card-patient-${patientKey}`}>
      <Card className="bg-white dark:bg-[#151E2E] border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 transition-all cursor-pointer group shadow-sm">
        <CardContent className="p-6 flex items-center gap-6">
          <Avatar className="h-16 w-16 border-2 border-gray-200 dark:border-gray-800">
            <AvatarFallback className={`${bgClass} text-white text-xl font-bold`}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{name}</h3>
              <span className="text-xs font-mono text-gray-400">{id}</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span>{tipo}</span>
              <span className="w-1 h-1 rounded-full bg-gray-400" />
              <span>{metodo}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <StatusBadge status={localizedStatus} rawStatus={status} />
            <ChevronRight className="w-6 h-6 text-gray-400 dark:text-gray-600 group-hover:text-gray-600 dark:group-hover:text-gray-400 transition-colors" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
