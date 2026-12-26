import { getFreeID, IDEdge, PolygonMesh } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import { splitDoors } from "./doors";
import {
  along,
  cross,
  distance,
  dot,
  intersect,
  Line,
  lineThrough,
  minus,
} from "./lines";

/** Ids of the two corners a wall connects. */
export type WallID = [number, number];

/** Below this a sliding corner would run far away along its other wall. */
export const MIN_SLIDE_SINE = 0.1;

export const cornerOf = (id: number, { vertices }: PolygonMesh) =>
  vertices.find((vertex) => vertex.id === id);

export function neighborsOf(id: number, { vertices, edges }: PolygonMesh) {
  const ids = new Set(
    edges.flatMap(({ startID, endID }) =>
      startID === id ? [endID] : endID === id ? [startID] : []
    )
  );
  return vertices.filter((vertex) => ids.has(vertex.id));
}

/** Everything that walls connect to this corner, including itself. */
export function roomOf(id: number, mesh: PolygonMesh): PolygonMesh {
  const ids = new Set([id]);
  // A set also visits what is added while it is walked.
  ids.forEach((at) =>
    neighborsOf(at, mesh).forEach((neighbor) => ids.add(neighbor.id))
  );
  return {
    vertices: mesh.vertices.filter((vertex) => ids.has(vertex.id)),
    edges: mesh.edges.filter(({ startID }) => ids.has(startID)),
  };
}

export function withoutCorner(id: number, mesh: PolygonMesh): PolygonMesh {
  const elsewhere = ({ startID, endID }: IDEdge) =>
    startID !== id && endID !== id;
  return {
    ...mesh,
    vertices: mesh.vertices.filter((vertex) => vertex.id !== id),
    edges: mesh.edges.filter(elsewhere),
    doors: mesh.doors?.filter(elsewhere),
    cutouts: mesh.cutouts?.filter((corner) => corner !== id),
  };
}

export function withoutWall([a, b]: WallID, mesh: PolygonMesh): PolygonMesh {
  const elsewhere = ({ startID, endID }: IDEdge) =>
    !(startID === a && endID === b) && !(startID === b && endID === a);
  return {
    ...mesh,
    edges: mesh.edges.filter(elsewhere),
    doors: mesh.doors?.filter(elsewhere),
  };
}

export function moveCorner(
  id: number,
  { x, y }: Point,
  mesh: PolygonMesh
): PolygonMesh {
  return {
    ...mesh,
    vertices: mesh.vertices.map((vertex) =>
      vertex.id === id ? { id, x, y } : vertex
    ),
  };
}

/** Points to the left of the wall, seen from its first corner. */
export function wallNormal([a, b]: WallID, mesh: PolygonMesh) {
  const [start, end] = [cornerOf(a, mesh), cornerOf(b, mesh)];
  const line = start && end && lineThrough(start, end);
  return line && { x: -line.dir.y, y: line.dir.x };
}

/** The wall that a corner slides along when its other wall is moved. */
export function slideLine(
  corner: number,
  otherEnd: number,
  mesh: PolygonMesh
): Line | undefined {
  const at = cornerOf(corner, mesh);
  const others = neighborsOf(corner, mesh).filter(({ id }) => id !== otherEnd);
  return at && others.length === 1 ? lineThrough(others[0], at) : undefined;
}

/**
 * Moves a wall sideways without turning it. The walls next to it get longer or
 * shorter but keep their direction, unless they run nearly parallel to it.
 */
export function slideWall(
  wall: WallID,
  offset: number,
  mesh: PolygonMesh
): PolygonMesh {
  const normal = wallNormal(wall, mesh);
  if (!normal) return mesh;
  const dir = { x: normal.y, y: -normal.x };
  return wall.reduce((moved, id, i) => {
    const corner = cornerOf(id, mesh)!;
    const shifted = along({ anchor: corner, dir: normal }, offset);
    const guide = slideLine(id, wall[1 - i], mesh);
    const target =
      guide && intersect(guide, { anchor: shifted, dir }, MIN_SLIDE_SINE);
    return moveCorner(id, target ?? shifted, moved);
  }, mesh);
}

