import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ReactP5Wrapper } from "react-p5-wrapper";
import { useReactToPrint } from "react-to-print";
import HelpModal from "../../components/HelpModal";
import { InteractTool, Tools } from "../../types/InteractMode";
import { MarkerMode } from "../../types/MarkerMode";
import { Plan } from "../../types/Plan";
import { roomsFromMesh } from "./TilePlanner/data/rooms";
import { computeCutPlan, tileNeed } from "./TilePlanner/layout/cutPlan";
import { computeLayout } from "./TilePlanner/layout/layout";
import { findBestOffset } from "./TilePlanner/layout/optimize";
import { TilePlanner } from "./TilePlanner/TilePlanner";
import CutPlanPanel from "./layout/CutPlanPanel";
import EditorLayout from "./layout/EditorLayout";

const AUTOSAVE_MS = 20000;

export default function PlanEditor({
  initialPlan,
  name,
  description,
  onSave,
  onEditDetails,
  header,
  banner,
}: {
  initialPlan: Plan;
  name: string;
  description: string;
  onSave: (plan: Plan) => Promise<void>;
  /** Omitted when there is no project whose details could be edited. */
  onEditDetails?: () => void;
  /** Navigation of the site; replaces the logo and links of the editor. */
  header?: ReactNode;
  banner?: ReactNode;
}) {
  // The sketch edits the mesh in place, so it must own its copy.
  const [plan, setPlan] = useState<Plan>(() =>
    JSON.parse(JSON.stringify(initialPlan))
  );
  const [showHelp, setShowHelp] = useState(false);
  const sketchRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({ content: () => sketchRef.current });
  const [showCutPlan, setShowCutPlan] = useState(
    // On a phone it would take the space the plan needs.
    () => window.matchMedia("(min-width: 768px)").matches
  );
  const [narrowLimit, setNarrowLimit] = useState(5);
  const [drawLength, setDrawLength] = useState(100);
  const [interactTool, setInteractTool] = useState<InteractTool>(Tools[1]);
  const [markerMode, setMarkerMode] = useState<MarkerMode>("Ortho");

  const change = useCallback(
    (part: Partial<Plan>) => setPlan((old) => ({ ...old, ...part })),
    []
  );

  const rooms = useMemo(() => roomsFromMesh(plan.mesh), [plan.mesh]);
  const layout = useMemo(() => computeLayout(rooms, plan), [rooms, plan]);
  const cutPlan = useMemo(
    () => computeCutPlan(layout, narrowLimit),
    [layout, narrowLimit]
  );

  const save = useCallback(() => onSave(plan), [onSave, plan]);

  // A ref keeps edits from restarting the timer and postponing the save.
  const latestSave = useRef(save);
  latestSave.current = save;
  useEffect(() => {
    const interval = setInterval(
      () => latestSave.current().catch(console.error),
      AUTOSAVE_MS
    );
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setInteractTool(Tools[1]);
  }, [markerMode, drawLength]);

  return (
    <EditorLayout
      interactTool={interactTool}
      setInteractTool={(tool) => {
        setInteractTool(tool);
        // Aligning is about the cuts, so show how they change.
        if (tool.name === "Align") setShowCutPlan(true);
      }}
      plan={plan}
      onPlanChange={change}
      drawLength={drawLength}
      setDrawLength={setDrawLength}
      markerMode={markerMode}
      setMarkerMode={setMarkerMode}
      onPrint={print}
      onEditDetails={onEditDetails}
      setShowHelp={setShowHelp}
      showCutPlan={showCutPlan}
      setShowCutPlan={setShowCutPlan}
      save={save}
      header={header}
      banner={banner}
      sidePanel={
        showCutPlan && (
          <CutPlanPanel
            plan={cutPlan}
            need={tileNeed(rooms, plan.tileDims, cutPlan)}
            tooManyTiles={layout.tooManyTiles}
            narrowLimit={narrowLimit}
            setNarrowLimit={setNarrowLimit}
            onOptimize={() =>
              change({ tileOffset: findBestOffset(rooms, plan, narrowLimit) })
            }
          />
        )
      }
    >
      {showHelp && <HelpModal setShowHelp={setShowHelp} />}

      <div
        id="sketch-window"
        ref={sketchRef}
        className="h-full"
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="hidden print:block p-4 text-center">
          <h1 className="text-4xl mb-4">
            {name} - {new Date().toLocaleDateString()}
          </h1>
          <p className="text-2xl">{description}</p>
        </div>
        <div className="print:contrast-200 print:invert print:mt-4">
          <ReactP5Wrapper
            sketch={TilePlanner}
            drawLength={drawLength}
            tileDims={plan.tileDims}
            tool={interactTool.name}
            mesh={plan.mesh}
            tileOffset={plan.tileOffset}
            tileMode={plan.tileMode}
            grout={plan.grout}
            narrowLimit={narrowLimit}
            markerMode={markerMode}
            onPlanChange={change}
          />
        </div>
      </div>
    </EditorLayout>
  );
}
