import { useLanguage } from "../i18n/LanguageProvider";

export default function LanguageSwitch({ className = "" }) {
  const { language, setLanguage } = useLanguage();
  const other = language === "en" ? "de" : "en";
  return (
    <button
      lang={other}
      className={"text-sm text-slate-300 hover:text-white " + className}
      onClick={() => setLanguage(other)}
    >
      {other === "de" ? "Deutsch" : "English"}
    </button>
  );
}
