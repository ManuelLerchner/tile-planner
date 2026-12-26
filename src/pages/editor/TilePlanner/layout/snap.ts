import { PolygonMesh } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import {
  along,
  distance,
  dot,
  intersect,
  Line,
  lineThrough,
  minus,
  position,
  project,
  SAME_POINT,
} from "./lines";
import {
  cornerOf,
  lengthPerOffset,
  neighborsOf,
  slideLine,
  WallID,
  wallNormal,
} from "./walls";

/** Lines closer in angle than about 1° meet too far off to be a useful corner. */
const MIN_SINE = 0.02;

const AXES: Point[] = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
];
const DIAGONALS: Point[] = [
  { x: Math.SQRT1_2, y: Math.SQRT1_2 },
  { x: Math.SQRT1_2, y: -Math.SQRT1_2 },
];

/** About 5°. */
const STRAIGHT_COSINE = 0.996;

/** Lengths snap to this many cm when nothing else sets them. */
const STEP = 1;
const toStep = (length: number) => Math.round(length / STEP) * STEP;

const wallLines = (mesh: PolygonMesh): Line[] =>
  mesh.edges.flatMap(({ startID, endID }) => {
    const [start, end] = [cornerOf(startID, mesh), cornerOf(endID, mesh)];
    return (start && end && lineThrough(start, end)) ?? [];
  });

/** Parallel and perpendicular to the walls, for rooms at an angle. */
const wallDirections = (walls: Line[]): Point[] =>
  walls.flatMap(({ dir }) => [dir, { x: -dir.y, y: dir.x }]);

/** The unit vector of a direction, straightened if it nearly is and may be. */
export function snapDirection(
  direction: Point,
  mesh: PolygonMesh | undefined
): Point | undefined {
  const length = Math.hypot(direction.x, direction.y);
  if (length === 0) return undefined;
  const unit = { x: direction.x / length, y: direction.y / length };
  if (!mesh) return unit;
  const [straight] = [...AXES, ...wallDirections(wallLines(mesh)), ...DIAGONALS]
    .map((dir) => ({ dir, cosine: dot(dir, unit) }))
    .filter(({ cosine }) => Math.abs(cosine) >= STRAIGHT_COSINE)
    .sort((a, b) => Math.abs(b.cosine) - Math.abs(a.cosine));
  if (!straight) return unit;
  const sign = Math.sign(straight.cosine);
  // Adding 0 turns -0 into 0.
  return { x: sign * straight.dir.x + 0, y: sign * straight.dir.y + 0 };
}

function snapLines(mesh: PolygonMesh, neighbors: Point[]): Line[] {
  const walls = wallLines(mesh);
  const wallDirs = wallDirections(walls);
  const through = (anchors: Point[], dirs: Point[]) =>
    anchors.flatMap((anchor) => dirs.map((dir) => ({ anchor, dir })));

  // Of equal lines the first one wins. Starting at a neighbor, whole steps
  // along the line give the wall in between a whole length.
  return [
    ...through(neighbors, [...AXES, ...wallDirs, ...DIAGONALS]),
    ...walls,
    ...through(mesh.vertices, AXES),
  ];
}

/**
 * Moves a point onto nearby extensions of walls, right angles and alignments
 * with corners. Where two of them meet, the point goes there; what they leave
 * open is rounded to whole steps.
 *
 * @param mesh without the point itself and its walls, as those move with it
 * @param neighbors corners that the point is or will be connected to
 * @param mayCover whether the point may lie exactly on another corner
 * @returns the point and where the lines come from that it was snapped to
 */
export function snapPoint(
  point: Point,
  mesh: PolygonMesh,
  neighbors: Point[],
  tolerance: number,
  mayCover = false
): { point: Point; anchors: Point[] } {
  // Two corners in one place would leave a wall without length.
  const isFree = (p: Point) =>
    mayCover || mesh.vertices.every((v) => distance(v, p) > SAME_POINT);
  const byDistance = (a: Point, b: Point) =>
    distance(a, point) - distance(b, point);

  const lines = snapLines(mesh, neighbors)
    .map((line) => ({ line, gap: distance(project(point, line), point) }))
    .filter(({ gap }) => gap <= tolerance)
    .sort((a, b) => a.gap - b.gap)
    .map(({ line }) => line);

  const [crossing] = lines
    .flatMap((a, i) =>
      lines.slice(i + 1).flatMap((b) => intersect(a, b, MIN_SINE) ?? [])
    )
    .filter((p) => distance(p, point) <= tolerance && isFree(p))
    .sort(byDistance);
  const snapped =
    crossing ??
    lines
      .map((line) => along(line, toStep(position(point, line))))
      .find(isFree);
  if (!snapped) {
    const rounded = { x: toStep(point.x), y: toStep(point.y) };
    return { point: isFree(rounded) ? rounded : point, anchors: [] };
  }

  return {
    point: snapped,
    anchors: lines
      .filter((line) => distance(project(snapped, line), snapped) < SAME_POINT)
      .map((line) => line.anchor),
  };
}

/**
 * Lines a wall up with nearby corners while it is moved sideways. Otherwise the
 * wall next to it gets a whole length.
 */
export function snapWall(
  wall: WallID,
  offset: number,
  mesh: PolygonMesh,
  tolerance: number
): { offset: number; anchors: Point[] } {
  const normal = wallNormal(wall, mesh);
  const start = cornerOf(wall[0], mesh);
  if (!normal || !start) return { offset, anchors: [] };

  // On a line with these the walls in between would lose their length.
  const adjacent = wall.flatMap((id) => neighborsOf(id, mesh));
  const [aligned] = mesh.vertices
    .filter((vertex) => !adjacent.includes(vertex))
    .map((anchor) => ({ anchor, at: dot(minus(anchor, start), normal) }))
    .filter(({ at }) => Math.abs(at - offset) <= tolerance)
    .sort((a, b) => Math.abs(a.at - offset) - Math.abs(b.at - offset));
  if (aligned) return { offset: aligned.at, anchors: [aligned.anchor] };

  const guide = slideLine(wall[0], wall[1], mesh);
  const perOffset = guide ? lengthPerOffset(guide, normal) : 0;
  if (!guide || !perOffset) return { offset: toStep(offset), anchors: [] };
  const length = distance(guide.anchor, start);
  return {
    offset: (toStep(length + offset * perOffset) - length) / perOffset,
    anchors: [],
  };
}
