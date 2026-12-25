import { ReactNode, useState } from "react";
import { useLanguage } from "../../../i18n/LanguageProvider";
import { CutPlan, tileNeed, withSpare } from "../TilePlanner/layout/cutPlan";

function CutListTable({ plan }: { plan: CutPlan }) {
  const { language, t } = useLanguage();
  const cm = (value: number) => value.toLocaleString(language);
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left opacity-70">
          <th className="font-medium py-1">{t.cutPlan.cut}</th>
          <th className="font-medium">{t.cutPlan.size}</th>
          <th className="font-medium text-right">{t.cutPlan.pieces}</th>
        </tr>
      </thead>
      <tbody>
        {plan.groups.map((group) => (
          <tr key={group.label} className="border-t border-slate-500/30">
            <td className="py-1 font-semibold">{group.label}</td>
            <td className={group.narrow ? "text-red-400" : ""}>
              {cm(group.width)} × {cm(group.height)}
              {!group.rectangular && ` ${t.cutPlan.shaped}`}
              {group.narrow && ` ${t.cutPlan.narrow}`}
            </td>
            <td className="text-right">{group.pieces.length}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function CutPlanPanel({
  plan,
  need,
  tooManyTiles,
  narrowLimit,
  setNarrowLimit,
  onOptimize,
}: {
  plan: CutPlan;
  need: ReturnType<typeof tileNeed>;
  tooManyTiles: boolean;
  narrowLimit: number;
  setNarrowLimit: (limit: number) => void;
  onOptimize?: () => void;
}) {
  const [optimizing, setOptimizing] = useState(false);
  const { language, t } = useLanguage();
  const empty = plan.tilesWithoutReuse === 0;

  const optimize = () => {
    setOptimizing(true);
    // Lets the button repaint before the search blocks the main thread.
    setTimeout(() => {
      onOptimize?.();
      setOptimizing(false);
    }, 30);
  };

  const amount = ({ squareMeters, tiles }: typeof need.net) => {
    const number = (value: number) =>
      value.toLocaleString(language, { maximumFractionDigits: 1 });
    return t.cutPlan.amount(number(squareMeters), number(tiles));
  };

  const Row = ({ label, value }: { label: string; value: ReactNode }) => (
    <div className="flex justify-between py-0.5">
      <span className="text-slate-300">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );

  return (
    <aside className="h-2/5 md:h-auto md:w-72 flex-shrink-0 bg-slate-800 border-t md:border-t-0 md:border-l border-slate-700 text-white p-4 overflow-y-auto text-sm">
      <h2 className="text-base font-semibold mb-3">{t.cutPlan.title}</h2>

      {tooManyTiles && (
        <p className="text-amber-300">
          {t.cutPlan.tooManyTiles}
        </p>
      )}
      {empty && !tooManyTiles && (
        <p className="text-slate-300">{t.cutPlan.empty}</p>
      )}

      {!empty && (
        <>
          <div className="bg-slate-900/60 rounded-lg p-3 mb-3">
            <div className="text-slate-300">{t.cutPlan.toBuy}</div>
            <div className="text-3xl font-bold text-teal-400">
              {withSpare(plan.tilesWithReuse)}
            </div>
            <div className="text-slate-400 text-xs">
              {t.cutPlan.reuse(plan.tilesWithReuse)}
            </div>
          </div>

          <Row label={t.cutPlan.fullTiles} value={plan.fullTiles} />
          <Row label={t.cutPlan.cutPieces} value={plan.cutPieces} />
          <Row label={t.cutPlan.narrowCuts} value={plan.narrowPieces} />
          <Row label={t.cutPlan.net} value={amount(need.net)} />
          <Row label={t.cutPlan.gross} value={amount(need.gross)} />

          <label className="flex items-center justify-between my-3">
            <span className="text-slate-300">{t.cutPlan.narrowLimit}</span>
            <span>
              <input
                type="number"
                min={0}
                className="bg-slate-700 border border-slate-600 rounded-lg px-2 py-1 w-16 text-center mr-1"
                value={narrowLimit}
                onChange={(e) =>
                  setNarrowLimit(Math.max(0, parseFloat(e.target.value) || 0))
                }
              />
              cm
            </span>
          </label>

          {onOptimize && (
            <button
              className="w-full px-4 py-2 mb-4 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-60 font-medium transition-colors"
              onClick={optimize}
              disabled={optimizing}
            >
              {optimizing ? t.cutPlan.optimizing : t.cutPlan.optimize}
            </button>
          )}

          <CutListTable plan={plan} />
          <p className="text-slate-400 text-xs mt-3">
            {t.cutPlan.note}
          </p>
        </>
      )}
    </aside>
  );
}
