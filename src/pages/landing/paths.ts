import { DEFAULT_LANGUAGE, Language } from "../../i18n/LanguageProvider";

/** The landing page has one URL per language so that both can be indexed. */
export const PATHS: Record<Language, string> = {
  de: "/",
  en: "/en/tile-planner",
};

/**
 * Router state for links that lead here on purpose. Without it, signed-in
 * users go to their projects, which is also where a login has to end up.
 */
export const STAY = { stay: true };

export const ALTERNATES = { ...PATHS, "x-default": PATHS[DEFAULT_LANGUAGE] };
