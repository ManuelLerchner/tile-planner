import type P5 from "p5";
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
import { pixelsPerCm, SNAP_REACH, toScreenPos } from "./Window/UnitConverter";
import { WindowData, fitView, getWindowSize } from "./Window/Window";
import { readTouches, TAP_TOLERANCE, Touches } from "./Window/Touch";
import { showGrid } from "./sketch/Grid";

import { PolygonMesh } from "../../../types/Drawing";
import { InteractTool } from "../../../types/InteractMode";
import { MarkerMode } from "../../../types/MarkerMode";
import { Plan, Point } from "../../../types/Plan";
import { TileMode } from "../../../types/TileMode";
import { FundamentData } from "./data/DBConverter";
import { deleteEdge } from "./data/deleteEdge";
import { deletePoint } from "./data/deletePoint";
import { roomsFromMesh } from "./data/rooms";
import { setMesh } from "./data/setMesh";
import { dragHandle, Handle, handleInReach } from "./helper/handles";
import {
  cornerInReach,
  cutoutInReach,
  doorInReach,
  doorWallInReach,
  noteInReach,
  placeOn,
  wallInReach,
} from "./helper/inReach";
import { nearestEdge } from "./helper/nearestEdge";
import { nearestPoint } from "./helper/nearestPoint";
import { wallTarget } from "./helper/wallTarget";
import {
  cutoutsFromMesh,
  innerRoomAt,
  makeCutout,
  withoutShape,
} from "./layout/cutouts";
import { computeCutPlan, CutPlan } from "./layout/cutPlan";
import { addDoor, doorAt, doorSpan, removeDoor } from "./layout/doors";
import { computeLayout, Layout } from "./layout/layout";
import { distance, minus } from "./layout/lines";
import { outline, snapMeasure } from "./layout/measure";
import { setNote } from "./layout/notes";
import { snapPoint } from "./layout/snap";
import {
  addRectangle,
  cornerOf,
  drawWallTo,
  splitWall,
  WallID,
  WallTarget,
} from "./layout/walls";
import { Vector, dist2d } from "./math/Vector";
import {
  drawCutout,
  drawCutouts,
  drawDoor,
  drawDoors,
  drawMeasure,
  drawNote,
  drawNotes,
  drawRectangle,
  drawTypedLength,
} from "./sketch/Extras";
import { drawMarkerHelpLines } from "./sketch/MarkerHelpLines";
import { drawLengths, drawPolygons } from "./sketch/PolygonDrawer";
import { drawGuides, drawRightAngles } from "./sketch/SnapGuides";

/** Something the page has to ask the user after a click. */
export type Question = {
  /** Position of the click in pixels, from the top left of the canvas. */
  screen: Point;
} & (
  | {
      kind: "wall";
      wall: WallID;
      length: number;
      /** The clicked place on the wall. */
      at: Point;
    }
  | { kind: "door"; index: number; width: number }
  | { kind: "rectangle"; corner: Point; cutout: boolean }
  /** Without an index the note does not exist yet. */
  | { kind: "note"; index?: number; at: Point; text: string }
);

export const InterfaceData = {
  mesh: {} as PolygonMesh,
  drawData: {} as FundamentData,
  drawLength: 100 as number,
  /** The corner that the next wall starts from. */
  wallStart: undefined as number | undefined,
  /** Length in cm typed for the wall that is being drawn. */
  typedLength: "",
  tileOffset: new Vector(0, 0) as Vector,
  tileDims: new Vector(0, 0) as Vector,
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
    ((change: Pick<Plan, "mesh" | "tileOffset">) => void) | undefined,
  /** Called with undefined as soon as the question no longer matters. */
  onQuestion: undefined as ((question?: Question) => void) | undefined,
  markerMode: "Exact" as MarkerMode,
  tool: "Hand" as InteractTool["name"],
  readOnly: false,
};

