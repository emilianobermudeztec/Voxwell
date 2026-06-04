import { Moon, Sun } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

interface AppControlsProps {
  dark?: boolean;
}

export function AppControls({ dark = true }: AppControlsProps) {
  const { theme, toggleTheme, lang, toggleLang } = useApp();

  const base = dark
    ? "text-gray-400 hover:text-white hover:bg-gray-800"
    : "text-gray-500 hover:text-gray-900 hover:bg-gray-100";

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={toggleLang}
        data-testid="button-toggle-lang"
        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${base}`}
        title={lang === "es" ? "Switch to English" : "Cambiar a Español"}
      >
        {lang === "es" ? "EN" : "ES"}
      </button>
      <button
        onClick={toggleTheme}
        data-testid="button-toggle-theme"
        className={`p-2 rounded-lg transition-colors ${base}`}
        title={theme === "dark" ? "Light mode" : "Dark mode"}
      >
        {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    </div>
  );
}
