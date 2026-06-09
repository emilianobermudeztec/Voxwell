import { useState, useRef, useEffect } from "react";
import { MessageCircle, ChevronDown, ChevronUp, Send, Bot } from "lucide-react";
import type { ElaProfile, FaqEntry } from "@/data/faqKnowledge";
import { getFaqsForProfile } from "@/data/faqKnowledge";
import { searchFaq } from "@/lib/faqSearch";

interface ChatMessage {
  role: "user" | "bot";
  text: string;
}

interface CaretakerChatbotProps {
  elaProfile: ElaProfile;
  lang: "es" | "en";
  patientName: string;
}

function welcomeMessage(patientName: string, lang: "es" | "en"): string {
  if (lang === "es") {
    return `Hola, soy el Asistente VoxWell. Estoy aquí para responder tus preguntas sobre el cuidado de ${patientName}. Puedes escribir tu pregunta o elegir una de las sugerencias.`;
  }
  return `Hello, I am the VoxWell Assistant. I am here to answer your questions about caring for ${patientName}. You can type your question or choose from the suggestions below.`;
}

function noResultMessage(lang: "es" | "en"): string {
  if (lang === "es") {
    return "No encontré una respuesta exacta para eso. Aquí van algunas preguntas frecuentes que podrían ayudarte:";
  }
  return "I did not find an exact match for that. Here are some frequently asked questions that may help:";
}

