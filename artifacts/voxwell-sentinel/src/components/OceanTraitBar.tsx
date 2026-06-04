import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface OceanTraitBarProps {
  label: string;
  value: number;
  description: string;
  colorClass: string;
  delay?: number;
}

export function OceanTraitBar({ label, value, description, colorClass, delay = 0 }: OceanTraitBarProps) {
  return (
    <div className="mb-6 last:mb-0">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-300 uppercase tracking-wider">{label}</span>
          <Tooltip>
            <TooltipTrigger>
              <Info className="w-4 h-4 text-gray-500 hover:text-gray-300 transition-colors" />
            </TooltipTrigger>
            <TooltipContent className="bg-[#151E2E] border-gray-700 text-gray-300">
              <p className="max-w-xs">{description}</p>
            </TooltipContent>
          </Tooltip>
        </div>
        <span className="text-sm font-mono text-white">{value}%</span>
      </div>
      <div className="h-3 w-full bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, delay, ease: "easeOut" }}
          className={`h-full rounded-full ${colorClass}`}
        />
      </div>
    </div>
  );
}
