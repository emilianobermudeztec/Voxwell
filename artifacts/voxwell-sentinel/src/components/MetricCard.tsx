import { Card, CardContent } from "@/components/ui/card";
import { ReactNode } from "react";

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon?: ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export function MetricCard({ title, value, unit, icon, trend }: MetricCardProps) {
  return (
    <Card className="bg-[#0D2137] border-gray-800 backdrop-blur-sm shadow-xl">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-400">{title}</h3>
          {icon && <div className="text-gray-500">{icon}</div>}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white">{value}</span>
          {unit && <span className="text-sm font-medium text-gray-500">{unit}</span>}
        </div>
        {trend && (
          <div className="mt-4 flex items-center text-sm">
            <span className={trend.isPositive ? "text-emerald-400" : "text-red-400"}>
              {trend.value}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
