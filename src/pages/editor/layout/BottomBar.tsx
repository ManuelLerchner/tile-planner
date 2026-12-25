import React from "react";
import { useLanguage } from "../../../i18n/LanguageProvider";
import { Plan } from "../../../types/Plan";
import { TileMode } from "../../../types/TileMode";
import { MarkerMode } from "../../../types/MarkerMode";

const inputCls =
  "bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-500";

export default function BottomBar({
  drawLength,
  setDrawLength,
  plan: { tileDims, tileMode, grout },
  onPlanChange,
  markerMode,
  setMarkerMode,
}: {
  drawLength: number;
  setDrawLength: React.Dispatch<React.SetStateAction<number>>;
  plan: Plan;
  onPlanChange: (change: Partial<Plan>) => void;
  markerMode: MarkerMode;
  setMarkerMode: React.Dispatch<React.SetStateAction<MarkerMode>>;
}) {
  const { t } = useLanguage();
  return (
    <div className="bg-slate-800 border-t border-slate-700 text-white px-3 md:px-6 py-2 md:py-3 flex md:flex-wrap gap-4 items-center justify-between flex-shrink-0 overflow-x-auto whitespace-nowrap">
      <div className="flex flex-shrink-0 md:flex-shrink md:flex-wrap gap-2 items-center">
        <label htmlFor="marker_mode" className="text-sm font-semibold text-slate-300 mr-1">
          {t.editor.markerMode}
        </label>
        <select
          id="marker_mode"
          className={inputCls + " w-36"}
          value={markerMode}
          onChange={(e) => setMarkerMode(e.target.value as MarkerMode)}
        >
          <option value="Free">{t.editor.markerModes.Free}</option>
          <option value="Ortho">{t.editor.markerModes.Ortho}</option>
        </select>

        {markerMode === "Ortho" && (
          <>
            <input
              type="number"
              className={inputCls + " w-24"}
              value={drawLength}
              onChange={(e) => setDrawLength(parseFloat(e.target.value))}
            />
            <span className="text-sm text-slate-300">cm</span>
          </>
        )}
      </div>

      <div className="flex flex-shrink-0 md:flex-shrink md:flex-wrap gap-2 items-center">
        <label className="text-sm font-semibold text-slate-300 mr-1">
          {t.editor.tile}
        </label>
        <input
          type="number"
          className={inputCls + " w-20"}
          value={tileDims[0]}
          onChange={(e) =>
            onPlanChange({
              tileDims: [parseFloat(e.target.value), tileDims[1]],
            })
          }
        />
        <span className="text-slate-400">×</span>
        <input
          type="number"
          className={inputCls + " w-20"}
          value={tileDims[1]}
          onChange={(e) =>
            onPlanChange({
              tileDims: [tileDims[0], parseFloat(e.target.value)],
            })
          }
        />
        <span className="text-sm text-slate-300 mr-2">cm</span>
        <label
          htmlFor="grout"
          className="text-sm font-semibold text-slate-300 mr-1"
        >
          {t.editor.joint}
        </label>
        <input
          id="grout"
          type="number"
          min={0}
          step={0.1}
          className={inputCls + " w-20"}
          value={grout}
          onChange={(e) =>
            onPlanChange({
              grout: Math.max(0, parseFloat(e.target.value) || 0),
            })
          }
        />
        <span className="text-sm text-slate-300 mr-2">cm</span>
        <select
          className={inputCls + " w-44"}
          value={tileMode}
          onChange={(e) =>
            onPlanChange({ tileMode: e.target.value as TileMode })
          }
        >
          <option value="Straight">{t.editor.patterns.Straight}</option>
          <option value="Interlaced 1">
            {t.editor.patterns["Interlaced 1"]}
          </option>
          <option value="Interlaced 2">
            {t.editor.patterns["Interlaced 2"]}
          </option>
          <option value="Wild">{t.editor.patterns.Wild}</option>
          <option value="Diagonal">{t.editor.patterns.Diagonal}</option>
        </select>
      </div>
    </div>
  );
}
