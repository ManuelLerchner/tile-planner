import { useLanguage } from "../i18n/LanguageProvider";
import { Tools } from "../types/InteractMode";

export default function HelpModal({
  setShowHelp,
}: {
  setShowHelp: (show: boolean) => void;
}) {
  const { t } = useLanguage();
  const { help } = t;

  const Terms = ({ title, terms }: { title: string; terms: string[][] }) => (
    <section className="mt-6">
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <dl className="text-sm flex flex-col gap-2">
        {terms.map(([term, text]) => (
          <div key={term}>
            <dt className="inline font-semibold">{term}: </dt>
            <dd className="inline text-slate-300">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={() => setShowHelp(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.editor.help}
        className="relative bg-slate-800 text-white rounded-xl p-6 w-full max-w-2xl max-h-full overflow-y-auto shadow-2xl border border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          aria-label="×"
          className="absolute top-4 right-5 text-2xl leading-none text-slate-300 hover:text-white"
          onClick={() => setShowHelp(false)}
        >
          ×
        </button>
        <h3 className="text-lg font-semibold mb-3">{help.tools}</h3>
        <div className="flex flex-col gap-3">
          {Tools.map((tool) => (
            <div key={tool.name} className="flex gap-3 items-start text-sm">
              <tool.icon className="text-teal-400" fontSize="small" />
              <p>
                <span className="font-semibold">
                  {t.editor.tools[tool.name]}:{" "}
                </span>
                <span className="text-slate-300">
                  {help.toolTexts[tool.name]}
                </span>
              </p>
            </div>
          ))}
        </div>
        <Terms title={help.shortcuts} terms={help.shortcutTexts} />
        <Terms title={help.settings} terms={help.settingTexts} />
        <Terms title={help.area} terms={help.areaTexts} />
        <Terms title={help.export} terms={help.exportTexts} />
      </div>
    </div>
  );
}