export function CaretakerChatbot({ elaProfile, lang, patientName }: CaretakerChatbotProps) {
  const es = lang === "es";
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [initialized, setInitialized] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Quick suggestion FAQs — top 5 for this ELA profile
  const suggestions: FaqEntry[] = getFaqsForProfile(elaProfile).slice(0, 5);

  // Initialize with welcome message when first opened
  useEffect(() => {
    if (open && !initialized) {
      setMessages([{ role: "bot", text: welcomeMessage(patientName, lang) }]);
      setInitialized(true);
    }
  }, [open, initialized, patientName, lang]);

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function sendQuery(query: string) {
    if (!query.trim()) return;

    const userMsg: ChatMessage = { role: "user", text: query };
    const results = searchFaq(query, elaProfile, lang, 1);

    let botText: string;
    if (results.length > 0 && results[0].score > 0) {
      const faq = results[0].faq;
      botText = `**${faq.q[lang]}**\n\n${faq.a[lang]}`;
    } else {
      // Fallback: mention no exact match + show top suggestions inline
      const topFaqs = getFaqsForProfile(elaProfile).slice(0, 3);
      const topList = topFaqs.map((f) => `• ${f.q[lang]}`).join("\n");
      botText = `${noResultMessage(lang)}\n\n${topList}`;
    }

    setMessages((prev) => [
      ...prev,
      userMsg,
      { role: "bot", text: botText },
    ]);
    setInput("");
  }

  function handleSuggestion(faq: FaqEntry) {
    const q = faq.q[lang];
    const a = faq.a[lang];
    setMessages((prev) => [
      ...prev,
      { role: "user", text: q },
      { role: "bot", text: `**${q}**\n\n${a}` },
    ]);
  }

  function renderBotText(text: string) {
    // Bold **text** → <strong>
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) =>
      i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>
    );
  }

  const categoryLabel: Record<string, string> = es
    ? { deglucion: "Deglución", respiracion: "Respiración", comunicacion: "Comunicación", fatiga: "Fatiga", emocional: "Emocional" }
    : { deglucion: "Swallowing", respiracion: "Breathing", comunicacion: "Communication", fatiga: "Fatigue", emocional: "Emotional" };

  const categoryColor: Record<string, string> = {
    deglucion: "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-700",
    respiracion: "bg-sky-100 dark:bg-sky-900/30 text-sky-800 dark:text-sky-200 border-sky-200 dark:border-sky-700",
    comunicacion: "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 border-purple-200 dark:border-purple-700",
    fatiga: "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200 border-orange-200 dark:border-orange-700",
    emocional: "bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-700",
  };

  return (
    <div className="rounded-3xl border-4 border-gray-100 dark:border-orange-900/30 bg-white dark:bg-[#1f1710] shadow-2xl overflow-hidden">
      {/* Header / toggle */}
      <button
        className="w-full flex items-center justify-between px-10 py-8 text-left hover:bg-gray-50 dark:hover:bg-[#2a1e12] transition-colors"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <div className="flex items-center gap-5">
          <div className="bg-orange-100 dark:bg-orange-900/40 p-4 rounded-2xl">
            <MessageCircle className="w-9 h-9 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">
              {es ? "Asistente VoxWell" : "VoxWell Assistant"}
            </h2>
            <p className="text-lg text-gray-500 dark:text-gray-400 mt-1">
              {es ? "Preguntas frecuentes sobre ELA · Sin IA externa" : "ALS frequently asked questions · No external AI"}
            </p>
          </div>
        </div>
        <div className="text-gray-400">
          {open ? <ChevronUp className="w-8 h-8" /> : <ChevronDown className="w-8 h-8" />}
        </div>
      </button>

      {open && (
        <div className="px-6 md:px-10 pb-10 flex flex-col gap-6">
          {/* Quick suggestions */}
          <div>
            <p className="text-lg font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
              {es ? "Preguntas frecuentes" : "Frequent questions"}
            </p>
            <div className="flex flex-wrap gap-3">
              {suggestions.map((faq) => (
                <button
                  key={faq.id}
                  onClick={() => handleSuggestion(faq)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-2xl border-2 text-base md:text-lg font-medium transition-all hover:opacity-80 active:scale-95 ${categoryColor[faq.category]}`}
                >
                  <span className="text-xs font-bold uppercase opacity-70">
                    {categoryLabel[faq.category]}
                  </span>
                  <span className="mx-1 opacity-40">·</span>
                  <span className="leading-snug">{faq.q[lang]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Chat area */}
          <div className="bg-gray-50 dark:bg-[#140f08] rounded-2xl border border-gray-100 dark:border-orange-900/20 overflow-hidden flex flex-col">
            <div className="flex-1 overflow-y-auto max-h-80 p-6 flex flex-col gap-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-3`}
                >
                  {msg.role === "bot" && (
                    <div className="flex-shrink-0 bg-orange-100 dark:bg-orange-900/40 rounded-full p-2 self-start mt-1">
                      <Bot className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] px-6 py-4 rounded-2xl text-lg leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-orange-500 text-white rounded-tr-sm"
                        : "bg-white dark:bg-[#2a1e12] text-gray-800 dark:text-gray-100 border border-gray-100 dark:border-orange-900/20 rounded-tl-sm"
                    }`}
                  >
                    {msg.role === "bot" ? renderBotText(msg.text) : msg.text}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input area */}
            <div className="border-t border-gray-100 dark:border-orange-900/20 p-4 flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendQuery(input)}
                placeholder={es ? "Escribe tu pregunta..." : "Type your question..."}
                className="flex-1 bg-white dark:bg-[#1a1208] border-2 border-gray-200 dark:border-orange-900/30 rounded-2xl px-6 py-4 text-xl text-gray-800 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-orange-400 dark:focus:border-orange-600 transition-colors"
              />
              <button
                onClick={() => sendQuery(input)}
                disabled={!input.trim()}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white rounded-2xl px-6 py-4 transition-all active:scale-95 flex items-center justify-center"
              >
                <Send className="w-7 h-7" />
              </button>
            </div>
          </div>

          {/* Disclaimer */}
          <p className="text-base text-gray-400 dark:text-gray-600 text-center italic px-4">
            {es
              ? "Este asistente ofrece orientación general. Siempre consulta con el equipo médico para decisiones clínicas."
              : "This assistant provides general guidance. Always consult the medical team for clinical decisions."}
          </p>
        </div>
      )}
    </div>
  );
}
