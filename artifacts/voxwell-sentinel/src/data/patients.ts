import type { ClinicalSession } from "@workspace/api-client-react";

export const PATIENT_KEY_TO_ID: Record<string, string> = {
  carlos: "PT-001",
  elena: "PT-002",
  sofia: "PT-003",
  control: "PT-004",
};

export const PATIENT_ID_TO_KEY: Record<string, string> = {
  "PT-001": "carlos",
  "PT-002": "elena",
  "PT-003": "sofia",
  "PT-004": "control",
};

export type DashboardType = "pulmonology" | "gastro" | "neuro" | "baseline";

export interface PatientStatic {
  id: string;
  name: string;
  tipo: string;
  metodo: string;
  avatarColor: "blue" | "teal" | "purple" | "gray";
  dashboardType: DashboardType;
  dashboardTitle: string;
  dashboardDesc: string;
  ocean: {
    openness: number;
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    neuroticism: number;
  };
  dialogues: { ts: string; text: string; inference: string }[];
}

export const PATIENTS: Record<string, PatientStatic> = {
  carlos: {
    id: "PT-001",
    name: "Carlos A.",
    tipo: "ELA Espinal",
    metodo: "Tecleo",
    avatarColor: "blue",
    dashboardType: "pulmonology",
    dashboardTitle: "Dashboard Neumología",
    dashboardDesc:
      "IKD_ms (fatiga motriz) vs FVC_Percent (capacidad pulmonar) — doble eje temporal",
    ocean: {
      openness: 68,
      conscientiousness: 72,
      extraversion: 45,
      agreeableness: 80,
      neuroticism: 55,
    },
    dialogues: [
      {
        ts: "2024-06-23 19:32",
        text: "Hoy me cansé más rápido que ayer. No quiero preocupar a mi familia.",
        inference: "Alta Agreeableness + Fatiga",
      },
      {
        ts: "2024-06-21 17:58",
        text: "Intento seguir mis rutinas pero cada día cuesta más.",
        inference: "Alta Conscientiousness + Estrés",
      },
    ],
  },
  elena: {
    id: "PT-002",
    name: "Elena M.",
    tipo: "ELA Bulbar",
    metodo: "Eye-Tracking",
    avatarColor: "teal",
    dashboardType: "gastro",
    dashboardTitle: "Dashboard Gastroenterología",
    dashboardDesc:
      "Swallow_Efficiency + Dwell_Time_ms — degradación deglución y carga cognitiva",
    ocean: {
      openness: 75,
      conscientiousness: 60,
      extraversion: 35,
      agreeableness: 90,
      neuroticism: 70,
    },
    dialogues: [
      {
        ts: "2024-06-21 17:45",
        text: "Me cuesta hablar con mi familia sobre lo que siento. Prefiero escribirlo.",
        inference: "Alta Agreeableness + Introversión",
      },
      {
        ts: "2024-06-16 17:19",
        text: "Hoy el dispositivo respondió mejor. Me sentí escuchada.",
        inference: "Autoeficacia + Apertura",
      },
    ],
  },
  sofia: {
    id: "PT-003",
    name: "Sofía R.",
    tipo: "ELA Inicial",
    metodo: "Eye-Tracking RealEye",
    avatarColor: "purple",
    dashboardType: "neuro",
    dashboardTitle: "Dashboard Neurocognitivo",
    dashboardDesc:
      "Neurocognitiva_Score vs Backspace_Rate — capacidad mental preservada vs frustración cognitiva",
    ocean: {
      openness: 85,
      conscientiousness: 70,
      extraversion: 60,
      agreeableness: 65,
      neuroticism: 45,
    },
    dialogues: [
      {
        ts: "2024-06-23 17:43",
        text: "A veces la pantalla no me entiende y me desespero. Pero sé que es la luz.",
        inference: "Baja Neuroticism + Racionalización",
      },
      {
        ts: "2024-06-21 14:27",
        text: "Hoy encontré una nueva forma de decir lo que pienso. Me siento bien.",
        inference: "Alta Openness + Autoeficacia",
      },
    ],
  },
  control: {
    id: "PT-004",
    name: "Paciente Control",
    tipo: "Control Ambulatorio",
    metodo: "Tecleo",
    avatarColor: "gray",
    dashboardType: "baseline",
    dashboardTitle: "Dashboard Control — Línea Base",
    dashboardDesc:
      "BPM estables · IKD nominal · FVC normal · Validación de umbrales de alerta",
    ocean: {
      openness: 60,
      conscientiousness: 75,
      extraversion: 65,
      agreeableness: 70,
      neuroticism: 30,
    },
    dialogues: [
      {
        ts: "2024-04-23 20:57",
        text: "Me siento bien hoy. Tomé mi medicación a tiempo.",
        inference: "Alta Conscientiousness + Estabilidad",
      },
    ],
  },
};

export type PatientKey = keyof typeof PATIENTS;

export function bannerFromStatus(status: string): "red" | "yellow" | "green" {
  if (status === "Crítico") return "red";
  if (status === "Alerta") return "yellow";
  return "green";
}

export interface Signal {
  icon: string;
  text: string;
}

