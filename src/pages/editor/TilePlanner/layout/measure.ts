import { Point } from "../../../../types/Plan";
import {
  distance,
  distanceToSegment,
  intersect,
  Line,
  lineThrough,
  project,
} from "./lines";

export type Segment = [Point, Point];

const MIN_SINE = 0.02;

export const outline = (polygon: Point[]): Segment[] =>
  polygon.map((p, i) => [p, polygon[(i + 1) % polygon.length]]);

/**
 * Where a measurement starts or ends: at a corner of a wall or tile, else on
 * their edges, and straight across or up from its start if that is close.
 * Never rounds, because it has to show what is there.
 */
export function snapMeasure(
  point: Point,
  start: Point | undefined,
  segments: Segment[],
  tolerance: number
): Point {
  const near = segments.filter(
    ([a, b]) => distanceToSegment(point, a, b) <= tolerance
  );
  const closest = (points: Point[]) =>
    points
      .filter((p) => distance(p, point) <= tolerance)
      .sort((a, b) => distance(a, point) - distance(b, point))[0];
  const lines = near.flatMap(([a, b]) => lineThrough(a, b) ?? []);

  const corner = closest(near.flat());
  if (corner) return corner;

  const straight = (
    start
      ? [
          { x: 1, y: 0 },
          { x: 0, y: 1 },
        ]
      : []
  )
    .map((dir): Line => ({ anchor: start!, dir }))
    .filter((line) => distance(project(point, line), point) <= tolerance);
  return (
    closest(
      straight.flatMap((a) =>
        lines.flatMap((b) => intersect(a, b, MIN_SINE) ?? [])
      )
    ) ??
    closest(lines.map((line) => project(point, line))) ??
    closest(straight.map((line) => project(point, line))) ??
    point
  );
}
