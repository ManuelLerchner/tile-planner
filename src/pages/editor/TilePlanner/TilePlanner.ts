import { Vector } from "p5";
import { P5CanvasInstance } from "react-p5-wrapper";
import {
  MouseData,
  mousePressed,
  mouseReleased,
  mouseWheel,
  calculatePanMovement,
  setMousePos,
  updateMousePos,
  zoom,
} from "./Window/Mouse";
import { toGamePos, toScreenPos } from "./Window/UnitConverter";
import { WindowData, fitView, getWindowSize } from "./Window/Window";
import { readTouches, TAP_TOLERANCE, Touches } from "./Window/Touch";
import { showGrid } from "./sketch/Grid";

import { PolygonMesh } from "../../../types/Drawing";
import { InteractTool } from "../../../types/InteractMode";
import { TileMode } from "../../../types/TileMode";
import { DrawingToVectors, FundamentData } from "./data/DBConverter";
import { addEdge } from "./data/addEdge";
import { addNewPoint } from "./data/addPoint";
import { deleteEdge } from "./data/deleteEdge";
import { deletePoint } from "./data/deletePoint";
import { nearestEdge } from "./helper/nearestEdge";
import { nearestPoint } from "./helper/nearestPoint";
import { drawMarkerHelpLines } from "./sketch/MarkerHelpLines";
import { drawPolygons } from "./sketch/PolygonDrawer";
import { MarkerMode } from "../../../types/MarkerMode";
import { connectHelpLines } from "./sketch/ConnectHelpLines";
import { computeCutPlan, CutPlan } from "./layout/cutPlan";
import { computeLayout, Layout } from "./layout/layout";
import { Plan } from "../../../types/Plan";

export const InterfaceData = {
  mesh: {} as PolygonMesh,
  drawData: {} as FundamentData,
  drawLength: 100 as number,
  selectedPoint: undefined as Vector | undefined,
  newPoint: undefined as Vector | undefined,
  tileOffset: new Vector() as Vector,
  tileDims: new Vector() as Vector,
  tileMode: "Straight" as TileMode,
  grout: 0,
  narrowLimit: 0,
  layout: {
    frame: { origin: { x: 0, y: 0 }, angle: 0 },
    pieces: [],
    tooManyTiles: false,
  } as Layout,
  cutPlan: undefined as CutPlan | undefined,
  onPlanChange: undefined as
    | ((change: Pick<Plan, "mesh" | "tileOffset">) => void)
    | undefined,
  markerMode: "Exact" as MarkerMode,
  tool: "Marker" as InteractTool["name"],
};

const arrowKeysPressed = {
  up: false,
  down: false,
  left: false,
  right: false,
};

function refreshLayout() {
  const { drawData, tileDims, tileOffset, tileMode, grout, narrowLimit } =
    InterfaceData;
  InterfaceData.layout = computeLayout(
    drawData.polygons.map((polygon) => polygon.vectors),
    { tileDims: [tileDims.x, tileDims.y], tileOffset, tileMode, grout }
  );
  InterfaceData.cutPlan = computeCutPlan(InterfaceData.layout, narrowLimit);
}

/** The sketch edits the mesh in place, so React has to be told about it. */
function publishPlan() {
  const { mesh, tileOffset, onPlanChange } = InterfaceData;
  refreshLayout();
  onPlanChange?.({
    mesh: { ...mesh },
    tileOffset: { x: tileOffset.x, y: tileOffset.y },
  });
}

