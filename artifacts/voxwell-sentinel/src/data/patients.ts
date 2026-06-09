// Patient roster for VoxWell Sentinel v3
// Sheet ID: 1S7RgttJKmqFwttCM5YFkfsII7NLgo9s-PkVJdiBVl-g
// Static data: identities, OCEAN, dialogues, dashboard config.
// Live metrics come from useLiveData → /api/patients and /api/patients/:id/history.

export const PATIENT_KEY_TO_ID: Record<string, string> = {
  layla: "PT-001",
  mariana: "PT-002",
  marco: "PT-003",
  marcus: "PT-004",
  mirjana: "PT-005",
};

export const PATIENT_ID_TO_KEY: Record<string, string> = {
  "PT-001": "layla",
  "PT-002": "mariana",
  "PT-003": "marco",
  "PT-004": "marcus",
  "PT-005": "mirjana",
};

export type DashboardType = "pulmonology" | "gastro" | "neuro" | "baseline" | "digital";

export interface PatientDialogue {
  ts: string;
  text: string;
  inference: string;
}

export interface PatientConfig {
  id: string;
  key: string;
  name: string;
  age: number;
  tipo: string;
  metodo: string;
  persona: string;
  trajectory: string;
  specialty: string;
  inputMethod: "keyboard" | "eye-tracking";
  dashboardType: DashboardType;
  dashboardTitle: string;
  dashboardDesc: string;
  status: "Estable" | "Alerta" | "Crítico";
  caretakerRecommendation: string;
  interlocutor: string;
  ocean: {
    openness: number;
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    neuroticism: number;
  };
  dialogues: PatientDialogue[];
}