/** How far the mouse may slip, in pixels, and still click. */
const CLICK_TOLERANCE = 3;
/** Smaller rectangles are slips of the mouse, in cm. */
const MIN_RECTANGLE = 5;

const arrowKeysPressed = {
  up: false,
  down: false,
  left: false,
  right: false,
};

function refreshLayout() {
  const { mesh, tileDims, tileOffset, tileMode, grout, narrowLimit } =
    InterfaceData;
  InterfaceData.layout = computeLayout(
    roomsFromMesh(mesh),
    { tileDims: [tileDims.x, tileDims.y], tileOffset, tileMode, grout },
    cutoutsFromMesh(mesh)
  );
  InterfaceData.cutPlan = computeCutPlan(InterfaceData.layout, narrowLimit);
}

/** Hands the state of the sketch over to React. */
function publishPlan() {
  const { mesh, tileOffset, onPlanChange } = InterfaceData;
  refreshLayout();
  onPlanChange?.({
    mesh,
    tileOffset: { x: tileOffset.x, y: tileOffset.y },
  });
}

function drawWall(target: WallTarget) {
  const { wallStart, mesh } = InterfaceData;
  const drawn = drawWallTo(wallStart, target, mesh);
  startWallAt(drawn.start);
  if (drawn.mesh === mesh) return;
  setMesh(drawn.mesh);
  publishPlan();
}

function startWallAt(corner: number | undefined) {
  InterfaceData.wallStart = corner;
  InterfaceData.typedLength = "";
}

/**
 * Takes a key for the length of the wall that is being drawn; Enter draws it.
 *
 * @returns false if the key means nothing here
 */
export function typeLength(key: string, snapping = true): boolean {
  const { tool, wallStart, typedLength } = InterfaceData;
  if (tool !== "Wall" || wallStart === undefined) return false;
  if (key === "enter") {
    if (!typedLength) return false;
    const target = wallTarget(snapping);
    if (target) drawWall(target);
  } else if (key === "backspace") {
    if (!typedLength) return false;
    InterfaceData.typedLength = typedLength.slice(0, -1);
  } else {
    const next = typedLength + key.replace(",", ".");
    if (/^\d{0,5}(\.\d?)?$/.test(next)) InterfaceData.typedLength = next;
  }
  return true;
}

export type TilePlannerProps = Omit<Plan, "mesh"> & {
  mesh: PolygonMesh;
  tool: InteractTool["name"];
  drawLength: number;
  narrowLimit: number;
  markerMode: MarkerMode;
  readOnly: boolean;
  onPlanChange: typeof InterfaceData.onPlanChange;
  onQuestion: typeof InterfaceData.onQuestion;
};

