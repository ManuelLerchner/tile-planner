import { P5CanvasInstance } from "react-p5-wrapper";
import { PolygonMesh } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import { moveShape } from "../layout/cutouts";
import { slideDoor } from "../layout/doors";
import { dot } from "../layout/lines";
import { setNote } from "../layout/notes";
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
import {
  cornerInReach,
  cutoutInReach,
  doorInReach,
  labelInReach,
  noteInReach,
  wallInReach,
} from "./inReach";

/** Something that the hand can grab. */
export type Handle =
  | { kind: "note"; index: number }
  | { kind: "corner"; id: number }
  | { kind: "door"; index: number }
  | { kind: "wall"; wall: WallID }
  | { kind: "cutout"; corners: number[] };

export function handleInReach(p5: P5CanvasInstance): Handle | undefined {
  const note = noteInReach(p5);
  if (note !== undefined) return { kind: "note", index: note };
  const corner = cornerInReach();
  if (corner) return { kind: "corner", id: corner.z };
  const door = doorInReach();
  if (door !== undefined) return { kind: "door", index: door };
  // Labels would cover most of a small cutout.
  const cutout = cutoutInReach();
  if (cutout) return { kind: "cutout", corners: cutout };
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
    case "note": {
      const note = mesh.notes![handle.index];
      const moved = {
        ...note,
        x: note.x + movement.x,
        y: note.y + movement.y,
      };
      return { mesh: setNote(handle.index, moved, mesh), anchors: [] };
    }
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
    case "door":
      return {
        mesh: slideDoor(handle.index, movement, reach ? 1 : 0, mesh),
        anchors: [],
      };
    case "cutout":
      return {
        mesh: moveShape(handle.corners, movement, mesh, reach),
        anchors: [],
      };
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
