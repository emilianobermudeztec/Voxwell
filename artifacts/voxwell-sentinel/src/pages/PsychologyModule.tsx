import { ArrowLeft, Brain, MessageSquareQuote } from "lucide-react";
import { Link } from "wouter";
import { PATIENTS } from "@/data/patients";
import { OceanTraitBar } from "@/components/OceanTraitBar";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useT } from "@/lib/i18n";
import { AppControls } from "@/components/AppControls";

export default function PsychologyModule() {
  const { lang } = useApp();
  const t = useT(lang);
  const patient = PATIENTS.mariana;

  return (
    <div className="min-h-[100dvh] w-full bg-gray-50 dark:bg-[#0F1623] text-gray-900 dark:text-white pb-12 transition-colors duration-300">
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#151E2E] sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/clinical" className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-3">
              <Brain className="w-6 h-6 text-purple-400" />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t("psych_title")}</h1>
            </div>
          </div>
          <AppControls />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{t("psych_ocean_title")}</h2>
            <p className="text-gray-500 dark:text-gray-400">{t("psych_ocean_desc")} {patient.name}</p>
          </div>
          <div className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-8">
            <OceanTraitBar label={t("ocean_openness")} value={patient.ocean.openness} description={t("ocean_openness_desc")} colorClass="bg-sky-500" delay={0.1} />
            <OceanTraitBar label={t("ocean_conscientiousness")} value={patient.ocean.conscientiousness} description={t("ocean_conscientiousness_desc")} colorClass="bg-emerald-500" delay={0.2} />
            <OceanTraitBar label={t("ocean_extraversion")} value={patient.ocean.extraversion} description={t("ocean_extraversion_desc")} colorClass="bg-amber-500" delay={0.3} />
            <OceanTraitBar label={t("ocean_agreeableness")} value={patient.ocean.agreeableness} description={t("ocean_agreeableness_desc")} colorClass="bg-rose-500" delay={0.4} />
            <OceanTraitBar label={t("ocean_neuroticism")} value={patient.ocean.neuroticism} description={t("ocean_neuroticism_desc")} colorClass="bg-purple-500" delay={0.5} />
          </div>
        </section>

        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{t("psych_dialogues_title")}</h2>
            <p className="text-gray-500 dark:text-gray-400">{t("psych_dialogues_desc")}</p>
          </div>
          <div className="space-y-4">
            {patient.dialogues.map((dialogue, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + idx * 0.1 }}
                className="bg-white dark:bg-[#151E2E] border border-gray-200 dark:border-gray-800 rounded-xl p-6"
              >
                <div className="flex items-center gap-2 mb-3">
                  <MessageSquareQuote className="w-5 h-5 text-gray-400" />
                  <span className="font-mono text-xs text-gray-400">{dialogue.ts}</span>
                </div>
                <p className="text-lg text-gray-700 dark:text-gray-200 mb-4 italic">"{dialogue.text}"</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase tracking-wider font-semibold text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-400/10 px-3 py-1 rounded-full border border-purple-200 dark:border-purple-400/20">
                    {t("psych_inference")}: {dialogue.inference}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
