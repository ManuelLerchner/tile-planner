import { Point } from "../../../../types/Plan";

/** An infinite line; the direction has length 1. */
export type Line = { anchor: Point; dir: Point };

export const SAME_POINT = 1e-6;

export const cross = (a: Point, b: Point) => a.x * b.y - a.y * b.x;
export const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y;
export const minus = (a: Point, b: Point): Point => ({
  x: a.x - b.x,
  y: a.y - b.y,
});
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);

export const along = ({ anchor, dir }: Line, t: number): Point => ({
  x: anchor.x + t * dir.x,
  y: anchor.y + t * dir.y,
});

/** Undefined when the points coincide. */
export function lineThrough(a: Point, b: Point): Line | undefined {
  const length = distance(a, b);
  if (length < SAME_POINT) return undefined;
  const { x, y } = minus(b, a);
  return { anchor: a, dir: { x: x / length, y: y / length } };
}

/** How far along the line its closest place to the point is. */
export const position = (point: Point, { anchor, dir }: Line) =>
  dot(minus(point, anchor), dir);

export const project = (point: Point, line: Line) =>
  along(line, position(point, line));

/** Undefined when the sine of the angle between the lines is below the limit. */
export function intersect(
  a: Line,
  b: Line,
  minSine: number
): Point | undefined {
  const sine = cross(a.dir, b.dir);
  if (Math.abs(sine) < minSine) return undefined;
  return along(a, cross(minus(b.anchor, a.anchor), b.dir) / sine);
}

export function distanceToSegment(point: Point, a: Point, b: Point): number {
  const line = lineThrough(a, b);
  if (!line) return distance(point, a);
  const t = Math.min(Math.max(position(point, line), 0), distance(a, b));
  return distance(point, along(line, t));
}
