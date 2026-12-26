import {
  lazy,
  ReactNode,
  Suspense,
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
import type { RoomView } from "./Room3D/RoomRenderer";
import { roomsFromMesh } from "./TilePlanner/data/rooms";
import { computeCutPlan, tileNeed } from "./TilePlanner/layout/cutPlan";
import { computeLayout } from "./TilePlanner/layout/layout";
import { findBestOffset } from "./TilePlanner/layout/optimize";
import { fixturesOf } from "./TilePlanner/layout/fixtures";
import { Question, TilePlanner, typeLength } from "./TilePlanner/TilePlanner";
import { fitView } from "./TilePlanner/Window/Window";
import CutPlanPanel from "./layout/CutPlanPanel";
import EditorLayout from "./layout/EditorLayout";
import SaveState from "./layout/SaveState";
import QuestionForm from "./layout/QuestionForm";
import { usePlanHistory } from "./planHistory";
import PrintDialog from "./print/PrintDialog";
import { useAutosave } from "./useAutosave";
import { useShortcuts } from "./useShortcuts";

const Room3D = lazy(() => import("./Room3D/Room3D"));

const [HAND, WALL] = Tools;
const LENGTH_KEYS = ["0", ".", ",", "backspace", "enter"];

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
  /** Omitted for plans that may only be viewed. */
  onSave?: (plan: Plan) => Promise<void>;
  /** Omitted when there is no project whose details could be edited. */
  onEditDetails?: () => void;
  /** Navigation of the site; replaces the logo and links of the editor. */
  header?: ReactNode;
  banner?: ReactNode;
}) {
  const { plan, change, undo, redo } = usePlanHistory(initialPlan);
  const [question, setQuestion] = useState<Question>();
  const { t } = useLanguage();
  const [showHelp, setShowHelp] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const [look, setLook] = useState(initialLook);
  const roomView = useRef<RoomView>();
  const [showCutPlan, setShowCutPlan] = useState(
    // On a phone it would take the space the plan needs.
    () => window.matchMedia("(min-width: 768px)").matches
  );
  const [narrowLimit, setNarrowLimit] = useState(5);
  const [drawLength, setDrawLength] = useState(100);
  const [interactTool, setInteractTool] = useState<InteractTool>(
    // An existing room is mostly looked at or adjusted.
    onSave && plan.mesh.vertices.length === 0 ? WALL : HAND
  );
  const [markerMode, setMarkerMode] = useState<MarkerMode>("Free");

  const rooms = useMemo(() => roomsFromMesh(plan.mesh), [plan.mesh]);
  const fixtures = useMemo(() => fixturesOf(plan.mesh), [plan.mesh]);
  const layout = useMemo(
    () => computeLayout(rooms, plan, fixtures.cutouts),
    [rooms, plan, fixtures]
  );
  const cutPlan = useMemo(
    () => computeCutPlan(layout, narrowLimit),
    [layout, narrowLimit]
  );

  const readOnly = !onSave;
  const { status, flush } = useAutosave(plan, onSave);

  // Its position and corners only hold for the plan that was clicked.
  useEffect(() => setQuestion(undefined), [plan.mesh, interactTool, show3D]);

  const chooseTool = (tool: InteractTool) => {
    setShow3D(false);
    setInteractTool(tool);
    // Aligning is about the cuts, so show how they change.
    if (tool.name === "Align") setShowCutPlan(true);
  };
  const fit = () => {
    setQuestion(undefined);
    fitView(plan.mesh.vertices);
  };

  useShortcuts(
    showHelp || showPrint
      ? {}
      : {
          f: fit,
          "mod+z": undo,
          "mod+shift+z": redo,
          "mod+y": redo,
          ...(readOnly
            ? {}
            : {
                "mod+s": flush,
                ...Object.fromEntries(
                  LENGTH_KEYS.map((key) => [key, () => typeLength(key)])
                ),
                // While a wall is drawn, digits are its length.
                ...Object.fromEntries(
                  Tools.map((tool, i) => {
                    const key = String(i + 1);
                    return [key, () => typeLength(key) || chooseTool(tool)];
                  })
                ),
              }),
        }
  );

  return (
    <EditorLayout
      interactTool={interactTool}
      setInteractTool={chooseTool}
      undo={undo}
      redo={redo}
      onFit={fit}
      plan={plan}
      onPlanChange={change}
      drawLength={drawLength}
      setDrawLength={(length) => {
        setDrawLength(length);
        chooseTool(WALL);
      }}
      markerMode={markerMode}
      setMarkerMode={(mode) => {
        setMarkerMode(mode);
        chooseTool(WALL);
      }}
      onPrint={() => setShowPrint(true)}
      onEditDetails={onEditDetails}
      setShowHelp={setShowHelp}
      show3D={show3D}
      setShow3D={setShow3D}
      showCutPlan={showCutPlan}
      setShowCutPlan={setShowCutPlan}
      saveState={!readOnly && <SaveState status={status} retry={flush} />}
      readOnly={readOnly}
      header={header}
      banner={banner}
      sidePanel={
        showCutPlan && (
          <CutPlanPanel
            plan={cutPlan}
            need={tileNeed(rooms, plan.tileDims, cutPlan, fixtures.cutouts)}
            tooManyTiles={layout.tooManyTiles}
            narrowLimit={narrowLimit}
            setNarrowLimit={setNarrowLimit}
            onOptimize={
              readOnly
                ? undefined
                : () =>
                    change({
                      tileOffset: findBestOffset(
                        rooms,
                        plan,
                        narrowLimit,
                        fixtures
                      ),
                    })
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
          view={roomView.current}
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
          readOnly={readOnly}
          onPlanChange={change}
          onQuestion={setQuestion}
        />
      </div>

      {question && (
        <QuestionForm
          // A new question starts with its own values.
          key={JSON.stringify(question)}
          question={question}
          mesh={plan.mesh}
          onAnswer={(mesh) => change({ mesh })}
          onClose={() => setQuestion(undefined)}
        />
      )}

      {show3D && (
        <div className="absolute inset-0">
          <Suspense
            fallback={
              <p className="p-6 text-slate-300">{t.editor.loading3D}</p>
            }
          >
            <Room3D
              rooms={rooms}
              layout={layout}
              fixtures={fixtures}
              name={name}
              look={look}
              setLook={setLook}
              viewRef={roomView}
            />
          </Suspense>
        </div>
      )}
    </EditorLayout>
  );
}