export function deriveSignals(
  lastSession: ClinicalSession | undefined,
  lang: "es" | "en",
): Signal[] {
  if (!lastSession) return [];
  const signals: Signal[] = [];
  const es = lang === "es";

  if (lastSession.bpmPromedio !== undefined) {
    if (lastSession.bpmPromedio > 100) {
      signals.push({
        icon: "heart",
        text: es
          ? `Su corazón está latiendo más rápido — ${lastSession.bpmPromedio.toFixed(0)} bpm (señal de estrés)`
          : `Heart rate elevated — ${lastSession.bpmPromedio.toFixed(0)} bpm (stress signal)`,
      });
    } else {
      signals.push({
        icon: "heart",
        text: es
          ? `Ritmo cardíaco normal — ${lastSession.bpmPromedio.toFixed(0)} bpm`
          : `Normal heart rate — ${lastSession.bpmPromedio.toFixed(0)} bpm`,
      });
    }
  }

  if (lastSession.ikdMs !== undefined) {
    if (lastSession.ikdMs > 500) {
      signals.push({
        icon: "keyboard",
        text: es
          ? `Tardando más de lo normal para escribir — ${lastSession.ikdMs.toFixed(0)} ms entre teclas`
          : `Typing slower than usual — ${lastSession.ikdMs.toFixed(0)} ms between keys`,
      });
    } else {
      signals.push({
        icon: "keyboard",
        text: es
          ? `Escribiendo a velocidad habitual — ${lastSession.ikdMs.toFixed(0)} ms`
          : `Typing at normal speed — ${lastSession.ikdMs.toFixed(0)} ms`,
      });
    }
  }

  if (lastSession.fvcPercent !== undefined) {
    if (lastSession.fvcPercent < 60) {
      signals.push({
        icon: "wind",
        text: es
          ? `Capacidad respiratoria por debajo de lo ideal — ${lastSession.fvcPercent.toFixed(0)}%`
          : `Breathing capacity below ideal — ${lastSession.fvcPercent.toFixed(0)}%`,
      });
    } else {
      signals.push({
        icon: "wind",
        text: es
          ? `Respiración dentro del rango normal — ${lastSession.fvcPercent.toFixed(0)}%`
          : `Breathing within normal range — ${lastSession.fvcPercent.toFixed(0)}%`,
      });
    }
  }

  if (lastSession.swallowEfficiency !== undefined) {
    if (lastSession.swallowEfficiency < 50) {
      signals.push({
        icon: "droplets",
        text: es
          ? `Dificultad para tragar hoy — eficiencia ${lastSession.swallowEfficiency.toFixed(0)}%`
          : `Swallowing difficulty today — ${lastSession.swallowEfficiency.toFixed(0)}%`,
      });
      signals.push({
        icon: "utensils",
        text: es
          ? "Solo alimentos muy suaves y espesos — nada sólido ni líquido sin espesante"
          : "Only soft/thick foods — no solids or unthickened liquids",
      });
    } else {
      signals.push({
        icon: "droplets",
        text: es
          ? `Deglución en parámetros aceptables — ${lastSession.swallowEfficiency.toFixed(0)}%`
          : `Swallowing within acceptable range — ${lastSession.swallowEfficiency.toFixed(0)}%`,
      });
    }
  }

  if (lastSession.dwellTimeMs !== undefined) {
    if (lastSession.dwellTimeMs > 2000) {
      signals.push({
        icon: "eye",
        text: es
          ? `Cansancio visual extremo — pausas de ${lastSession.dwellTimeMs.toFixed(0)} ms`
          : `Extreme visual fatigue — ${lastSession.dwellTimeMs.toFixed(0)} ms dwell time`,
      });
    } else if (lastSession.dwellTimeMs > 1500) {
      signals.push({
        icon: "eye",
        text: es
          ? `Tiempo de fijación elevado — ${lastSession.dwellTimeMs.toFixed(0)} ms`
          : `Elevated dwell time — ${lastSession.dwellTimeMs.toFixed(0)} ms`,
      });
    } else {
      signals.push({
        icon: "eye",
        text: es
          ? `Eye-tracking respondiendo bien — ${lastSession.dwellTimeMs.toFixed(0)} ms`
          : `Eye-tracking responding well — ${lastSession.dwellTimeMs.toFixed(0)} ms`,
      });
    }
  }

  if (lastSession.backspaceRate !== undefined) {
    if (lastSession.backspaceRate > 25) {
      signals.push({
        icon: "refresh-cw",
        text: es
          ? `Borrando más de lo normal — tasa ${lastSession.backspaceRate.toFixed(0)}% (posible frustración)`
          : `Erasing more than usual — ${lastSession.backspaceRate.toFixed(0)}% rate`,
      });
    } else {
      signals.push({
        icon: "smile",
        text: es
          ? `Control del dispositivo bueno — backspace ${lastSession.backspaceRate.toFixed(0)}%`
          : `Good device control — ${lastSession.backspaceRate.toFixed(0)}% backspace rate`,
      });
    }
  }

  return signals;
}

export function formatSessionDate(ts: string): string {
  const d = new Date(ts.replace(" ", "T"));
  if (isNaN(d.getTime())) return ts.slice(0, 10);
  return d.toLocaleDateString("es-MX", { month: "short", day: "numeric" });
}

export function timeAgo(isoStr: string, lang: "es" | "en"): string {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return lang === "es" ? "ahora mismo" : "just now";
  if (mins < 60)
    return lang === "es" ? `hace ${mins} min` : `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)
    return lang === "es" ? `hace ${hrs} h` : `${hrs} h ago`;
  const days = Math.floor(hrs / 24);
  return lang === "es" ? `hace ${days} d` : `${days} d ago`;
}
