import { createContext, useContext, useEffect, useState } from "react";

export type Theme = "dark" | "light";
export type Lang = "es" | "en";

interface AppContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem("vxs-theme");
    return (saved === "light" || saved === "dark") ? saved : "dark";
  });

  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem("vxs-lang");
    return (saved === "en" || saved === "es") ? saved : "es";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("vxs-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("vxs-lang", lang);
  }, [lang]);

  const setTheme = (t: Theme) => setThemeState(t);
  const toggleTheme = () => setThemeState(t => t === "dark" ? "light" : "dark");
  const setLang = (l: Lang) => setLangState(l);
  const toggleLang = () => setLangState(l => l === "es" ? "en" : "es");

  return (
    <AppContext.Provider value={{ theme, setTheme, toggleTheme, lang, setLang, toggleLang }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
