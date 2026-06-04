import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: string;
  rawStatus?: string;
}

export function StatusBadge({ status, rawStatus }: StatusBadgeProps) {
  const raw = rawStatus ?? status;

  let bgColor = "bg-gray-500";
  if (raw === "Estable") bgColor = "bg-[#1D9E75]";
  else if (raw === "Alerta") bgColor = "bg-[#E6A817]";
  else if (raw === "Crítico") bgColor = "bg-[#DC2626]";

  return (
    <Badge className={`${bgColor} text-white hover:${bgColor} border-none font-medium px-2.5 py-0.5 rounded-full`}>
      {status}
    </Badge>
  );
}