export function TilePlanner(p5: P5) {
  let viewFitted = false;
  let shownMesh: PolygonMesh | undefined;
  let press: { from: Vector; moved: boolean } | undefined;
  let touch: (Touches & { moved: boolean }) | undefined;
  let grabbed:
    | { handle: Handle; start: PolygonMesh; from: Point; anchors: Point[] }
    | undefined;
  /** The rectangle or distance being drawn; a fixed one just stays visible. */
  let stretch: { from: Point; to: Point; fixed: boolean } | undefined;

  // p5 listens on the whole window, including toolbars and overlays.
  const canvas = () => (p5 as unknown as { canvas: HTMLCanvasElement }).canvas;
  const onCanvas = (e: Event) => e.target === canvas();
  const byTouch = (e: PointerEvent) => e.pointerType === "touch";

  const drag = (movement: Vector, aligning: boolean) => {
    const pan = calculatePanMovement(movement);
    if (aligning) {
      InterfaceData.tileOffset = InterfaceData.tileOffset.add(pan.div(2));
      refreshLayout();
    } else {
      WindowData.transOffset = WindowData.transOffset.add(pan);
    }
  };

  const canEdit = () =>
    InterfaceData.tool === "Hand" && !InterfaceData.readOnly;
  const snapping = () => !p5.keyIsDown(p5.ALT);

  const cancelGrab = () => {
    if (grabbed && grabbed.start !== InterfaceData.mesh) {
      setMesh(grabbed.start);
      refreshLayout();
    }
    grabbed = undefined;
  };

  const ask = (question?: Question) => InterfaceData.onQuestion?.(question);
  const change = (mesh: PolygonMesh) => {
    if (mesh === InterfaceData.mesh) return;
    setMesh(mesh);
    publishPlan();
  };

  const inReach = () =>
    canEdit() && !MouseData.outside ? handleInReach(p5) : undefined;

  const grab = () => {
    // A touch that the system interrupted never ends.
    cancelGrab();
    const handle = inReach();
    const { x, y } = MouseData.mouseGamePos;
    if (handle) {
      const start = InterfaceData.mesh;
      grabbed = { handle, start, from: { x, y }, anchors: [] };
    }
  };

  const dragGrabbed = () => {
    if (!grabbed) return;
    const { mesh, anchors } = dragHandle(
      grabbed.handle,
      minus(MouseData.mouseGamePos, grabbed.from),
      grabbed.start,
      snapping() ? SNAP_REACH / pixelsPerCm() : 0
    );
    grabbed.anchors = anchors;
    setMesh(mesh);
    refreshLayout();
  };

  const stretches = () =>
    ["Rectangle", "Cutout", "Measure"].includes(InterfaceData.tool);

  const innerRoom = () =>
    innerRoomAt(MouseData.mouseGamePos, InterfaceData.mesh);

  /** Where a rectangle or measurement would start or end. */
  const stretchPoint = (from?: Point): Point => {
    const { x, y } = MouseData.mouseGamePos;
    const { mesh, tool, layout, drawData } = InterfaceData;
    if (!snapping()) return { x, y };
    const reach = SNAP_REACH / pixelsPerCm();
    if (tool !== "Measure") {
      return snapPoint({ x, y }, mesh, [], reach, true).point;
    }
    return snapMeasure(
      { x, y },
      from,
      [
        ...drawData.edges.map(({ start, end }): [Point, Point] => [start, end]),
        ...layout.pieces.flatMap(({ shape }) => outline(shape)),
      ],
      reach
    );
  };

  const startStretch = () => {
    // The second click of a measurement ends it.
    if (!stretches() || (stretch && !stretch.fixed)) return;
    const from = stretchPoint();
    stretch = { from, to: from, fixed: false };
  };

  const endStretch = () => {
    if (!stretch || stretch.fixed) return;
    const { from } = stretch;
    const to = stretchPoint(from);
    if (InterfaceData.tool === "Measure") {
      stretch = { from, to, fixed: true };
      return;
    }
    stretch = undefined;
    const [w, h] = [Math.abs(to.x - from.x), Math.abs(to.y - from.y)];
    if (Math.min(w, h) >= MIN_RECTANGLE) {
      const { mesh, tool } = InterfaceData;
      change(addRectangle(from, to, mesh, tool === "Cutout"));
    }
  };

  const drop = (left: boolean) => {
    if (InterfaceData.tool === "Align" || grabbed) publishPlan();
    else if (left) endStretch();
    grabbed = undefined;
  };

  const cornersOf = (ids: number[]) =>
    ids.flatMap((id) => cornerOf(id, InterfaceData.mesh) ?? []);

  const drawHandle = (handle: Handle) => {
    const { mesh } = InterfaceData;
    if (handle.kind === "note") {
      const note = mesh.notes?.[handle.index];
      if (note) drawNote(p5, note, true);
      return;
    }
    if (handle.kind === "door") {
      const door = mesh.doors?.[handle.index];
      const span = door && doorSpan(door, mesh);
      if (span) drawDoor(p5, span, [45, 212, 191]);
      return;
    }
    if (handle.kind === "cutout") {
      drawCutout(p5, cornersOf(handle.corners), [45, 212, 191]);
      return;
    }
    const ids = handle.kind === "corner" ? [handle.id] : handle.wall;
    const corners = cornersOf(ids);
    if (corners.length === 0) return;

    if (grabbed && grabbed.start !== mesh) {
      drawGuides(p5, corners[0], grabbed.anchors);
      drawRightAngles(p5, ids);
    }
    const [a, b] = corners.map(toScreenPos);
    p5.push();
    if (b) {
      p5.stroke(45, 212, 191);
      p5.strokeWeight(5);
      p5.line(a.x, a.y, b.x, b.y);
    } else {
      p5.stroke(0);
      p5.strokeWeight(1);
      p5.fill(45, 212, 191);
      p5.circle(a.x, a.y, 16);
    }
    p5.pop();
  };

  /** Shows what a click or drag with the current tool would do. */
  const drawToolPreview = () => {
    const { tool, mesh } = InterfaceData;
    const handle = grabbed?.handle ?? inReach();
    const cursors: Partial<Record<InteractTool["name"], string>> = {
      Hand: grabbed ? "grabbing" : handle ? "grab" : "move",
      Delete: "",
      Align: "move",
    };
    canvas().style.cursor = cursors[tool] ?? "crosshair";
    if (handle) drawHandle(handle);

    if (stretch) {
      if (!stretch.fixed) stretch.to = stretchPoint(stretch.from);
      const draw = tool === "Measure" ? drawMeasure : drawRectangle;
      draw(p5, stretch.from, stretch.to);
    }
    if (MouseData.outside && !InterfaceData.typedLength) return;

    if (tool === "Wall") {
      const target = wallTarget(snapping());
      if (target) drawMarkerHelpLines(p5, target);
    }
    if (stretches() && (!stretch || stretch.fixed)) {
      const { x, y } = toScreenPos(stretchPoint());
      p5.push();
      p5.fill(125, 255, 125, 200);
      p5.stroke(0);
      p5.strokeWeight(1);
      p5.circle(x, y, 8);
      p5.pop();
    }
    if (tool === "Cutout" && !stretch) {
      const shape = innerRoom();
      if (shape) drawCutout(p5, cornersOf(shape), [125, 255, 125]);
    }
    if (tool === "Delete") {
      const shape = cutoutInReach();
      if (shape) drawCutout(p5, cornersOf(shape), [255, 0, 0]);
    }
    if (tool === "Door" || tool === "Delete") {
      const index = doorInReach();
      if (index !== undefined) {
        const span = doorSpan(mesh.doors![index], mesh);
        const color = tool === "Delete" ? [255, 0, 0] : [45, 212, 191];
        if (span) drawDoor(p5, span, color);
      } else if (tool === "Door") {
        const wall = doorWallInReach();
        const door = wall && doorAt(wall.id, placeOn(wall), mesh);
        const span = door && doorSpan(door, mesh);
        if (span) drawDoor(p5, span, [125, 255, 125]);
      }
    }
    if (tool === "Note" || tool === "Delete") {
      const index = noteInReach(p5);
      if (index !== undefined) drawNote(p5, mesh.notes![index], true);
    }
  };

  p5.setup = () => {
    startWallAt(undefined);
    const { width, height } = getWindowSize();
    p5.createCanvas(width, height, p5.P2D);
    canvas().style.touchAction = "none";
    canvas().addEventListener("touchstart", touchStarted);
    canvas().addEventListener("touchmove", touchMoved);
    canvas().addEventListener("touchend", touchEnded);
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
    drawCutouts(p5);
    drawPolygons(p5);

    drawDoors(p5);
    drawLengths(p5);
    drawNotes(p5);

    const { wallStart, mesh } = InterfaceData;
    const start =
      wallStart === undefined ? undefined : cornerOf(wallStart, mesh);
    // Undo may have taken the corner away.
    if (!start) startWallAt(undefined);
    drawToolPreview();
    if (start) {
      const { x, y } = toScreenPos(start);
      p5.fill(255, 0, 0);
      p5.circle(x, y, 15);
      if (InterfaceData.typedLength) drawTypedLength(p5, start);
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
    if (!onCanvas(e)) return;
    ask(undefined);
    mouseWheel(e);
  };
  p5.mouseReleased = (e: PointerEvent) => {
    if (byTouch(e)) return;
    const left = MouseData.mouseButton === "LEFT";
    mouseReleased(e);
    if (press?.moved) drop(left);
    else if (press && left) click();
    grabbed = undefined;
    press = undefined;
  };

  p5.mousePressed = (e: PointerEvent) => {
    if (!onCanvas(e) || byTouch(e)) return;
    updateMousePos(p5, e);
    press = { from: MouseData.mouseScreenPos.copy(), moved: false };
    mousePressed(e);
    ask(undefined);
    if (MouseData.mouseButton !== "LEFT") return;
    grab();
    startStretch();
  };

  p5.doubleClicked = (e: MouseEvent) => {
    if (!onCanvas(e) || inReach()?.kind !== "wall") return;
    const wall = wallInReach();
    if (!wall) return;
    ask(undefined);
    change(splitWall(wall.id, placeOn(wall), InterfaceData.mesh));
  };

  const click = () => {
    const { mouseScreenPos, mouseGamePos } = MouseData;
    const { tool, mesh, drawData } = InterfaceData;
    const screen = {
      x: mouseScreenPos.x + WindowData.width / 2,
      y: mouseScreenPos.y + WindowData.height / 2,
    };
    const askDoor = (index: number) =>
      ask({ kind: "door", index, width: mesh.doors![index].width, screen });
    const askNote = (index: number) => {
      const { x, y, text } = mesh.notes![index];
      ask({ kind: "note", index, at: { x, y }, text, screen });
    };

    switch (tool) {
      case "Hand": {
        const handle = inReach();
        if (handle?.kind === "note") askNote(handle.index);
        if (handle?.kind === "door") askDoor(handle.index);
        if (handle?.kind !== "wall") return;
        const wall = drawData.edges.find(({ id }) => id === handle.wall);
        if (!wall) return;
        const length = distance(wall.start, wall.end);
        const at = placeOn(wall);
        ask({ kind: "wall", wall: wall.id, length, at, screen });
        return;
      }
      case "Wall": {
        const target = wallTarget(snapping());
        if (target) drawWall(target);
        return;
      }
      case "Rectangle":
      case "Cutout": {
        const cutout = tool === "Cutout";
        const corner = stretch?.from;
        stretch = undefined;
        const shape = cutout ? innerRoom() : undefined;
        if (shape) change(makeCutout(shape, mesh));
        else if (corner) ask({ kind: "rectangle", corner, cutout, screen });
        return;
      }
      case "Measure":
        // The first click only sets the start.
        if (stretch && distance(stretch.from, stretchPoint(stretch.from)) > 0) {
          endStretch();
        }
        return;
      case "Door": {
        const index = doorInReach();
        if (index !== undefined) return askDoor(index);
        const wall = doorWallInReach();
        const door = wall && doorAt(wall.id, placeOn(wall), mesh);
        if (door) change(addDoor(door, mesh));
        return;
      }
      case "Note": {
        const index = noteInReach(p5);
        if (index !== undefined) return askNote(index);
        const { x, y } = mouseGamePos;
        ask({ kind: "note", at: { x, y }, text: "", screen });
        return;
      }
      case "Delete": {
        const note = noteInReach(p5);
        if (note !== undefined) {
          change(setNote(note, { x: 0, y: 0, text: "" }, mesh));
          return;
        }
        const door = cornerInReach() ? undefined : doorInReach();
        if (door !== undefined) {
          change(removeDoor(door, mesh));
          return;
        }
        const shape = cutoutInReach();
        if (shape) {
          change(withoutShape(shape, mesh));
          return;
        }
        const [point, pointDist] = nearestPoint(mouseScreenPos);
        const [edge, edgeDist] = nearestEdge(mouseScreenPos);
        if (point && pointDist < edgeDist) deletePoint(point);
        else if (edge) deleteEdge(edge);
        else return;
        publishPlan();
      }
    }
  };

  p5.mouseDragged = (e: PointerEvent) => {
    if (!press || byTouch(e)) return;

    // p5 does not call mouseMoved while a button is down.
    updateMousePos(p5, e);
    const slipped = dist2d(MouseData.mouseScreenPos, press.from);
    if (!press.moved && slipped < CLICK_TOLERANCE) return;
    press.moved = true;

    if (grabbed) {
      dragGrabbed();
      return;
    }
    if (stretch && !stretch.fixed && e.buttons === 1) return;
    drag(new Vector(e.movementX, e.movementY), InterfaceData.tool === "Align");
  };

  // The mouse handlers act before it is clear whether a finger taps or drags.
  // preventDefault keeps the browser from sending clicks for the same touch.
  const touchStarted = (e: TouchEvent) => {
    e.preventDefault();
    const touches = readTouches(e, canvas());
    touch = { ...touches, moved: touches.count > 1 };
    MouseData.touch = true;
    setMousePos(touches.x, touches.y);
    ask(undefined);
    if (touches.count === 1) {
      grab();
      startStretch();
    } else {
      cancelGrab();
      stretch = undefined;
    }
  };

  const touchMoved = (e: TouchEvent) => {
    e.preventDefault();
    if (!touch) return;
    const next = readTouches(e, canvas());
    const movement = new Vector(next.x - touch.x, next.y - touch.y);
    if (!touch.moved && movement.mag() < TAP_TOLERANCE) return;

    // Two fingers always move the view, also while aligning.
    const stretching = stretch && !stretch.fixed;
    if (!grabbed && !stretching) {
      drag(movement, InterfaceData.tool === "Align" && next.count === 1);
    }
    setMousePos(next.x, next.y);
    dragGrabbed();
    if (next.count > 1 && touch.spread > 0) zoom(next.spread / touch.spread);
    touch = { ...next, moved: true };
  };

  const touchEnded = (e: TouchEvent) => {
    e.preventDefault();
    if (!touch) return;
    if (e.targetTouches.length > 0) {
      touch = { ...readTouches(e, canvas()), moved: true };
      return;
    }
    if (touch.moved) drop(true);
    else click();
    grabbed = undefined;
    touch = undefined;
  };

  p5.mouseMoved = (e: PointerEvent) => {
    if (!byTouch(e)) updateMousePos(p5, e);
  };

  p5.keyPressed = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      // Otherwise the rest of the movement would pan the view.
      if (grabbed || stretch) press = undefined;
      cancelGrab();
      stretch = undefined;
      startWallAt(undefined);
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

  return (props: TilePlannerProps) => {
    const dims = props.tileDims;
    if (dims[0] > 0 && dims[1] > 0) {
      InterfaceData.tileDims = new Vector(dims[0], dims[1]);
    }
    if (InterfaceData.tool !== props.tool) {
      startWallAt(undefined);
      stretch = undefined;
    }
    InterfaceData.drawLength = props.drawLength;
    InterfaceData.tool = props.tool;
    InterfaceData.readOnly = props.readOnly;
    InterfaceData.onQuestion = props.onQuestion;
    const mesh = props.mesh;
    // Rendering for another reason must not take back a drag in progress.
    if (mesh !== shownMesh) {
      shownMesh = mesh;
      if (mesh !== InterfaceData.mesh) {
        grabbed = undefined;
      }
      setMesh(mesh);
    }
    const { x, y } = props.tileOffset;
    InterfaceData.tileOffset = new Vector(x, y);
    InterfaceData.grout = props.grout;
    InterfaceData.narrowLimit = props.narrowLimit;
    InterfaceData.onPlanChange = props.onPlanChange;
    InterfaceData.tileMode = props.tileMode;
    InterfaceData.markerMode = props.markerMode;
    refreshLayout();
  };
}
