import { PATIENTS } from "@/data/patients";
import { PatientCard } from "@/components/PatientCard";
import { Activity, Bell, Settings, Moon, Sun, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";

export default function ClinicalPortal() {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    setTheme(t => t === "dark" ? "light" : "dark");
  };

  return (
    <div className="min-h-[100dvh] w-full bg-gray-50 dark:bg-[#0F1623] transition-colors duration-300 pb-12">
      {/* Top Navigation */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#151E2E] sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="w-px h-6 bg-gray-200 dark:bg-gray-800"></div>
            <div className="flex items-center gap-2">
              <Activity className="w-6 h-6 text-[#178BB5]" />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Portal Clínico</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Sync Status Bar */}
      <div className="bg-[#178BB5]/10 border-b border-[#178BB5]/20 px-6 py-2 flex items-center justify-center gap-2 text-sm text-[#178BB5] font-medium">
        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
        Backend sincronizado · Última actualización: hace 3 min
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Pacientes Activos</h2>
            <p className="text-gray-500 dark:text-gray-400">Monitoreo longitudinal en tiempo real.</p>
          </div>
          <Link href="/clinical/psychology" className="inline-flex items-center gap-2 bg-[#178BB5] hover:bg-[#126f91] text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-[#178BB5]/20">
            Módulo Psicología
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.values(PATIENTS).map(patient => (
            <PatientCard key={patient.id} {...patient} />
          ))}
        </div>
      </main>
    </div>
  );
}
