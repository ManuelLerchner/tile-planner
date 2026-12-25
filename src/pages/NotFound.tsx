import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageProvider";
import { useAuth } from "../hooks/useAuth";
import { usePageMeta } from "../hooks/usePageMeta";

const MISSING_TILE = 7;

export default function NotFound() {
  const { user } = useAuth();
  const { t } = useLanguage();
  usePageMeta({ title: t.notFound.pageTitle });

  return (
    <main className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center text-center px-6">
      <div className="grid grid-cols-5 gap-1.5 mb-10" aria-hidden="true">
        {Array.from({ length: 15 }, (_, i) => (
          <div
            key={i}
            className={
              "w-14 h-14 rounded-sm flex items-center justify-center font-bold " +
              (i === MISSING_TILE
                ? "border-2 border-dashed border-slate-500 text-slate-300"
                : i % 2 === 0
                ? "bg-teal-500"
                : "bg-teal-700")
            }
          >
            {i === MISSING_TILE && "404"}
          </div>
        ))}
      </div>
      <h1 className="text-3xl font-bold mb-3">{t.notFound.title}</h1>
      <p className="text-slate-300 mb-8">
        {t.notFound.text}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to={user ? "/dashboard" : "/"}
          className="px-5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 font-semibold transition-colors"
        >
          {user ? t.notFound.projects : t.notFound.home}
        </Link>
        <Link
          to="/demo"
          className="px-5 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 font-semibold transition-colors"
        >
          {t.notFound.demo}
        </Link>
      </div>
    </main>
  );
}
