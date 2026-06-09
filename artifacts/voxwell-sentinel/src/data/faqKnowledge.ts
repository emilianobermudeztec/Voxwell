// Static FAQ knowledge base for CaretakerChatbot.
// No external API calls — all content is predefined.
//
// Profiles:
//   "bulbar"         → ELA Bulbar
//   "espinal"        → ELA Espinal
//   "espinal-bulbar" → ELA Espinal-Bulbar mixta
//   "all"            → shown for every patient
//
// priority: lower number = shown first as quick suggestion for that profile.

export type ElaProfile = "bulbar" | "espinal" | "espinal-bulbar" | "all";
export type FaqCategory = "deglucion" | "respiracion" | "comunicacion" | "fatiga" | "emocional";

export interface FaqEntry {
  id: string;
  category: FaqCategory;
  profiles: ElaProfile[];
  /** Lower = higher relevance as quick suggestion for this profile */
  priority: number;
  q: { es: string; en: string };
  a: { es: string; en: string };
  keywords: { es: string[]; en: string[] };
}

export const FAQ_DB: FaqEntry[] = [
  // ── Deglución — Bulbar + Espinal-Bulbar ────────────────────────────────

  {
    id: "deg-01",
    category: "deglucion",
    profiles: ["bulbar", "espinal-bulbar"],
    priority: 1,
    q: {
      es: "¿Qué texturas de alimentos son seguras?",
      en: "What food textures are safe?",
    },
    a: {
      es: "Los alimentos de textura suave y homogénea son más seguros: purés espesos, yogures sin trozos, gelatinas. Evita alimentos secos, fibrosos o con doble textura (p. ej., sopa con trozos sólidos). Usa espesante comercial para líquidos si el médico lo indicó.",
      en: "Smooth, homogeneous soft foods are safest: thick purées, plain yogurt, gelatin. Avoid dry, fibrous, or dual-texture foods (e.g., soup with solid pieces). Use a commercial thickener for liquids if prescribed.",
    },
    keywords: {
      es: ["textura", "alimento", "puré", "comer", "comida", "seguro", "tragar"],
      en: ["texture", "food", "purée", "puree", "eat", "safe", "swallow"],
    },
  },
  {
    id: "deg-02",
    category: "deglucion",
    profiles: ["bulbar", "espinal-bulbar"],
    priority: 2,
    q: {
      es: "¿Cómo prevengo atragantamientos durante las comidas?",
      en: "How do I prevent choking during meals?",
    },
    a: {
      es: "Coloca al paciente sentado a 90° durante la comida y al menos 30 minutos después. Ofrece bocados pequeños. No apresures la comida. Ten siempre a mano el aspirador de secreciones si lo tienen recetado. Si ocurre un episodio de tos persistente, para la alimentación y llama al equipo médico.",
      en: "Seat the patient at 90° during meals and for at least 30 minutes after. Offer small bites. Do not rush eating. Keep the suction device nearby if prescribed. If persistent coughing occurs, stop feeding and call the medical team.",
    },
    keywords: {
      es: ["atragantamiento", "ahogar", "tos", "aspirar", "aspiración", "comida", "comer", "sentado"],
      en: ["choking", "choke", "cough", "aspiration", "suction", "meal", "eat", "seated"],
    },
  },
  {
    id: "deg-03",
    category: "deglucion",
    profiles: ["bulbar", "espinal-bulbar"],
    priority: 3,
    q: {
      es: "¿Qué es la PEG y cuándo se evalúa?",
      en: "What is a PEG tube and when is it considered?",
    },
    a: {
      es: "La PEG (Gastrostomía Endoscópica Percutánea) es un tubo de alimentación que se coloca directamente en el estómago. Se considera cuando la eficiencia de deglución cae por debajo de 50% o el paciente pierde más del 10% de su peso. El equipo médico lo evaluará con usted. No implica el fin de la alimentación oral si aún es segura.",
      en: "A PEG (Percutaneous Endoscopic Gastrostomy) is a feeding tube placed directly into the stomach. It is considered when swallowing efficiency drops below 50% or the patient loses more than 10% of body weight. The medical team will discuss it with you. Oral feeding can continue if still safe.",
    },
    keywords: {
      es: ["peg", "sonda", "tubo", "gastrostomía", "alimentación", "estómago"],
      en: ["peg", "tube", "gastrostomy", "feeding", "stomach"],
    },
  },
  {
    id: "deg-04",
    category: "deglucion",
    profiles: ["bulbar", "espinal-bulbar"],
    priority: 4,
    q: {
      es: "¿Cómo espesar líquidos correctamente?",
      en: "How do I thicken liquids correctly?",
    },
    a: {
      es: "Usa espesante comercial siguiendo las instrucciones del envase. La consistencia recomendada (néctar, miel, pudín) la indica el logopeda o médico. Mezcla bien hasta que no queden grumos. El té, el caldo y los zumos también deben espesarse si así lo indicaron. Revisa la consistencia con una cuchara antes de dárselo al paciente.",
      en: "Use commercial thickener following the package instructions. The recommended consistency (nectar, honey, pudding) is specified by the speech therapist or doctor. Mix thoroughly until no lumps remain. Tea, broth, and juices should also be thickened if instructed. Check consistency with a spoon before serving.",
    },
    keywords: {
      es: ["espesar", "espesante", "líquido", "néctar", "miel", "pudín", "consistencia"],
      en: ["thicken", "thickener", "liquid", "nectar", "honey", "pudding", "consistency"],
    },
  },
  {
    id: "deg-05",
    category: "deglucion",
    profiles: ["bulbar", "espinal-bulbar"],
    priority: 5,
    q: {
      es: "¿Qué hago si hay mucha saliva o babeo?",
      en: "What should I do if there is excessive drooling?",
    },
    a: {
      es: "El babeo en ELA Bulbar es frecuente porque los músculos que controlan la saliva están afectados. Mantén toallitas o un paño suave cerca. El médico puede recomendar medicación para reducir la producción de saliva. Posicionar la cabeza ligeramente hacia adelante también ayuda. Informa al equipo si empeora.",
      en: "Drooling in Bulbar ALS is common because the muscles controlling saliva are affected. Keep soft tissues or a cloth nearby. The doctor may recommend medication to reduce saliva production. Slightly tilting the head forward can also help. Inform the team if it worsens.",
    },
    keywords: {
      es: ["saliva", "babear", "babeo", "boca", "drooling"],
      en: ["saliva", "drool", "drooling", "mouth"],
    },
  },

  // ── Respiración — Espinal + Espinal-Bulbar ─────────────────────────────

  {
    id: "res-01",
    category: "respiracion",
    profiles: ["espinal", "espinal-bulbar"],
    priority: 1,
    q: {
      es: "¿Qué es el BiPAP y para qué sirve?",
      en: "What is BiPAP and what is it used for?",
    },
    a: {
      es: "El BiPAP (Presión Positiva Bifásica en la Vía Aérea) es un dispositivo de ventilación no invasiva que ayuda a respirar durante el sueño o en períodos de fatiga respiratoria. Se usa con una máscara nasal o facial. El médico calibra los niveles de presión. Es importante que el paciente lo use las horas indicadas; infórmale si lo retira o si hay fugas.",
      en: "BiPAP (Bilevel Positive Airway Pressure) is a non-invasive ventilation device that helps with breathing during sleep or respiratory fatigue. It is used with a nasal or full-face mask. The doctor calibrates the pressure levels. Ensure the patient uses it for the prescribed hours; report if they remove it or if there are air leaks.",
    },
    keywords: {
      es: ["bipap", "ventilación", "respirador", "ventilador", "máscara", "respirar", "noche"],
      en: ["bipap", "ventilation", "ventilator", "mask", "breathe", "breathing", "night"],
    },
  },
  {
    id: "res-02",
    category: "respiracion",
    profiles: ["espinal", "espinal-bulbar"],
    priority: 2,
    q: {
      es: "¿Cuándo debo llamar al médico por problemas respiratorios?",
      en: "When should I call the doctor for breathing problems?",
    },
    a: {
      es: "Llama de inmediato si: SpO₂ cae por debajo de 90%, el paciente tiene dificultad para hablar por falta de aire, hay cianosis (labios o uñas azuladas), o la frecuencia respiratoria supera 25 respiraciones por minuto. En caso de emergencia, llama al 112.",
      en: "Call immediately if: SpO₂ drops below 90%, the patient has difficulty speaking due to breathlessness, there is cyanosis (blue lips or nails), or breathing rate exceeds 25 breaths per minute. In an emergency, call emergency services.",
    },
    keywords: {
      es: ["respirar", "respiración", "oxígeno", "spo2", "llamar", "emergencia", "urgencia", "dificultad"],
      en: ["breathe", "breathing", "oxygen", "spo2", "call", "emergency", "difficulty"],
    },
  },
  {
    id: "res-03",
    category: "respiracion",
    profiles: ["espinal", "espinal-bulbar"],
    priority: 3,
    q: {
      es: "¿Cómo funciona el asistente de tos mecánica?",
      en: "How does a mechanical cough assist device work?",
    },
    a: {
      es: "El asistente de tos (CoughAssist o similares) infla los pulmones con presión positiva y luego aplica presión negativa para simular una tos fuerte. Ayuda a limpiar las secreciones cuando los músculos respiratorios no pueden hacerlo solos. El médico o fisioterapeuta enseñará la técnica correcta. No lo uses sin instrucción previa.",
      en: "A cough assist device (CoughAssist or similar) inflates the lungs with positive pressure then applies negative pressure to simulate a strong cough. It helps clear secretions when respiratory muscles cannot do so alone. The doctor or physiotherapist will teach the correct technique. Do not use it without prior instruction.",
    },
    keywords: {
      es: ["tos", "coughassist", "mecánica", "secreciones", "flemas", "mucosidad"],
      en: ["cough", "coughassist", "mechanical", "secretions", "mucus", "phlegm"],
    },
  },
  {
    id: "res-04",
    category: "respiracion",
    profiles: ["espinal", "espinal-bulbar"],
    priority: 4,
    q: {
      es: "¿Por qué la oxigenación nocturna es importante en ELA?",
      en: "Why is nighttime oxygen monitoring important in ALS?",
    },
    a: {
      es: "Durante el sueño, los músculos respiratorios descansan y pueden no compensar bien, causando hipoxia nocturna (oxígeno bajo). El sistema VoxWell monitorea el SpO₂ nocturno. Si el valor promedio cae por debajo del 92%, el médico debe saberlo. Asegúrate de que el paciente use el BiPAP si está prescrito.",
      en: "During sleep, respiratory muscles rest and may not compensate well, causing nocturnal hypoxia (low oxygen). VoxWell monitors nighttime SpO₂. If the average drops below 92%, the doctor must be informed. Ensure the patient uses BiPAP if prescribed.",
    },
    keywords: {
      es: ["oxigenación", "nocturna", "noche", "spo2", "hipoxia", "dormir", "sueño"],
      en: ["oxygen", "nighttime", "night", "spo2", "hypoxia", "sleep"],
    },
  },
  {
    id: "res-05",
    category: "respiracion",
    profiles: ["espinal", "espinal-bulbar"],
    priority: 5,
    q: {
      es: "¿Cuánto tiempo es seguro para ejercicios respiratorios?",
      en: "How long is it safe to do breathing exercises?",
    },
    a: {
      es: "Los ejercicios respiratorios deben realizarse en sesiones cortas de 5-10 minutos, preferiblemente por la mañana cuando el paciente está más descansado. Nunca hasta el punto de fatiga evidente. Si el FVC es inferior al 50%, consulta con el médico antes de cualquier ejercicio activo.",
      en: "Breathing exercises should be done in short sessions of 5-10 minutes, preferably in the morning when the patient is most rested. Never to the point of obvious fatigue. If FVC is below 50%, consult the doctor before any active exercise.",
    },
    keywords: {
      es: ["ejercicio", "respiratorio", "respirar", "fvc", "minutos", "tiempo", "duración"],
      en: ["exercise", "breathing", "breath", "fvc", "minutes", "duration", "time"],
    },
  },

  // ── Comunicación — All ──────────────────────────────────────────────────

  {
    id: "com-01",
    category: "comunicacion",
    profiles: ["all"],
    priority: 3,
    q: {
      es: "¿Cuánto tiempo máximo debe usar el dispositivo por sesión?",
      en: "What is the maximum device usage time per session?",
    },
    a: {
      es: "Para eye-tracking: máximo 8-10 minutos continuos. Para teclado adaptado: máximo 10-15 minutos. Si el paciente muestra fatiga (párpados pesados, errores frecuentes, irritabilidad), para la sesión. Descansando al menos 30 minutos entre sesiones.",
      en: "For eye-tracking: maximum 8-10 continuous minutes. For adapted keyboard: maximum 10-15 minutes. If the patient shows fatigue (heavy eyelids, frequent errors, irritability), stop the session. Allow at least 30 minutes of rest between sessions.",
    },
    keywords: {
      es: ["tiempo", "minutos", "sesión", "duración", "uso", "dispositivo"],
      en: ["time", "minutes", "session", "duration", "device", "use"],
    },
  },
  {
    id: "com-02",
    category: "comunicacion",
    profiles: ["all"],
    priority: 4,
    q: {
      es: "¿Qué hago si el paciente se niega a usar el dispositivo?",
      en: "What do I do if the patient refuses to use the device?",
    },
    a: {
      es: "La negativa puede ser señal de frustración, fatiga o depresión. No insistas; respeta su decisión en ese momento. Informa al equipo clínico. Intenta en otro momento del día o con un contexto diferente (quizás quiere hablar de algo concreto). La motivación narrativa (compartir recuerdos) suele funcionar mejor que las sesiones clínicas.",
      en: "Refusal may signal frustration, fatigue, or depression. Do not insist; respect their decision in that moment. Inform the clinical team. Try at a different time of day or with a different context (perhaps they want to talk about something specific). Narrative motivation (sharing memories) often works better than clinical sessions.",
    },
    keywords: {
      es: ["negativa", "rechazar", "negar", "no quiere", "frustración", "negarse"],
      en: ["refuse", "refusal", "rejection", "not want", "frustration", "reject"],
    },
  },
  {
    id: "com-03",
    category: "comunicacion",
    profiles: ["all"],
    priority: 5,
    q: {
      es: "¿Cómo ayudo a calibrar el eye-tracker?",
      en: "How do I help calibrate the eye-tracker?",
    },
    a: {
      es: "Asegúrate de que el paciente esté en una posición cómoda y estable, con la cabeza apoyada. La pantalla debe estar a la altura de los ojos, a unos 50-70 cm. Elimina fuentes de luz directa sobre la cara. Sigue las instrucciones en pantalla y pide al paciente que mire los puntos de calibración sin mover la cabeza. Repite si la precisión es baja.",
      en: "Ensure the patient is in a comfortable, stable position with their head supported. The screen should be at eye level, about 50-70 cm away. Eliminate direct light sources on the face. Follow on-screen instructions and ask the patient to look at calibration points without moving their head. Repeat if accuracy is low.",
    },
    keywords: {
      es: ["calibrar", "calibración", "eye", "tracking", "ojos", "pantalla", "sensor"],
      en: ["calibrate", "calibration", "eye", "tracking", "screen", "sensor"],
    },
  },
  {
    id: "com-04",
    category: "comunicacion",
    profiles: ["all"],
    priority: 6,
    q: {
      es: "¿Qué es el teclado predictivo VoxWell?",
      en: "What is the VoxWell predictive keyboard?",
    },
    a: {
      es: "El teclado predictivo VoxWell sugiere palabras completas con un solo clic o mirada, basándose en el historial del paciente y frases frecuentes. Reduce el esfuerzo motor y la frustración (menos backspaces). Para activarlo, ve a Configuración > Entrada > Teclado Predictivo en la aplicación. Ideal para pacientes con alta tasa de borrado.",
      en: "The VoxWell predictive keyboard suggests complete words with a single click or gaze, based on the patient's history and frequent phrases. It reduces motor effort and frustration (fewer backspaces). To activate, go to Settings > Input > Predictive Keyboard in the app. Ideal for patients with a high backspace rate.",
    },
    keywords: {
      es: ["teclado", "predictivo", "voxwell", "configurar", "activar", "backspace", "borrar"],
      en: ["keyboard", "predictive", "voxwell", "configure", "activate", "backspace", "delete"],
    },
  },

  // ── Fatiga — All ───────────────────────────────────────────────────────

  {
    id: "fat-01",
    category: "fatiga",
    profiles: ["all"],
    priority: 2,
    q: {
      es: "¿Cómo reconozco la fatiga motora en el paciente?",
      en: "How do I recognize motor fatigue in the patient?",
    },
    a: {
      es: "Señales de fatiga motora: movimientos más lentos, errores frecuentes al teclear o mirar, irritabilidad, mirada fija o párpados caídos, respuestas monosilábicas. Si aparecen estos signos, para la actividad y permite descanso. En ELA, la fatiga no se compensa con esfuerzo — el descanso es parte del tratamiento.",
      en: "Signs of motor fatigue: slower movements, frequent typing or gaze errors, irritability, fixed stare or drooping eyelids, monosyllabic responses. If these signs appear, stop the activity and allow rest. In ALS, fatigue cannot be overcome by effort — rest is part of the treatment.",
    },
    keywords: {
      es: ["fatiga", "cansancio", "cansado", "descanso", "reconocer", "señal", "síntoma"],
      en: ["fatigue", "tiredness", "tired", "rest", "recognize", "sign", "symptom"],
    },
  },
  {
    id: "fat-02",
    category: "fatiga",
    profiles: ["all"],
    priority: 3,
    q: {
      es: "¿Cuál es el mejor momento del día para sesiones de comunicación?",
      en: "What is the best time of day for communication sessions?",
    },
    a: {
      es: "Generalmente la mañana, 1-2 horas después de despertar, cuando el paciente tiene más energía. Evita sesiones justo después de comer (la digestión cansa) o por la tarde-noche cuando la fatiga es mayor. Observa el patrón de tu paciente y anota cuándo muestra más energía y disposición.",
      en: "Generally the morning, 1-2 hours after waking, when the patient has the most energy. Avoid sessions right after eating (digestion is tiring) or in the late afternoon/evening when fatigue is greatest. Observe your patient's pattern and note when they show the most energy and willingness.",
    },
    keywords: {
      es: ["momento", "horario", "mañana", "tarde", "noche", "hora", "cuándo"],
      en: ["time", "schedule", "morning", "afternoon", "evening", "when", "best time"],
    },
  },
  {
    id: "fat-03",
    category: "fatiga",
    profiles: ["all"],
    priority: 4,
    q: {
      es: "¿Cómo organizo las actividades para conservar energía?",
      en: "How do I organize activities to conserve energy?",
    },
    a: {
      es: "Prioriza las actividades más importantes para el paciente temprano en el día. Intercala descansos de 20-30 minutos entre tareas. Agrupa actividades en el mismo lugar para evitar desplazamientos innecesarios. Simplifica rutinas (ropa fácil de poner, platos sencillos). Cada tarea que realiza el cuidador libera energía para la comunicación.",
      en: "Prioritize the most important activities for the patient early in the day. Alternate 20-30 minute rest periods between tasks. Group activities in the same place to avoid unnecessary movement. Simplify routines (easy-to-wear clothing, simple meals). Each task done by the caregiver frees energy for communication.",
    },
    keywords: {
      es: ["organizar", "actividad", "energía", "conservar", "rutina", "planificar", "economizar"],
      en: ["organize", "activity", "energy", "conserve", "routine", "plan", "save energy"],
    },
  },
  {
    id: "fat-04",
    category: "fatiga",
    profiles: ["all"],
    priority: 5,
    q: {
      es: "¿Qué señales indican que el paciente está sobresforzándose?",
      en: "What signs indicate the patient is overexerting?",
    },
    a: {
      es: "Señales de sobreesfuerzo: sudoración excesiva, frecuencia cardíaca elevada (más de 100 bpm en reposo), dificultad para hablar, temblores, cambios de humor bruscos. Si aparecen, para toda actividad inmediatamente. Si la frecuencia cardíaca no baja en 10 minutos, llama al equipo médico.",
      en: "Signs of overexertion: excessive sweating, elevated heart rate (over 100 bpm at rest), difficulty speaking, tremors, sudden mood changes. If these appear, stop all activity immediately. If heart rate does not drop within 10 minutes, call the medical team.",
    },
    keywords: {
      es: ["sobresfuerzo", "exceso", "esfuerzo", "límite", "parar", "sudor", "corazón"],
      en: ["overexertion", "excess", "effort", "limit", "stop", "sweat", "heart rate"],
    },
  },

  // ── Emocional — All ────────────────────────────────────────────────────

  {
    id: "emo-01",
    category: "emocional",
    profiles: ["all"],
    priority: 1,
    q: {
      es: "¿Cómo hablo con el paciente sobre la progresión de la enfermedad?",
      en: "How do I talk to the patient about disease progression?",
    },
    a: {
      es: "Sigue el ritmo del paciente — habla de ello solo si él lo inicia. Usa frases abiertas: '¿Quieres contarme cómo te sientes hoy?' Escucha sin interrumpir ni dar soluciones inmediatas. Valida sus emociones: 'Es normal sentirse así.' No minimices ni exageres. Consulta con el psicólogo del equipo para guía personalizada.",
      en: "Follow the patient's lead — talk about it only if they bring it up. Use open phrases: 'Do you want to tell me how you feel today?' Listen without interrupting or offering immediate solutions. Validate their emotions: 'It is normal to feel that way.' Do not minimize or exaggerate. Consult the team psychologist for personalized guidance.",
    },
    keywords: {
      es: ["hablar", "progresión", "enfermedad", "conversación", "emoción", "sentir", "tristeza"],
      en: ["talk", "progression", "disease", "conversation", "emotion", "feel", "sadness"],
    },
  },
  {
    id: "emo-02",
    category: "emocional",
    profiles: ["all"],
    priority: 2,
    q: {
      es: "¿Cómo cuido mi salud mental como cuidador?",
      en: "How do I take care of my own mental health as a caregiver?",
    },
    a: {
      es: "El agotamiento del cuidador es real y frecuente. Busca momentos de descanso aunque sean cortos. Comparte el cuidado con otros familiares si es posible. Únete a grupos de apoyo para cuidadores de ELA — hay presenciales y en línea. Habla con un profesional si sientes ansiedad, tristeza persistente o sensación de no poder más. Cuidarte es parte de cuidar.",
      en: "Caregiver burnout is real and frequent. Find moments of rest, even if brief. Share caregiving with other family members if possible. Join ALS caregiver support groups — available in person and online. Speak to a professional if you feel anxiety, persistent sadness, or overwhelm. Taking care of yourself is part of caregiving.",
    },
    keywords: {
      es: ["cuidador", "salud mental", "descanso", "agotamiento", "apoyo", "estrés", "burnout"],
      en: ["caregiver", "mental health", "rest", "burnout", "support", "stress", "exhaustion"],
    },
  },
  {
    id: "emo-03",
    category: "emocional",
    profiles: ["all"],
    priority: 6,
    q: {
      es: "¿Qué es el duelo anticipatorio y cómo manejarlo?",
      en: "What is anticipatory grief and how to manage it?",
    },
    a: {
      es: "El duelo anticipatorio es el dolor que se siente ante la pérdida esperada. Es normal y puede coexistir con momentos de alegría. No significa que ya hayas 'renunciado'. Habla de ello con el equipo psicológico. Mantener rituales cotidianos y momentos de conexión genuina con el paciente ayuda a ambos. El amor en el presente es lo más valioso.",
      en: "Anticipatory grief is the pain felt in anticipation of an expected loss. It is normal and can coexist with moments of joy. It does not mean you have 'given up.' Speak about it with the psychological team. Maintaining daily rituals and moments of genuine connection with the patient helps both of you. Love in the present is most valuable.",
    },
    keywords: {
      es: ["duelo", "anticipatorio", "pérdida", "dolor", "tristeza", "llorar", "aceptar"],
      en: ["grief", "anticipatory", "loss", "pain", "sadness", "cry", "accept"],
    },
  },
  {
    id: "emo-04",
    category: "emocional",
    profiles: ["all"],
    priority: 7,
    q: {
      es: "¿Hay grupos de apoyo para cuidadores de ELA?",
      en: "Are there support groups for ALS caregivers?",
    },
    a: {
      es: "Sí. En México: Asociación Mexicana de ELA (AMELA) ofrece grupos de apoyo y orientación. También hay grupos en línea en Facebook y WhatsApp. A nivel internacional: la ALS Association (EE.UU.) y la MND Association (Reino Unido) tienen recursos en español. El equipo clínico puede orientarte sobre grupos locales.",
      en: "Yes. In Mexico: Asociación Mexicana de ELA (AMELA) offers support groups and guidance. Online groups are available on Facebook and WhatsApp. Internationally: the ALS Association (USA) and MND Association (UK) have Spanish-language resources. The clinical team can guide you to local groups.",
    },
    keywords: {
      es: ["grupo", "apoyo", "asociación", "amela", "comunidad", "cuidadores"],
      en: ["group", "support", "association", "community", "caregivers", "als association"],
    },
  },
  {
    id: "emo-05",
    category: "emocional",
    profiles: ["all"],
    priority: 8,
    q: {
      es: "¿Cómo reacciono si el paciente muestra tristeza o llanto?",
      en: "How do I respond if the patient shows sadness or crying?",
    },
    a: {
      es: "Simplemente acompaña. No es necesario tener palabras perfectas. Tocar la mano, sentarse cerca o decir 'aquí estoy' tiene más valor que cualquier consejo. No intentes 'animar' forzadamente. El llanto es un canal de comunicación válido. Si la tristeza es profunda o persistente durante varias semanas, informa al equipo clínico — puede ser depresión tratable.",
      en: "Simply be present. You do not need perfect words. Holding their hand, sitting nearby, or saying 'I'm here' is more valuable than any advice. Do not try to forcibly cheer them up. Crying is a valid communication channel. If the sadness is deep or persists for several weeks, inform the clinical team — it may be treatable depression.",
    },
    keywords: {
      es: ["tristeza", "llorar", "llanto", "depresión", "ánimo", "reaccionar", "acompañar"],
      en: ["sadness", "cry", "crying", "depression", "mood", "react", "accompany"],
    },
  },
];

// ── Profile mapping ──────────────────────────────────────────────────────────

export function getElaProfile(tipo: string): ElaProfile {
  const t = tipo.toLowerCase();
  if (t.includes("bulbar") && t.includes("espinal")) return "espinal-bulbar";
  if (t.includes("bulbar")) return "bulbar";
  if (t.includes("espinal")) return "espinal";
  return "all";
}

/** Returns FAQs relevant to the given ELA profile, sorted by priority. */
export function getFaqsForProfile(profile: ElaProfile): FaqEntry[] {
  return FAQ_DB.filter(
    (f) => f.profiles.includes("all") || f.profiles.includes(profile)
  ).sort((a, b) => a.priority - b.priority);
}
