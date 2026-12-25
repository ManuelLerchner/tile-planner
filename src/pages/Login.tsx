import { useLanguage } from "../i18n/LanguageProvider";
import LanguageSwitch from "../components/LanguageSwitch";
import { useAuth } from "../hooks/useAuth";
import { usePageMeta } from "../hooks/usePageMeta";

export default function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  usePageMeta({ title: t.login.pageTitle });

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 bg-slate-800 rounded-2xl p-10 w-full max-w-sm shadow-2xl border border-slate-700">
        <div className="flex items-center gap-3 mb-8">
          <div className="grid grid-cols-2 gap-1">
            <div className="w-3 h-3 bg-teal-400 rounded-sm" />
            <div className="w-3 h-3 bg-teal-400/40 rounded-sm" />
            <div className="w-3 h-3 bg-teal-400/40 rounded-sm" />
            <div className="w-3 h-3 bg-teal-400 rounded-sm" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">
            TilePlanner
          </span>
        </div>

        <h1 className="text-xl font-semibold text-white mb-1">
          {t.login.title}
        </h1>
        <p className="text-slate-400 text-sm mb-8">
          {t.login.text}
        </p>

        <button
          onClick={login}
          className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-800 font-semibold py-3 px-4 rounded-xl transition-all duration-150 hover:shadow-lg active:scale-[98%] cursor-pointer"
        >
          <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 48 48">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>
          {t.login.google}
        </button>
        <LanguageSwitch className="mt-6" />
      </div>
    </div>
  );
}
