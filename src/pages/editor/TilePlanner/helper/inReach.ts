import { Vector } from "p5";
import { Edge } from "../data/DBConverter";
import { Point } from "../../../../types/Plan";
import {
  along,
  distance,
  distanceToSegment,
  lineThrough,
  position,
} from "../layout/lines";
import { InterfaceData } from "../TilePlanner";
import { MouseData } from "../Window/Mouse";
import { toScreenPos } from "../Window/UnitConverter";
import { lengthLabelPos } from "../sketch/PolygonDrawer";
import { nearestPoint } from "./nearestPoint";

const CORNER_REACH = 20;
const WALL_REACH = 10;
const LABEL_REACH = 18;

export function cornerInReach(reach = CORNER_REACH): Vector | undefined {
  const [corner, dist] = nearestPoint(MouseData.mouseScreenPos);
  return dist <= reach ? corner : undefined;
}

export function wallInReach(reach = WALL_REACH): Edge | undefined {
  const mouse = MouseData.mouseScreenPos;
  const [closest] = InterfaceData.drawData.edges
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
