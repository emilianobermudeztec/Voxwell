import { ArrowLeft, Brain, MessageSquareQuote } from "lucide-react";
import { Link } from "wouter";
import { PATIENTS } from "@/data/patients";
import { OceanTraitBar } from "@/components/OceanTraitBar";
import { motion } from "framer-motion";

export default function PsychologyModule() {
  // We show Elena's data as a demo case for the module
  const patient = PATIENTS.elena;

  return (
    <div className="min-h-[100dvh] w-full bg-[#0F1623] text-white pb-12">
      <header className="border-b border-gray-800 bg-[#151E2E] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/clinical" className="text-gray-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-800">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3">
            <Brain className="w-6 h-6 text-purple-400" />
            <h1 className="text-xl font-bold">Módulo Psicología / NLP</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* OCEAN Traits */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">Perfil de Personalidad (OCEAN)</h2>
            <p className="text-gray-400">Análisis continuo basado en interacciones de AAC. Paciente: {patient.name}</p>
          </div>
          
          <div className="bg-[#151E2E] border border-gray-800 rounded-xl p-8">
            <OceanTraitBar 
              label="Openness (Apertura)" 
              value={patient.ocean.openness} 
              description="Disposición a nuevas experiencias y adaptabilidad tecnológica."
              colorClass="bg-sky-500"
              delay={0.1}
            />
            <OceanTraitBar 
              label="Conscientiousness (Responsabilidad)" 
              value={patient.ocean.conscientiousness} 
              description="Nivel de disciplina y seguimiento de rutinas médicas."
              colorClass="bg-emerald-500"
              delay={0.2}
            />
            <OceanTraitBar 
              label="Extraversion (Extraversión)" 
              value={patient.ocean.extraversion} 
              description="Necesidad de interacción social vs aislamiento."
              colorClass="bg-amber-500"
              delay={0.3}
            />
            <OceanTraitBar 
              label="Agreeableness (Amabilidad)" 
              value={patient.ocean.agreeableness} 
              description="Tendencia a minimizar síntomas para no preocupar a cuidadores."
              colorClass="bg-rose-500"
              delay={0.4}
            />
            <OceanTraitBar 
              label="Neuroticism (Neuroticismo)" 
              value={patient.ocean.neuroticism} 
              description="Nivel de ansiedad, estrés y frustración con la progresión."
              colorClass="bg-purple-500"
              delay={0.5}
            />
          </div>
        </section>

        {/* Dialogues Log */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">Registro de Interacciones Significativas</h2>
            <p className="text-gray-400">Frases detectadas con alta carga emocional o inferencia clínica.</p>
          </div>

          <div className="space-y-4">
            {patient.dialogues.map((dialogue, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + (idx * 0.1) }}
                className="bg-[#151E2E] border border-gray-800 rounded-xl p-6"
              >
                <div className="flex items-center gap-2 mb-3">
                  <MessageSquareQuote className="w-5 h-5 text-gray-500" />
                  <span className="font-mono text-xs text-gray-500">{dialogue.ts}</span>
                </div>
                <p className="text-lg text-gray-200 mb-4 italic">"{dialogue.text}"</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase tracking-wider font-semibold text-purple-400 bg-purple-400/10 px-3 py-1 rounded-full border border-purple-400/20">
                    Inferencia: {dialogue.inference}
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
