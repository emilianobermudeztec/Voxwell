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
    <div className="min-h-[100dvh] w-full flex flex-col bg-[#F0F5FA] dark:bg-[#0A192F] transition-colors duration-300">
      {/* Top controls bar */}
      <div className="flex justify-end px-6 pt-5">
        <AppControls dark={theme === "dark"} />
      </div>

      {/* Center content — portals on top */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-10 py-8">
        <div className="w-full max-w-4xl">
          <p className="text-center text-sm font-medium tracking-widest uppercase text-[#0A192F]/50 dark:text-[#00E6E6]/40 mb-6">
            {t("home_select_profile")}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/clinical" className="block focus:outline-none">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="h-52 rounded-2xl bg-[#0A192F] dark:bg-[#0D2137] border border-[#00E6E6]/20 dark:border-[#00E6E6]/15 p-8 flex flex-col items-center justify-center text-center cursor-pointer shadow-2xl transition-all group"
                data-testid="portal-clinical"
              >
                <div className="w-14 h-14 rounded-full bg-[#00E6E6]/10 border border-[#00E6E6]/20 flex items-center justify-center mb-4 group-hover:bg-[#00E6E6]/20 transition-colors">
                  <Stethoscope className="w-7 h-7 text-[#00E6E6]" />
                </div>
                <h2 className="text-xl font-bold text-white mb-1">{t("portal_clinical")}</h2>
                <p className="text-[#00E6E6]/60 text-xs">{t("portal_clinical_desc")}</p>
              </motion.div>
            </Link>

            <Link href="/caretaker" className="block focus:outline-none">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="h-52 rounded-2xl bg-white dark:bg-[#0D2137] border border-[#0A192F]/10 dark:border-[#BFAF7C]/15 p-8 flex flex-col items-center justify-center text-center cursor-pointer shadow-2xl transition-all group"
                data-testid="portal-caretaker"
              >
                <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700/30 flex items-center justify-center mb-4 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/30 transition-colors">
                  <HeartHandshake className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-xl font-bold text-[#0A192F] dark:text-white mb-1">{t("portal_caretaker")}</h2>
                <p className="text-[#0A192F]/50 dark:text-gray-400 text-xs">{t("portal_caretaker_desc")}</p>
              </motion.div>
            </Link>
          </div>
        </div>

        {/* Logo branding block at bottom */}
        <div className="w-full max-w-xs mx-auto">
          <div className="rounded-2xl overflow-hidden bg-[#0A192F] shadow-2xl ring-1 ring-[#00E6E6]/10">
            <img
              src="/voxwell-logo.png"
              alt="VoxWell Sentinel — Real Metrics. Real Insights."
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