export const PATIENTS: Record<string, PatientConfig> = {
  layla: {
    id: "PT-001",
    key: "layla",
    name: "Layla Al-Rashid",
    age: 30,
    tipo: "ELA Espinal",
    metodo: "Tecleo Adaptado",
    persona: "depressed_withdrawn",
    trajectory: "Worsening",
    specialty: "Neuropsicología",
    inputMethod: "keyboard",
    dashboardType: "pulmonology",
    dashboardTitle: "Progresión Motora & Respiratoria",
    dashboardDesc: "IKD (velocidad de tecleo) vs FVC (capacidad pulmonar) — 28 semanas longitudinales",
    status: "Alerta",
    caretakerRecommendation:
      "⚠️ DESCANSO: Fatiga motora progresiva. Máx 10 min tecleo. Preguntar por su hija Hana. Neuroticism elevado (N=0.89).",
    interlocutor: "Fatima (madre)",
    ocean: {
      openness: 0.22,
      conscientiousness: 0.45,
      extraversion: 0.12,
      agreeableness: 0.55,
      neuroticism: 0.89,
    },
    dialogues: [
      {
        ts: "Semana 4 · Baseline",
        text: "Mamá, hoy no pude ir a recoger a Hana de la escuela. Mis manos no me obedecen. Me siento un peso para todos.",
        inference: "Culpa parental — riesgo de aislamiento progresivo",
      },
      {
        ts: "Semana 14 · Midpoint",
        text: "Ya no puedo escribirle sus cuentos de buenas noches. Ella sigue esperando. No sé cómo decirle que mis manos ya no son las mismas.",
        inference: "Duelo anticipatorio — PHQ9 en escalada severa",
      },
      {
        ts: "Semana 26 · Final Stage",
        text: "Cada vez que intento teclear algo... la pantalla me devuelve errores. Prefiero el silencio.",
        inference: "Retiro social activo — GAD7 crítico, riesgo de abandono del sistema",
      },
    ],
  },

  mariana: {
    id: "PT-002",
    key: "mariana",
    name: "Mariana Delgado",
    age: 76,
    tipo: "ELA Bulbar",
    metodo: "Eye-Tracking",
    persona: "depressed_withdrawn",
    trajectory: "Worsening",
    specialty: "Gastroenterología",
    inputMethod: "eye-tracking",
    dashboardType: "gastro",
    dashboardTitle: "Eficiencia de Deglución & Dwell Time Ocular",
    dashboardDesc: "Swallow_Efficiency (%) + Dwell_Time_ms — umbral clínico crítico: 55%",
    status: "Crítico",
    caretakerRecommendation:
      "🚨 ALIMENTACIÓN: Solo purés espesos. FVC <58% activo. Evaluar PEG. Swallow_Eff cayendo bajo umbral crítico.",
    interlocutor: "Alejandro (esposo)",
    ocean: {
      openness: 0.22,
      conscientiousness: 0.42,
      extraversion: 0.12,
      agreeableness: 0.52,
      neuroticism: 0.88,
    },
    dialogues: [
      {
        ts: "Semana 3 · Baseline",
        text: "Alejandro, ¿recuerdas cuando hacía mi tarta de Santiago? El olor del almendrado llenaba toda la cocina. Esos días me parecen otro mundo.",
        inference: "Nostalgia funcional — ancla identidad en pasado culinario",
      },
      {
        ts: "Semana 12 · Midpoint",
        text: "Intenté tomar la sopa de verduras blanda, como me dijeron. Me ahogué igual. El pánico fue terrible. No quiero comer sola.",
        inference: "Episodio de aspiración — pico BPM >100 / ansiedad severa ante deglución",
      },
      {
        ts: "Semana 24 · Final Stage",
        text: "Cuando llega el doctor... siento que mi corazón se dispara. Sé lo que viene. Solo quiero que Alejandro esté aquí.",
        inference: "Estrés ante interlocutor médico — correlación BPM/rol_interlocutor confirmada",
      },
    ],
  },

  marco: {
    id: "PT-003",
    key: "marco",
    name: "Marco Rossi",
    age: 43,
    tipo: "ELA Espinal",
    metodo: "Eye-Tracking",
    persona: "fatigue_dominant",
    trajectory: "Worsening",
    specialty: "Neuropsicología / Neumología",
    inputMethod: "eye-tracking",
    dashboardType: "neuro",
    dashboardTitle: "Fatiga Ocular & Lagunas de Adherencia",
    dashboardDesc:
      "Dwell_Time_ms (esfuerzo ocular) + Blink_Rate_pm — los vacíos representan semanas de abandono por fatiga muscular extrema",
    status: "Alerta",
    caretakerRecommendation:
      "💡 FATIGA OCULAR: Máx 8 min eye-tracking. Las lagunas son clínicamente esperadas — no confundir con mejoría.",
    interlocutor: "Elena (pareja)",
    ocean: {
      openness: 0.68,
      conscientiousness: 0.61,
      extraversion: 0.28,
      agreeableness: 0.59,
      neuroticism: 0.74,
    },
    dialogues: [
      {
        ts: "Semana 2 · Baseline",
        text: "Elena, necesito que guardes todo lo que te cuente. Mis memorias de Barcelona, el olor del mar en la Barceloneta. Quiero que queden escritas.",
        inference: "Motivación narrativa alta — ventana terapéutica en Baseline",
      },
      {
        ts: "Semana 15 · Midpoint",
        text: "Hoy solo pude escribir tres palabras. El sensor me cansa los ojos en minutos. Pero esas tres palabras... son mías.",
        inference: "Fatiga ocular severa — mensajes cortos y espaciados, Dwell_Time escalando",
      },
      {
        ts: "Semana 23 · Final Stage",
        text: "…",
        inference: "Abandono de sesión — dato ausente (NaN) en FVC y BPM. Indice_Adherencia < 0.2",
      },
    ],
  },

  marcus: {
    id: "PT-004",
    key: "marcus",
    name: "Marcus (Control)",
    age: 65,
    tipo: "ELA Espinal",
    metodo: "Tecleo Adaptado",
    persona: "motivated_resilient",
    trajectory: "Stable",
    specialty: "Neurología",
    inputMethod: "keyboard",
    dashboardType: "baseline",
    dashboardTitle: "Línea Base de Control — Seguimiento Estable",
    dashboardDesc: "IKD (ms) + BPM — 28 semanas de datos continuos sin vacíos. Referencia del sistema.",
    status: "Estable",
    caretakerRecommendation:
      "✅ RUTINA: Métricas estables. Grupo de control. Reforzar narrativa positiva y actividades adaptadas.",
    interlocutor: "Familia / Amigos",
    ocean: {
      openness: 0.68,
      conscientiousness: 0.72,
      extraversion: 0.61,
      agreeableness: 0.75,
      neuroticism: 0.28,
    },
    dialogues: [
      {
        ts: "Semana 5 · Baseline",
        text: "Esta semana terminé de lijar la estantería. Con la boca, el pincel. Mis nietos van a usarla para sus juguetes. Eso me basta.",
        inference: "Alta resiliencia adaptativa — ocupacional positivo",
      },
      {
        ts: "Semana 14 · Midpoint",
        text: "El grupo de buceo virtual fue increíble. No puedo sumergirme, pero con el visor de realidad virtual... casi puedo oler el mar.",
        inference: "Estrategias de adaptación digital activas — motivación sostenida",
      },
      {
        ts: "Semana 27 · Final Stage",
        text: "Los doctores dicen que soy el paciente de control. Me gusta eso. Significa que el sistema funciona, y que todavía soy útil.",
        inference: "Identidad positiva en rol terapéutico — ALSFRS-R estable",
      },
    ],
  },

  mirjana: {
    id: "PT-005",
    key: "mirjana",
    name: "Mirjana",
    age: 72,
    tipo: "ELA Espinal-Bulbar mixta",
    metodo: "Tecleo Adaptado",
    persona: "anxious_low_energy",
    trajectory: "Worsening",
    specialty: "Neuropsicología / Terapia Ocupacional",
    inputMethod: "keyboard",
    dashboardType: "digital",
    dashboardTitle: "Frustración Digital & Adopción Tecnológica",
    dashboardDesc:
      "Backspace_Rate (%) vs Palabras_Sesion — umbral de frustración 25%. La caída del backspace con apoyo de Margaret demuestra impacto clínico del cuidador.",
    status: "Alerta",
    caretakerRecommendation:
      "⚠️ ANSIEDAD: Tasa de borrado crítica. Activar teclado predictivo VoxWell de un solo clic. Margaret: asistir en calibración de tablet.",
    interlocutor: "Margaret (esposa)",
    ocean: {
      openness: 0.28,
      conscientiousness: 0.38,
      extraversion: 0.19,
      agreeableness: 0.41,
      neuroticism: 0.81,
    },
    dialogues: [
      {
        ts: "Semana 4 · Baseline",
        text: "Fui relojero cuarenta años. Mis manos sabían exactamente qué hacer. Ahora me traicionan cada vez que toco esta pantalla maldita.",
        inference: "Identidad profesional en conflicto — frustración digital por pérdida de precisión motora",
      },
      {
        ts: "Semana 13 · Midpoint",
        text: "Me frustro y quiero aventar el dispositivo. Borro todo lo que escribo. Margaret lo intenta, pero yo la aparto. Es mi vergüenza.",
        inference: "Backspace_Rate pico — correlación con ausencia de cuidador activo en sesión",
      },
      {
        ts: "Semana 22 · Final Stage",
        text: "Hoy Margaret estuvo aquí todo el rato. Escribí casi veinte palabras. No es mucho... pero son mías. Ella dice que son perfectas.",
        inference: "Impacto clínico del cuidador — Palabras_Sesion ↑, Backspace_Rate ↓ con Margaret presente",
      },
    ],
  },
};

// ────────────────────────────────────────────────────────────────────────────
// Utility helpers
// ────────────────────────────────────────────────────────────────────────────

export function formatSessionDate(iso: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
  } catch {
    return iso;
  }
}

export function formatWeek(semana: number | null | undefined): string {
  if (semana == null) return "—";
  return `S${semana}`;
}
