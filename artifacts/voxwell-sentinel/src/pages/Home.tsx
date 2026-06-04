import { PATIENTS } from "@/data/patients";
import { Link } from "wouter";
import { Stethoscope, HeartHandshake } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gray-50 dark:bg-[#0F1623]">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <HeartHandshake className="w-10 h-10 text-[#178BB5]" />
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">VoxWell Sentinel</h1>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">VoxSynth Lab · Monitoreo longitudinal ELA</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full px-6">
        <Link href="/clinical" className="block focus:outline-none">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="h-64 rounded-2xl bg-[#151E2E] border border-gray-800 p-8 flex flex-col items-center justify-center text-center cursor-pointer shadow-xl transition-all"
            data-testid="portal-clinical"
          >
            <div className="w-16 h-16 rounded-full bg-[#178BB5]/10 flex items-center justify-center mb-4">
              <Stethoscope className="w-8 h-8 text-[#178BB5]" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Portal Clínico</h2>
            <p className="text-gray-400 text-sm">Control avanzado, métricas biométricas y análisis predictivo.</p>
          </motion.div>
        </Link>

        <Link href="/caretaker" className="block focus:outline-none">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="h-64 rounded-2xl bg-white border border-gray-200 p-8 flex flex-col items-center justify-center text-center cursor-pointer shadow-xl transition-all"
            data-testid="portal-caretaker"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
              <HeartHandshake className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Portal Cuidador</h2>
            <p className="text-gray-500 text-sm">Estado actual, recomendaciones directas y alertas simplificadas.</p>
          </motion.div>
        </Link>
      </div>

      <div className="mt-16 text-center">
        <p className="text-xs text-gray-400 dark:text-gray-600 font-medium tracking-wide uppercase">Sistema médico certificado · TecSalud</p>
      </div>
    </div>
  );
}
