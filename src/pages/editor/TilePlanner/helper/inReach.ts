import { Vector } from "p5";
import { P5CanvasInstance } from "react-p5-wrapper";
import { Edge } from "../data/DBConverter";
import { Point } from "../../../../types/Plan";
import {
  along,
  distance,
  distanceToSegment,
  lineThrough,
  position,
} from "../layout/lines";
import { cutoutAt, isCutout } from "../layout/cutouts";
import { doorSpan } from "../layout/doors";
import { InterfaceData } from "../TilePlanner";
import { MouseData } from "../Window/Mouse";
import { toScreenPos } from "../Window/UnitConverter";
import { noteBox } from "../sketch/Extras";
import { lengthLabelPos } from "../sketch/PolygonDrawer";
import { nearestPoint } from "./nearestPoint";

const CORNER_REACH = 20;
const WALL_REACH = 10;
const LABEL_REACH = 18;

export function cornerInReach(reach = CORNER_REACH): Vector | undefined {
  const [corner, dist] = nearestPoint(MouseData.mouseScreenPos);
  return dist <= reach ? corner : undefined;
}

export function wallInReach(
  reach = WALL_REACH,
  edges = InterfaceData.drawData.edges
): Edge | undefined {
  const mouse = MouseData.mouseScreenPos;
  const [closest] = edges
    .map((edge) => ({
      edge,
      dist: distanceToSegment(
        mouse,
        toScreenPos(edge.start),
        toScreenPos(edge.end)
      ),
    }))
    .filter(({ dist }) => dist <= reach)
    .sort((a, b) => a.dist - b.dist);
  return closest?.edge;
}

/** Doors only make sense in the walls of a room. */
export const doorWallInReach = () =>
  wallInReach(
    WALL_REACH,
    InterfaceData.drawData.edges.filter(
      ({ id }) => !isCutout(id[0], InterfaceData.mesh)
    )
  );

/** Corners of the cutout under the mouse, away from its walls. */
export function cutoutInReach(): number[] | undefined {
  if (cornerInReach() || wallInReach()) return undefined;
  return cutoutAt(MouseData.mouseGamePos, InterfaceData.mesh);
}

/** The wall whose length is written under the mouse. */
export function labelInReach(): Edge | undefined {
  return InterfaceData.drawData.edges.find(
    (edge) =>
      distance(MouseData.mouseScreenPos, lengthLabelPos(edge)) <= LABEL_REACH
  );
}

/** The place on the wall closest to the mouse, in whole cm from its start. */
export function placeOn({ start, end }: Edge): Point {
  const line = lineThrough(start, end);
  const length = distance(start, end);
  if (!line || length <= 2) {
    return { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  }
  const t = Math.round(position(MouseData.mouseGamePos, line));
  return along(line, Math.min(Math.max(t, 1), length - 1));
}

/** Index of the door under the mouse. */
export function doorInReach(): number | undefined {
  const { mesh } = InterfaceData;
  const index = (mesh.doors ?? []).findIndex((door) => {
    const span = doorSpan(door, mesh);
    if (!span) return false;
    const [from, to] = [toScreenPos(span.from), toScreenPos(span.to)];
    return distanceToSegment(MouseData.mouseScreenPos, from, to) <= WALL_REACH;
  });
  return index < 0 ? undefined : index;
}

/** Index of the note under the mouse; the last one is drawn on top. */
export function noteInReach(p5: P5CanvasInstance): number | undefined {
  const { x, y } = MouseData.mouseScreenPos;
  const hits = (InterfaceData.mesh.notes ?? []).flatMap((note, i) => {
    const pos = toScreenPos(note);
    const { w, h } = noteBox(p5, note);
    return Math.abs(x - pos.x) <= w / 2 && Math.abs(y - pos.y) <= h / 2
      ? [i]
      : [];
  });
  return hits[hits.length - 1];
}
