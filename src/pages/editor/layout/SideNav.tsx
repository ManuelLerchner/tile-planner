import React from "react";
import { useLanguage } from "../../../i18n/LanguageProvider";
import { InteractTool, Tools } from "../../../types/InteractMode";
import { useNavigate } from "react-router-dom";

export default function SideNav({
  setInteractTool,
  currentTool,
  showLogo,
}: {
  setInteractTool: (tool: InteractTool) => void;
  currentTool: InteractTool;
  showLogo: boolean;
}) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="md:w-44 bg-slate-800 border-t md:border-t-0 md:border-r border-slate-700 text-white z-40 shadow-2xl flex flex-col flex-shrink-0">
      {showLogo && (
        <div
          className="h-16 border-b border-slate-700 hidden md:flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-700 transition-colors flex-shrink-0"
          onClick={() => navigate("/")}
        >
          <div className="grid grid-cols-2 gap-[3px]">
            <div className="w-2 h-2 bg-teal-400 rounded-[2px]" />
            <div className="w-2 h-2 bg-teal-400/40 rounded-[2px]" />
            <div className="w-2 h-2 bg-teal-400/40 rounded-[2px]" />
            <div className="w-2 h-2 bg-teal-400 rounded-[2px]" />
          </div>
          <h1 className="text-base font-bold tracking-tight">Tile Planner</h1>
        </div>
      )}

      <ul className="flex justify-between md:justify-start md:flex-col gap-0 md:gap-1 p-1 md:p-3 overflow-x-auto md:mt-2">
        {Tools.map((mode) => (
          <li
            key={mode.name}
            className={`flex flex-col md:flex-row flex-1 md:flex-none items-center gap-0.5 md:gap-3 px-0.5 md:px-3 py-1.5 md:py-2.5 rounded-lg cursor-pointer font-semibold text-[10px] md:text-sm transition-all ${
              mode.name === currentTool.name
                ? "bg-slate-700 text-teal-400"
                : "text-slate-300 hover:bg-slate-700 hover:text-white"
            }`}
            onClick={() => setInteractTool(mode)}
          >
            <mode.icon fontSize="small" />
            {t.editor.tools[mode.name]}
          </li>
        ))}
      </ul>
    </div>
  );
}
