import { Point } from "../../../../types/Plan";
import { computeCutPlan } from "./cutPlan";
import { DoorSpan } from "./doors";
import { Fixtures } from "./fixtures";
import { bounds, rotate } from "./geometry";
import { computeLayout, LayoutOptions, patternAngle, Piece } from "./layout";
import { distanceToSegment } from "./lines";
import { outline } from "./measure";

/** Total clipped tiles across all candidates; keeps the search under ~1 s. */
const TILE_BUDGET = 200000;
/**
 * How many ordinary cuts one narrow cut is worth avoiding. Narrow strips break
 * easily and look bad, but should not cost whole tiles all over the room.
 */
const NARROW_PENALTY = 2;
/** On top of that in a doorway, where everybody sees and steps on it. */
const DOOR_PENALTY = 4;
/** How far a piece may be from a door and still lie in it, in cm. */
const DOOR_REACH = 1;

const ZERO = { x: 0, y: 0 };

const mod = (value: number, period: number) =>
  ((value % period) + period) % period;

/** Offsets worth trying on one axis: tiles flush with a wall, plus a sweep. */
function candidates(
  walls: number[],
  size: number,
  pitch: number,
  period: number,
  limit: number
): number[] {
  const flush = walls.flatMap((wall) => [
    mod(wall, period),
    mod(wall - size, period),
  ]);
  const sweep = Array.from(
    { length: limit },
    (_, i) => Math.round(((i * period) / limit) * 10) / 10
  );
  const unique = new Set(
    [...flush, ...flush.map((o) => mod(o + pitch / 2, period)), ...sweep].map(
      (o) => Math.round(o * 100) / 100
    )
  );
  return Array.from(unique).slice(0, limit);
}

function liesIn({ from, to }: DoorSpan, { shape }: Piece): boolean {
  // The middle of the door would miss tiles that only cover its sides.
  const spots = [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => ({
    x: from.x + t * (to.x - from.x),
    y: from.y + t * (to.y - from.y),
  }));
  return outline(shape).some(([a, b]) =>
    spots.some((spot) => distanceToSegment(spot, a, b) < DOOR_REACH)
  );
}

/** Compares scores by their first differing entry; lower wins. */
function isBetter(score: number[], than: number[]): boolean {
  const diff = score
    .map((value, i) => value - than[i])
    .find((delta) => Math.abs(delta) > 1e-6);
  return diff !== undefined && diff < 0;
}

/**
 * Finds the offset with the fewest cuts, where narrow ones weigh more, and then
 * the fewest tiles to buy. Never returns anything worse than the current offset.
 */
export function findBestOffset(
  rooms: Point[][],
  options: LayoutOptions,
  narrowLimit: number,
  { doors, cutouts }: Fixtures = { doors: [], cutouts: [] }
): Point {
  const score = (tileOffset: Point) => {
    const layout = computeLayout(rooms, { ...options, tileOffset }, cutouts);
    const plan = computeCutPlan(layout, narrowLimit);
    const narrowest = Math.min(...layout.pieces.map((p) => p.minWidth));
    const inDoors =
      doors.length === 0
        ? 0
        : layout.pieces.filter(
            (piece) =>
              !piece.full &&
              piece.minWidth < narrowLimit &&
              doors.some((door) => liesIn(door, piece))
          ).length;
    return [
      plan.cutPieces +
        NARROW_PENALTY * plan.narrowPieces +
        DOOR_PENALTY * inDoors,
      plan.tilesWithReuse,
      -narrowest,
    ];
  };

  const corners = rooms.filter((room) => room.length > 2).flat();
  const current = computeLayout(rooms, options, cutouts);
  if (corners.length === 0 || current.tooManyTiles) return options.tileOffset;

  const box = bounds(corners);
  const angle = patternAngle(options.tileMode);
  // Search along the tile edges, where the pattern repeats.
  const walls = [...corners, ...cutouts.flat()].map((corner) =>
    rotate({ x: corner.x - box.x, y: corner.y - box.y }, -angle, ZERO)
  );
  const [w, h] = options.tileDims;
  const pitchX = w + options.grout;
  const pitchY = h + options.grout;
  const evaluations = TILE_BUDGET / Math.max(current.pieces.length, 1);
  const perAxis = Math.min(40, Math.max(4, Math.floor(Math.sqrt(evaluations))));

  const xs = candidates(
    walls.map((c) => c.x),
    w,
    pitchX,
    options.tileMode === "Interlaced 2" ? 2 * pitchX : pitchX,
    perAxis
  );
  const ys = candidates(
    walls.map((c) => c.y),
    h,
    pitchY,
    options.tileMode === "Interlaced 1" ? 2 * pitchY : pitchY,
    perAxis
  );

  let best = options.tileOffset;
  let bestScore = score(best);
  for (const x of xs) {
    for (const y of ys) {
      const candidate = rotate({ x, y }, angle, ZERO);
      const candidateScore = score(candidate);
      if (isBetter(candidateScore, bestScore)) {
        best = candidate;
        bestScore = candidateScore;
      }
    }
  }
  return best;
}
