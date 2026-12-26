import { PolygonMesh } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import { dot } from "../layout/lines";
import { snapPoint, snapWall } from "../layout/snap";
import {
  cornerOf,
  moveCorner,
  neighborsOf,
  slideWall,
  WallID,
  wallNormal,
  withoutCorner,
} from "../layout/walls";
import { cornerInReach, labelInReach, wallInReach } from "./inReach";

/** Something that the hand can grab. */
export type Handle =
  { kind: "corner"; id: number } | { kind: "wall"; wall: WallID };

export function handleInReach(): Handle | undefined {
  const corner = cornerInReach();
  if (corner) return { kind: "corner", id: corner.z };
  const wall = wallInReach() ?? labelInReach();
  return wall && { kind: "wall", wall: wall.id };
}

/**
 * The mesh after the handle was dragged, and what it was snapped to.
 *
 * @param reach how close things have to be to snap, in cm; 0 turns it off
 */
export function dragHandle(
  handle: Handle,
  movement: Point,
  mesh: PolygonMesh,
  reach: number
): { mesh: PolygonMesh; anchors: Point[] } {
  switch (handle.kind) {
    case "corner": {
      const { id } = handle;
      const { x, y } = cornerOf(id, mesh)!;
      const target = { x: x + movement.x, y: y + movement.y };
      const { point, anchors } = reach
        ? snapPoint(
            target,
            withoutCorner(id, mesh),
            neighborsOf(id, mesh),
            reach
          )
        : { point: target, anchors: [] };
      return { mesh: moveCorner(id, point, mesh), anchors };
    }
    case "wall": {
      const { wall } = handle;
      const normal = wallNormal(wall, mesh);
      if (!normal) return { mesh, anchors: [] };
      const target = dot(movement, normal);
      const { offset, anchors } = reach
        ? snapWall(wall, target, mesh, reach)
        : { offset: target, anchors: [] };
      return { mesh: slideWall(wall, offset, mesh), anchors };
    }
  }
}
