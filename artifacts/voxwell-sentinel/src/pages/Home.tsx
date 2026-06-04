import { Link } from "wouter";
import { Stethoscope, HeartHandshake } from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useT } from "@/lib/i18n";
import { AppControls } from "@/components/AppControls";

export default function Home() {
  const { lang, theme } = useApp();
  const t = useT(lang);

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-gray-50 dark:bg-[#0F1623] transition-colors duration-300">
      {/* Top controls bar */}
      <div className="flex justify-end px-6 pt-4">
        <AppControls dark={theme === "dark"} />
      </div>

      {/* Center content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <HeartHandshake className="w-10 h-10 text-[#178BB5]" />
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">
              VoxWell Sentinel
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">{t("home_subtitle")}</p>
          <p className="text-sm text-gray-400 dark:text-gray-600 mt-2">{t("home_select_profile")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full">
          <Link href="/clinical" className="block focus:outline-none">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="h-64 rounded-2xl bg-[#151E2E] border border-gray-800 p-8 flex flex-col items-center justify-center text-center cursor-pointer shadow-xl transition-all"
              data-testid="portal-clinical"
            >
              <div className="w-16 h-16 rounded-full bg-[#178BB5]/10 flex items-center justify-center mb-4">
                <Stethoscope className="w-8 h-8 text-[#178BB5]" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">{t("portal_clinical")}</h2>
              <p className="text-gray-400 text-sm">{t("portal_clinical_desc")}</p>
            </motion.div>
          </Link>

          <Link href="/caretaker" className="block focus:outline-none">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="h-64 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-8 flex flex-col items-center justify-center text-center cursor-pointer shadow-xl transition-all"
              data-testid="portal-caretaker"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center mb-4">
                <HeartHandshake className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t("portal_caretaker")}</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{t("portal_caretaker_desc")}</p>
            </motion.div>
          </Link>
        </div>
      </div>

      <div className="py-6 text-center">
        <p className="text-xs text-gray-400 dark:text-gray-600 font-medium tracking-wide uppercase">
          {t("home_footer")}
        </p>
      </div>
    </div>
  );
}
