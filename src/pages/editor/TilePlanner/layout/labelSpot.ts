import { Point } from "../../../../types/Plan";
import { bounds, centroid, pointInPolygon } from "./geometry";
import { distanceToSegment } from "./lines";
import { outline } from "./measure";

const STEPS = 9;

/**
 * Where a label goes: the center of mass, or for shapes that are open there,
 * such as an L or a tile around a pipe, a spot far from all edges.
 */
export function labelSpot(shape: Point[], holes: Point[][] = []): Point {
  const isInside = (p: Point) =>
    pointInPolygon(p, shape) && !holes.some((hole) => pointInPolygon(p, hole));
  const center = centroid(shape);
  if (isInside(center)) return center;

  const { x, y, w, h } = bounds(shape);
  const edges = [shape, ...holes].flatMap(outline);
  const steps = Array.from({ length: STEPS }, (_, i) => (i + 0.5) / STEPS);
  const [best] = steps
    .flatMap((i) => steps.map((j) => ({ x: x + i * w, y: y + j * h })))
    .filter(isInside)
    .map((spot) => ({
      spot,
      room: Math.min(...edges.map(([a, b]) => distanceToSegment(spot, a, b))),
    }))
    .sort((a, b) => b.room - a.room);
  return best?.spot ?? center;
}