/**
 * Keeps the first corner in place. The next wall moves along in parallel, so
 * that a rectangular room stays rectangular.
 */
export function setWallLength(
  [a, b]: WallID,
  length: number,
  mesh: PolygonMesh
): PolygonMesh {
  const [start, end] = [cornerOf(a, mesh), cornerOf(b, mesh)];
  const line = start && end && lineThrough(start, end);
  if (!line) return mesh;
  const target = along(line, length);

  const next = neighborsOf(b, mesh).filter(({ id }) => id !== a);
  if (next.length === 1) {
    const wall: WallID = [b, next[0].id];
    const normal = wallNormal(wall, mesh);
    if (normal) {
      const slid = slideWall(wall, dot(minus(target, end), normal), mesh);
      if (distance(cornerOf(b, slid)!, target) < 1e-3) return slid;
    }
  }
  return moveCorner(b, target, mesh);
}

export function splitWall(
  [a, b]: WallID,
  { x, y }: Point,
  mesh: PolygonMesh
): PolygonMesh {
  const id = getFreeID(mesh.vertices);
  return {
    ...mesh,
    vertices: [...mesh.vertices, { id, x, y }],
    edges: [
      ...withoutWall([a, b], mesh).edges,
      { startID: a, endID: id },
      { startID: id, endID: b },
    ],
    doors: splitDoors([a, b], id, { x, y }, mesh),
    cutouts:
      mesh.cutouts?.includes(a) && mesh.cutouts.includes(b)
        ? [...mesh.cutouts, id]
        : mesh.cutouts,
  };
}

/** Length that a wall next to a sliding one gains per cm of offset. */
export function lengthPerOffset(guide: Line, normal: Point): number {
  const sine = cross(guide.dir, { x: normal.y, y: -normal.x });
  return Math.abs(sine) < MIN_SLIDE_SINE ? 0 : 1 / dot(guide.dir, normal);
}

/** What a click with the wall tool points at. */
export type WallTarget = {
  point: Point;
  /** The existing corner at this place. */
  corner?: number;
  /** The wall that a new corner splits here. */
  wall?: WallID;
};

/**
 * Adds a corner and, when a wall was started, the wall up to it.
 *
 * @returns the new mesh and the corner that the next wall starts from. Reaching
 * a wall or a corner that already has one ends the drawing.
 */
export function drawWallTo(
  start: number | undefined,
  { point, corner, wall }: WallTarget,
  mesh: PolygonMesh
): { mesh: PolygonMesh; start?: number } {
  if (start !== undefined && start === corner) return { mesh };

  const id = corner ?? getFreeID(mesh.vertices);
  const { x, y } = point;
  const withCorner =
    corner !== undefined
      ? mesh
      : wall
        ? splitWall(wall, point, mesh)
        : { ...mesh, vertices: [...mesh.vertices, { id, x, y }] };
  if (start === undefined) {
    return { mesh: withCorner, start: wall ? undefined : id };
  }

  const joined = neighborsOf(id, withCorner);
  const connected = joined.some((neighbor) => neighbor.id === start)
    ? withCorner
    : {
        ...withCorner,
        edges: [...withCorner.edges, { startID: start, endID: id }],
      };
  return { mesh: connected, start: joined.length > 0 ? undefined : id };
}

export function addRectangle(
  from: Point,
  to: Point,
  mesh: PolygonMesh,
  cutout = false
): PolygonMesh {
  const first = getFreeID(mesh.vertices);
  const corners = [from, { x: to.x, y: from.y }, to, { x: from.x, y: to.y }];
  return {
    ...mesh,
    vertices: [
      ...mesh.vertices,
      ...corners.map(({ x, y }, i) => ({ id: first + i, x, y })),
    ],
    edges: [
      ...mesh.edges,
      ...corners.map((_, i) => ({
        startID: first + i,
        endID: first + ((i + 1) % corners.length),
      })),
    ],
    cutouts: cutout
      ? [...(mesh.cutouts ?? []), ...corners.map((_, i) => first + i)]
      : mesh.cutouts,
  };
}
