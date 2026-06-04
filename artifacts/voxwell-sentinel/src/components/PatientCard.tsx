import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "./StatusBadge";
import { ChevronRight } from "lucide-react";
import { Link } from "wouter";

interface PatientCardProps {
  id: string;
  name: string;
  tipo: string;
  metodo: string;
  status: string;
  avatarColor: string;
}

export function PatientCard({ id, name, tipo, metodo, status, avatarColor }: PatientCardProps) {
  // Map hardcoded string colors to tailwind classes or hex
  const colorMap: Record<string, string> = {
    blue: "bg-blue-600",
    teal: "bg-[#178BB5]",
    purple: "bg-purple-600",
    gray: "bg-gray-600"
  };

  const bgClass = colorMap[avatarColor] || "bg-gray-600";
  const initials = name.substring(0, 2).toUpperCase();

  return (
    <Link href={`/clinical/${id}`} className="block focus:outline-none">
      <Card className="bg-[#151E2E] border-gray-800 hover:border-gray-700 transition-all cursor-pointer group">
        <CardContent className="p-6 flex items-center gap-6">
          <Avatar className="h-16 w-16 border-2 border-gray-800">
            <AvatarFallback className={`${bgClass} text-white text-xl font-bold`}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-xl font-bold text-white">{name}</h3>
              <span className="text-xs font-mono text-gray-500">{id}</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>{tipo}</span>
              <span className="w-1 h-1 rounded-full bg-gray-600"></span>
              <span>{metodo}</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <StatusBadge status={status} />
            <ChevronRight className="w-6 h-6 text-gray-600 group-hover:text-gray-400 transition-colors" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
