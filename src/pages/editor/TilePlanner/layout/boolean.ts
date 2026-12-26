import polygonClipping, { MultiPolygon, Ring } from "polygon-clipping";
import { Point } from "../../../../types/Plan";
import { signedArea } from "./geometry";

export type Region = { outer: Point[]; holes: Point[][] };

/**
 * Steps per cm that corners are rounded to. Nearly equal ones can make the
 * library fail, which a coarser grid avoids; all are far below a visible size.
 */
const GRIDS = [1e6, 1e4, 1e2];

const toRing = (polygon: Point[], grid: number): Ring =>
  polygon.map(({ x, y }) => [
    Math.round(x * grid) / grid,
    Math.round(y * grid) / grid,
  ]);

function combine(
  operation: "difference" | "intersection",
  polygon: Point[],
  others: Point[][]
): Region[] {
  let failure: unknown;
  for (const grid of GRIDS) {
    try {
      return toRegions(
        polygonClipping[operation](
          [toRing(polygon, grid)],
          ...others.map((other) => [toRing(other, grid)])
        )
      );
    } catch (error) {
      failure = error;
    }
  }
  throw failure;
}

const toRegions = (result: MultiPolygon): Region[] =>
  result.map((rings) => {
    // Rings repeat their first point at the end.
    const [outer, ...holes] = rings.map((ring) =>
      ring.slice(0, -1).map(([x, y]) => ({ x, y }))
    );
    return { outer, holes };
  });

/** What is left of the polygon outside of all the others. */
export const subtract = (polygon: Point[], others: Point[][]): Region[] =>
  others.length === 0
    ? [{ outer: polygon, holes: [] }]
    : combine("difference", polygon, others);

export const overlap = (a: Point[], b: Point[]): Region[] =>
  combine("intersection", a, [b]);

export const regionArea = ({ outer, holes }: Region) =>
  Math.abs(signedArea(outer)) -
  holes.reduce((sum, hole) => sum + Math.abs(signedArea(hole)), 0);

/** Area to be tiled, in cm². */
export const floorArea = (rooms: Point[][], cutouts: Point[][]) =>
  rooms
    .filter((room) => room.length > 2)
    .flatMap((room) => subtract(room, cutouts))
    .reduce((sum, region) => sum + regionArea(region), 0);
