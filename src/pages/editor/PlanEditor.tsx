import {
  lazy,
  ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ReactP5Wrapper } from "react-p5-wrapper";
import HelpModal from "../../components/HelpModal";
import { useLanguage } from "../../i18n/LanguageProvider";
import { InteractTool, Tools } from "../../types/InteractMode";
import { MarkerMode } from "../../types/MarkerMode";
import { Plan } from "../../types/Plan";
import { DEFAULT_LOOK, Look } from "./Room3D/look";
import { roomsFromMesh } from "./TilePlanner/data/rooms";
import { computeCutPlan, tileNeed } from "./TilePlanner/layout/cutPlan";
import { computeLayout } from "./TilePlanner/layout/layout";
import { findBestOffset } from "./TilePlanner/layout/optimize";
import { TilePlanner } from "./TilePlanner/TilePlanner";
import CutPlanPanel from "./layout/CutPlanPanel";
import EditorLayout from "./layout/EditorLayout";
import PrintDialog from "./print/PrintDialog";

const Room3D = lazy(() => import("./Room3D/Room3D"));

const AUTOSAVE_MS = 20000;

export default function PlanEditor({
  initialPlan,
  initialLook = DEFAULT_LOOK,
  name,
  description,
  onSave,
  onEditDetails,
  header,
  banner,
}: {
  initialPlan: Plan;
  initialLook?: Look;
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
  const { t } = useLanguage();
  const [showHelp, setShowHelp] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const [look, setLook] = useState(initialLook);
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
        setShow3D(false);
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
      onPrint={() => setShowPrint(true)}
      onEditDetails={onEditDetails}
      setShowHelp={setShowHelp}
      show3D={show3D}
      setShow3D={setShow3D}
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
      {showPrint && (
        <PrintDialog
          name={name}
          description={description}
          plan={plan}
          rooms={rooms}
          layout={layout}
          cutPlan={cutPlan}
          look={look}
          onClose={() => setShowPrint(false)}
        />
      )}

      <div
        id="sketch-window"
        className="h-full"
        onContextMenu={(e) => e.preventDefault()}
      >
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

      {show3D && (
        <div className="absolute inset-0">
          <Suspense
            fallback={<p className="p-6 text-slate-300">{t.editor.loading3D}</p>}
          >
            <Room3D
              rooms={rooms}
              layout={layout}
              name={name}
              look={look}
              setLook={setLook}
            />
          </Suspense>
        </div>
      )}
    </EditorLayout>
  );
}
