import { Vertex } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import {
  along,
  distance,
  distanceToSegment,
  minus,
  SAME_POINT,
} from "../layout/lines";
import { snapDirection, snapPoint } from "../layout/snap";
import { cornerOf, roomOf, WallID, WallTarget } from "../layout/walls";
import { InterfaceData } from "../TilePlanner";
import { MouseData } from "../Window/Mouse";
import { pixelsPerCm, SNAP_REACH } from "../Window/UnitConverter";
import { cornerInReach, placeOn, wallInReach } from "./inReach";

export type WallPreview = WallTarget & {
  anchors: Point[];
  /** The corner that the wall starts from. */
  start?: Point;
};

const ON_WALL = 1e-3;
/** In pixels; about what the drawn corner and wall cover. */
const CORNER_REACH = 10;
const WALL_REACH = 4;

function wallAt(point: Point): WallID | undefined {
  return InterfaceData.drawData.edges.find(
    ({ start, end }) => distanceToSegment(point, start, end) < ON_WALL
  )?.id;
}

/**
 * Where a click with the wall tool would go. The start is exactly where the
 * mouse is; only from there on right angles and the like make sense.
 */
export function wallTarget(snapping: boolean): WallPreview | undefined {
  const { mesh, wallStart, markerMode, drawLength, typedLength } =
    InterfaceData;
  const { x, y } = MouseData.mouseGamePos;
  const mouse = { x, y };
  const start = wallStart === undefined ? undefined : cornerOf(wallStart, mesh);

  const snapped = () =>
    start && snapping
      ? snapPoint(
          mouse,
          roomOf(start.id, mesh),
          [start],
          SNAP_REACH / pixelsPerCm()
        )
      : undefined;

  const lengthFrom = (from: Vertex, length: number) => {
    let dir: Point | undefined;
    if (markerMode === "Ortho") {
      const heading = Math.atan2(y - from.y, x - from.x);
      const angle = Math.round(heading / (Math.PI / 4)) * (Math.PI / 4);
      dir = { x: Math.cos(angle), y: Math.sin(angle) };
    } else {
      const to = snapped()?.point ?? mouse;
      dir = snapDirection(
        minus(to, from),
        snapping ? roomOf(from.id, mesh) : undefined
      );
    }
    // The field for the length may be empty.
    if (!dir || !(length > 0)) return undefined;
    const point = along({ anchor: from, dir }, length);
    const reached = mesh.vertices.find((v) => distance(v, point) < SAME_POINT);
    return {
      point,
      corner: reached?.id,
      wall: reached ? undefined : wallAt(point),
      anchors: [],
      start: from,
    };
  };
  // What was typed counts more than what the mouse happens to be on.
  if (typedLength && start) return lengthFrom(start, parseFloat(typedLength));

  const corner = cornerInReach(MouseData.touch ? undefined : CORNER_REACH);
  if (corner) {
    return {
      point: { x: corner.x, y: corner.y },
      corner: corner.z,
      anchors: [],
      start,
    };
  }

  // Pointing at a wall means that wall, also when the length is fixed.
  const wall = wallInReach(MouseData.touch ? undefined : WALL_REACH);
  if (wall) {
    const free = markerMode === "Free" ? snapped() : undefined;
    const onWall =
      free && distanceToSegment(free.point, wall.start, wall.end) < ON_WALL
        ? free
        : { point: placeOn(wall), anchors: [] };
    return { ...onWall, wall: wall.id, start };
  }

  if (markerMode === "Ortho" && start) return lengthFrom(start, drawLength);

  const free = snapped() ?? { point: mouse, anchors: [] };
  return { ...free, wall: wallAt(free.point), start };
}
