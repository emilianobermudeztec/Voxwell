import { Badge } from "@/components/ui/badge";

type Status = "Estable" | "Alerta" | "Crítico";

export function StatusBadge({ status }: { status: string }) {
  let bgColor = "bg-gray-500";
  let textColor = "text-white";

  if (status === "Estable") {
    bgColor = "bg-[#1D9E75]";
  } else if (status === "Alerta") {
    bgColor = "bg-[#E6A817]";
  } else if (status === "Crítico") {
    bgColor = "bg-[#DC2626]";
  }

  return (
    <Badge className={`${bgColor} ${textColor} hover:${bgColor} border-none font-medium px-2.5 py-0.5 rounded-full`}>
      {status}
    </Badge>
  );
}
