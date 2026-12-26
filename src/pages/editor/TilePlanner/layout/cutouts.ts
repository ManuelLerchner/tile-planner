import { PolygonMesh } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import { calculateConnectedComponents } from "../math/graph";
import { bounds, pointInPolygon, signedArea } from "./geometry";
import { cornerOf, withoutCorner } from "./walls";

/** Corner ids of every shape, in drawing order, and whether it stays untiled. */
export function shapesOf(mesh: PolygonMesh) {
  const marked = new Set(mesh.cutouts);
  return Object.values(calculateConnectedComponents(mesh)).map((ids) => ({
    ids,
    // A wall to a room makes the two one shape, which is no cutout any more.
    cutout: ids.length > 2 && ids.every((id) => marked.has(id)),
  }));
}

const cornersOf = (ids: number[], mesh: PolygonMesh): Point[] =>
  ids.flatMap((id) => {
    const corner = cornerOf(id, mesh);
    return corner ? [{ x: corner.x, y: corner.y }] : [];
  });

export const cutoutsFromMesh = (mesh: PolygonMesh): Point[][] =>
  shapesOf(mesh)
    .filter(({ cutout }) => cutout)
    .map(({ ids }) => cornersOf(ids, mesh));

/** Corners of the cutout that contains the point. */
export const cutoutAt = (point: Point, mesh: PolygonMesh) =>
  shapesOf(mesh).find(
    ({ ids, cutout }) => cutout && pointInPolygon(point, cornersOf(ids, mesh))
  )?.ids;

export const isCutout = (corner: number, mesh: PolygonMesh) =>
  shapesOf(mesh).some(({ ids, cutout }) => cutout && ids.includes(corner));

/** Corners of a room at this point that lies in another one. */
export function innerRoomAt(point: Point, mesh: PolygonMesh) {
  if (cutoutAt(point, mesh)) return undefined;
  const around = shapesOf(mesh)
    .map(({ ids }) => ({ ids, corners: cornersOf(ids, mesh) }))
    .filter(({ corners }) => pointInPolygon(point, corners))
    .sort(
      (a, b) =>
        Math.abs(signedArea(a.corners)) - Math.abs(signedArea(b.corners))
    );
  return around.length > 1 ? around[0].ids : undefined;
}

/** Turns a shape into a cutout, which has no doors. */
export function makeCutout(ids: number[], mesh: PolygonMesh): PolygonMesh {
  const members = new Set(ids);
  const others = (mesh.cutouts ?? []).filter((id) => !members.has(id));
  return {
    ...mesh,
    cutouts: [...others, ...ids],
    doors: mesh.doors?.filter(({ startID }) => !members.has(startID)),
  };
}

export const withoutShape = (ids: number[], mesh: PolygonMesh) =>
  ids.reduce((rest, id) => withoutCorner(id, rest), mesh);

/** Moves a whole shape; lines it up with other corners unless reach is 0. */
export function moveShape(
  ids: number[],
  movement: Point,
  mesh: PolygonMesh,
  reach: number
): PolygonMesh {
  const members = new Set(ids);
  const moving = mesh.vertices.filter(({ id }) => members.has(id));
  const fixed = mesh.vertices.filter(({ id }) => !members.has(id));
  const box = bounds(moving);
  const snap = (axis: "x" | "y") => {
    const target = movement[axis];
    if (!reach) return target;
    const [aligned] = moving
      .flatMap((a) => fixed.map((b) => b[axis] - a[axis]))
      .filter((shift) => Math.abs(shift - target) <= reach)
      .sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
    return aligned ?? Math.round(box[axis] + target) - box[axis];
  };
  const [dx, dy] = [snap("x"), snap("y")];
  return {
    ...mesh,
    vertices: mesh.vertices.map((vertex) =>
      members.has(vertex.id)
        ? { id: vertex.id, x: vertex.x + dx, y: vertex.y + dy }
        : vertex
    ),
  };
}