export function TilePlanner(p5: P5CanvasInstance) {
  let viewFitted = false;
  let dragging = false;
  let touch: (Touches & { moved: boolean }) | undefined;

  // p5 listens on the whole window, including toolbars and overlays.
  const canvas = () => (p5 as unknown as { canvas: HTMLCanvasElement }).canvas;
  const onCanvas = (e: Event) => e.target === canvas();

  const drag = (movement: Vector, aligning: boolean) => {
    const pan = calculatePanMovement(movement);
    if (aligning) {
      InterfaceData.tileOffset = InterfaceData.tileOffset.add(pan.div(2));
      refreshLayout();
    } else {
      WindowData.transOffset = WindowData.transOffset.add(pan);
    }
  };

  p5.updateWithProps = (props) => {
    const dims = props.tileDims as number[];
    if (dims[0] > 0 && dims[1] > 0) {
      InterfaceData.tileDims = new Vector(dims[0], dims[1]);
    }
    if (
      InterfaceData.tool !== props.tool ||
      InterfaceData.markerMode !== props.markerMode ||
      InterfaceData.drawLength !== props.drawLength
    ) {
      InterfaceData.newPoint = undefined;
      InterfaceData.selectedPoint = undefined;
    }
    InterfaceData.drawLength = props.drawLength as number;
    InterfaceData.tool = props.tool as InteractTool["name"];
    InterfaceData.mesh = props.mesh as PolygonMesh;
    const { x, y } = props.tileOffset as Plan["tileOffset"];
    InterfaceData.tileOffset = new Vector(x, y);
    InterfaceData.grout = props.grout as number;
    InterfaceData.narrowLimit = props.narrowLimit as number;
    InterfaceData.onPlanChange =
      props.onPlanChange as typeof InterfaceData.onPlanChange;
    InterfaceData.tileMode = props.tileMode as TileMode;
    InterfaceData.drawData = DrawingToVectors(InterfaceData.mesh);
    InterfaceData.markerMode = props.markerMode as MarkerMode;
    refreshLayout();
  };

  p5.setup = () => {
    InterfaceData.newPoint = undefined;
    InterfaceData.selectedPoint = undefined;
    const { width, height } = getWindowSize();
    p5.createCanvas(width, height, p5.P2D);
    canvas().style.touchAction = "none";
  };

  p5.draw = () => {
    //automatic resize
    const { width, height, updated } = getWindowSize();
    if (updated) {
      p5.resizeCanvas(width, height);
    }
    if (!viewFitted && width > 0 && height > 0 && InterfaceData.mesh.vertices) {
      fitView(InterfaceData.mesh.vertices);
      viewFitted = true;
    }

    p5.background(51);
    p5.translate(width / 2, height / 2);

    showGrid(p5);
    drawPolygons(p5);

    if (InterfaceData.tool === "Marker") {
      drawMarkerHelpLines(p5);
    }

    if (InterfaceData.tool === "Connect") {
      connectHelpLines(p5);
    }

    //show selectedPoint
    const { selectedPoint } = InterfaceData;
    if (selectedPoint) {
      const screenPos = toScreenPos(selectedPoint);
      p5.fill(255, 0, 0);
      p5.circle(screenPos.x, screenPos.y, 15);
    }

    // move via arrow keys
    const movementVector = new Vector(0, 0);
    movementVector.x += arrowKeysPressed.right ? 1 : 0;
    movementVector.x -= arrowKeysPressed.left ? 1 : 0;
    movementVector.y += arrowKeysPressed.down ? 1 : 0;
    movementVector.y -= arrowKeysPressed.up ? 1 : 0;

    if (movementVector.magSq() > 0) {
      const vec = new Vector(movementVector.x, movementVector.y).mult(10);
      const pan = calculatePanMovement(vec);
      WindowData.transOffset = WindowData.transOffset.sub(pan);
    }
  };

  p5.mouseWheel = (e: WheelEvent) => {
    if (onCanvas(e)) mouseWheel(e);
  };
  p5.mouseReleased = (e: MouseEvent) => {
    mouseReleased(e);
    if (dragging && InterfaceData.tool === "Align") publishPlan();
    dragging = false;
  };

  p5.mousePressed = (e: MouseEvent) => {
    if (!onCanvas(e)) return;
    dragging = true;
    mousePressed(e);
    press();
  };

  const press = () => {
    const oldPoint = InterfaceData.selectedPoint?.copy();
    const { mouseScreenPos } = MouseData;

    const [closestPoint, closestPointDist] = nearestPoint(mouseScreenPos);
    InterfaceData.selectedPoint = closestPoint;

    if (MouseData.mouseButton === "LEFT") {
      if (InterfaceData.tool === "Marker") {
        const { newPoint } = InterfaceData;
        if (newPoint) {
          addNewPoint(newPoint);
          publishPlan();
          InterfaceData.newPoint = undefined;
          InterfaceData.selectedPoint = undefined;
          return;
        } else {
          const { mesh } = InterfaceData;
          if (mesh.vertices.length === 0) {
            addNewPoint(toGamePos(MouseData.mouseScreenPos));
            publishPlan();
          }
        }
      }

      if (InterfaceData.tool === "Delete") {
        const [closestEdge, closestEdgeDist] = nearestEdge(mouseScreenPos);

        if (closestPoint && closestPointDist < closestEdgeDist) {
          deletePoint(closestPoint);
          publishPlan();
          InterfaceData.selectedPoint = undefined;
          return;
        } else if (closestEdge) {
          deleteEdge(closestEdge);
          publishPlan();
          return;
        }
      }

      if (InterfaceData.tool === "Connect") {
        const newPoint = InterfaceData.selectedPoint;

        if (newPoint && oldPoint) {
          if (newPoint.equals(oldPoint)) return;

          addEdge(oldPoint, newPoint);
          publishPlan();
        }

        return;
      }
    }
  };

  p5.mouseDragged = (e: MouseEvent) => {
    const { outside } = MouseData;

    if (outside || !dragging) return;

    drag(
      new Vector(e.movementX, e.movementY),
      InterfaceData.tool === "Align"
    );
  };

  // Without these, p5 passes touches to the mouse handlers, which act before it
  // is clear whether a finger taps or drags. Returning false on the canvas keeps
  // the browser from sending mouse events for the same touch.
  p5.touchStarted = (e: TouchEvent) => {
    if (!onCanvas(e)) return;
    const touches = readTouches(e, canvas());
    touch = { ...touches, moved: touches.count > 1 };
    setMousePos(touches.x, touches.y);
    return false;
  };

  p5.touchMoved = (e: TouchEvent) => {
    if (!onCanvas(e) || !touch) return;
    const next = readTouches(e, canvas());
    const movement = new Vector(next.x - touch.x, next.y - touch.y);
    if (!touch.moved && movement.mag() < TAP_TOLERANCE) return false;

    // Two fingers always move the view, also while aligning.
    drag(movement, InterfaceData.tool === "Align" && next.count === 1);
    setMousePos(next.x, next.y);
    if (next.count > 1 && touch.spread > 0) zoom(next.spread / touch.spread);
    touch = { ...next, moved: true };
    return false;
  };

  p5.touchEnded = (e: TouchEvent) => {
    if (!onCanvas(e) || !touch) return;
    if (e.targetTouches.length > 0) {
      touch = { ...readTouches(e, canvas()), moved: true };
      return false;
    }
    if (!touch.moved) {
      MouseData.mouseButton = "LEFT";
      press();
      MouseData.mouseButton = undefined;
    } else if (InterfaceData.tool === "Align") {
      publishPlan();
    }
    touch = undefined;
    return false;
  };

  p5.mouseMoved = (e: MouseEvent) => {
    updateMousePos(p5, e);
  };

  p5.keyPressed = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      InterfaceData.selectedPoint = undefined;
      InterfaceData.newPoint = undefined;
    }
    if (e.key === "ArrowUp") {
      arrowKeysPressed.up = true;
    }
    if (e.key === "ArrowDown") {
      arrowKeysPressed.down = true;
    }
    if (e.key === "ArrowLeft") {
      arrowKeysPressed.left = true;
    }
    if (e.key === "ArrowRight") {
      arrowKeysPressed.right = true;
    }
  };

  p5.keyReleased = (e: KeyboardEvent) => {
    if (e.key === "ArrowUp") {
      arrowKeysPressed.up = false;
    }
    if (e.key === "ArrowDown") {
      arrowKeysPressed.down = false;
    }
    if (e.key === "ArrowLeft") {
      arrowKeysPressed.left = false;
    }
    if (e.key === "ArrowRight") {
      arrowKeysPressed.right = false;
    }
  };
}
