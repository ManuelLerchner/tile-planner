import GitHubIcon from "@mui/icons-material/GitHub";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageProvider";
import { useAuth } from "../hooks/useAuth";
import { useIsAdmin } from "../hooks/useIsAdmin";
import { PATHS, STAY } from "../pages/landing/paths";
import LanguageSwitch from "./LanguageSwitch";

const REPOSITORY = "https://github.com/ManuelLerchner/tile-planner";

/** The bar of all pages, except in the editor of a stored project. */
export default function TopBar({ page }: { page: "landing" | "dashboard" | "demo" }) {
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const admin = useIsAdmin();
  const other = language === "en" ? "de" : "en";

  return (
    <header className="bg-slate-800 flex justify-between items-center gap-4 px-4 sm:px-6 h-14 border-b border-slate-700 shadow-md flex-shrink-0">
      <Link
        to={user ? "/dashboard" : PATHS[language]}
        aria-label={`TilePlanner: ${
          user ? t.notFound.projects : t.dashboard.homepage
        }`}
        className="flex items-center gap-2.5 rounded-lg hover:opacity-80 transition-opacity"
      >
        <div className="grid grid-cols-2 gap-[3px]">
          <div className="w-2 h-2 bg-teal-400 rounded-[2px]" />
          <div className="w-2 h-2 bg-teal-400/40 rounded-[2px]" />
          <div className="w-2 h-2 bg-teal-400/40 rounded-[2px]" />
          <div className="w-2 h-2 bg-teal-400 rounded-[2px]" />
        </div>
        <span className="hidden sm:inline text-lg font-bold text-white tracking-tight">
          TilePlanner
        </span>
      </Link>

      <div className="flex items-center gap-3 sm:gap-6 text-sm text-slate-300 whitespace-nowrap">
        <nav className="flex items-center gap-3 sm:gap-6">
          {/* The logo leads signed-in users to their projects. */}
          {user && page !== "landing" && (
            <Link
              to={PATHS[language]}
              state={STAY}
              className="hover:text-white"
            >
              {t.dashboard.homepage}
            </Link>
          )}
          {user && page === "landing" && (
            <Link to="/dashboard" className="hover:text-white">
              {t.notFound.projects}
            </Link>
          )}
          {admin && (
            <Link to="/admin" className="hover:text-white">
              {t.admin.link}
            </Link>
          )}
          {page !== "demo" && (
            <Link to="/demo" className="hover:text-white">
              {t.dashboard.demo}
            </Link>
          )}
          {page === "landing" ? (
            // A real link, so that search engines find the other language.
            <Link
              to={PATHS[other]}
              state={STAY}
              hrefLang={other}
              lang={other}
              onClick={() => setLanguage(other)}
              className="hover:text-white"
            >
              {other === "de" ? "Deutsch" : "English"}
            </Link>
          ) : (
            <LanguageSwitch />
          )}
          <a
            href={REPOSITORY}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
            className="hover:text-white"
          >
            <GitHubIcon fontSize="small" />
          </a>
        </nav>
        {user ? (
          <UserMenu />
        ) : (
          <Link
            to="/auth/login"
            className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-medium transition-colors"
          >
            {t.landing.signIn}
          </Link>
        )}
      </div>
    </header>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        className="flex items-center gap-2.5 rounded-full hover:bg-slate-700 py-1 px-2 transition-colors cursor-pointer"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="text-slate-300 text-sm hidden sm:block">
          {user.user_metadata.full_name}
        </span>
        <img
          src={user.user_metadata.avatar_url}
          alt="avatar"
          className="w-8 h-8 rounded-full ring-2 ring-slate-600"
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <p className="text-white text-sm font-medium truncate">
              {user.user_metadata.full_name}
            </p>
            <p className="text-slate-400 text-xs truncate">{user.email}</p>
          </div>
          <button
            onClick={logout}
            className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
          >
            {t.dashboard.signOut}
          </button>
        </div>
      )}
    </div>
  );
}
