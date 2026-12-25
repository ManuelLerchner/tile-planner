import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { de } from "./de";
import { en, Translation } from "./en";

export const TRANSLATIONS = { en, de };
export type Language = keyof typeof TRANSLATIONS;

const STORAGE_KEY = "tile-planner-language";

export const DEFAULT_LANGUAGE: Language = "de";

export const preferredLanguage = (stored: string | null): Language =>
  stored === "en" || stored === "de" ? stored : DEFAULT_LANGUAGE;

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translation;
}>({
  language: DEFAULT_LANGUAGE,
  setLanguage: () => {},
  t: TRANSLATIONS[DEFAULT_LANGUAGE],
});

export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setState] = useState(() => preferredLanguage(readStored()));

  const setLanguage = useCallback((next: Language) => {
    setState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private browsing may block storage; the choice then lasts one visit.
    }
  }, []);

  const value = useMemo(
    () => ({ language, setLanguage, t: TRANSLATIONS[language] }),
    [language, setLanguage]
  );
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
