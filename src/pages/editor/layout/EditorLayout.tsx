import React from "react";
import { InteractTool } from "../../../types/InteractMode";
import { MarkerMode } from "../../../types/MarkerMode";
import { Plan } from "../../../types/Plan";
import BottomBar from "./BottomBar";
import SideNav from "./SideNav";
import TopBar from "./TopBar";

export default function EditorLayout({
  interactTool,
  setInteractTool,
  drawLength,
  setDrawLength,
  plan,
  onPlanChange,
  markerMode,
  setMarkerMode,
  readOnly,
  header,
  banner,
  sidePanel,
  children,
  ...topBar
}: {
  interactTool: InteractTool;
  setInteractTool: (tool: InteractTool) => void;
  drawLength: number;
  setDrawLength: React.Dispatch<React.SetStateAction<number>>;
  plan: Plan;
  onPlanChange: (change: Partial<Plan>) => void;
  markerMode: MarkerMode;
  setMarkerMode: React.Dispatch<React.SetStateAction<MarkerMode>>;
  /** Hides everything that changes the plan. */
  readOnly: boolean;
  header?: React.ReactNode;
  banner?: React.ReactNode;
  sidePanel?: React.ReactNode;
  children: React.ReactNode;
} & Omit<React.ComponentProps<typeof TopBar>, "showSiteLinks" | "readOnly">) {
  return (
    <div className="flex flex-col h-[100dvh]">
      {header}
      <div className="flex flex-col-reverse md:flex-row flex-1 min-h-0">
        {!readOnly && (
          <SideNav
            currentTool={interactTool}
            setInteractTool={setInteractTool}
            showLogo={!header}
          />
        )}
        <div className="flex flex-col flex-1 min-w-0 min-h-0">
          {banner}
          <TopBar showSiteLinks={!header} readOnly={readOnly} {...topBar} />
          <div className="flex flex-col md:flex-row flex-1 min-h-0">
            <main className="relative bg-slate-900 flex-1 min-w-0 min-h-0 overflow-hidden">
              {children}
            </main>
            {sidePanel}
          </div>
          {!readOnly && (
            <BottomBar
              drawLength={drawLength}
              setDrawLength={setDrawLength}
              plan={plan}
              onPlanChange={onPlanChange}
              markerMode={markerMode}
              setMarkerMode={setMarkerMode}
            />
          )}
        </div>
      </div>
    </div>
  );
}
