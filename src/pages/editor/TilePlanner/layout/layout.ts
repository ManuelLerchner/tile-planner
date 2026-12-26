import { Plan, Point } from "../../../../types/Plan";
import { TileMode } from "../../../../types/TileMode";
import { regionArea, subtract } from "./boolean";
import { bounds, clipToRect, minWidth, Rect, rotate } from "./geometry";

export type LayoutOptions = Omit<Plan, "mesh">;

export type Piece = {
  room: number;
  col: number;
  row: number;
  /** Counts the pieces that a cutout splits a tile into. */
  part: number;
  shape: Point[];
  /** Cutouts that lie entirely inside the piece. */
  holes: Point[][];
  /** The uncut tile this piece comes from, in the frame of the tiles. */
  tile: Rect;
  /** The shape in the frame of the tiles, which is how it is marked and cut. */
  cut: Point[];
  cutHoles: Point[][];
  /** Size along the edges of the tile. */
  width: number;
  height: number;
  minWidth: number;
  full: boolean;
};

/** Tiles lie parallel to the axes in their own frame, turned by the angle. */
export type TileFrame = { origin: Point; angle: number };

export type Layout = {
  frame: TileFrame;
  pieces: Piece[];
  /** Set when the tiles are too small for the room to be laid out. */
  tooManyTiles: boolean;
};

const MAX_TILES = 20000;
/** Thinner strips disappear in the joint along the wall. */
const MIN_PIECE_CM = 0.1;

/**
 * Shift of each row in the wild pattern, in tile widths. Fixed instead of random,
 * so that a plan always looks the same. Joints of neighbouring rows stay at least
 * a quarter tile apart, and the steps do not add up to a visible staircase.
 */
export const WILD_SHIFTS = [0, 0.4, 0.15, 0.65, 0.3, 0.85, 0.55, 0.25, 0.7];

/** How far the pattern moves a tile out of the plain grid, in tiles (0 to 1). */
function patternShift(mode: TileMode, col: number, row: number): Point {
  switch (mode) {
    case "Interlaced 1":
      return { x: row % 2 !== 0 ? 0.5 : 0, y: 0 };
    case "Interlaced 2":
      return { x: 0, y: col % 2 !== 0 ? 0.5 : 0 };
    case "Wild": {
      const count = WILD_SHIFTS.length;
      return { x: WILD_SHIFTS[((row % count) + count) % count], y: 0 };
    }
    default:
      return { x: 0, y: 0 };
  }
}

export const patternAngle = (mode: TileMode) =>
  mode === "Diagonal" ? Math.PI / 4 : 0;

/** Corners of an uncut tile in the plan. */
export function tileOutline(
  { x, y, w, h }: Rect,
  { origin, angle }: TileFrame
): Point[] {
  return [
    { x, y },
    { x: x + w, y },
    { x: x + w, y: y + h },
    { x, y: y + h },
  ].map((corner) => rotate(corner, angle, origin));
}

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export function computeLayout(
  rooms: Point[][],
  { tileDims: [w, h], tileOffset, tileMode, grout }: LayoutOptions,
  /** Shapes that stay without tiles. */
  cutouts: Point[][] = []
): Layout {
  const angle = patternAngle(tileMode);
  const layout: Layout = {
    frame: { origin: { x: 0, y: 0 }, angle },
    pieces: [],
    tooManyTiles: false,
  };
  const closedRooms = rooms.filter((room) => room.length > 2);
  if (closedRooms.length === 0 || !(w > 0 && h > 0)) return layout;

  const joint = grout > 0 ? grout : 0;
  const pitchX = w + joint;
  const pitchY = h + joint;
  const all = bounds(closedRooms.flat());
  const origin = { x: all.x + tileOffset.x, y: all.y + tileOffset.y };
  layout.frame.origin = origin;

  const turn = (points: Point[]) =>
    points.map((corner) => rotate(corner, -angle, origin));
  const turnBack = (points: Point[]) =>
    points.map((corner) => rotate(corner, angle, origin));
  const gaps = cutouts.map((cutout) => {
    const polygon = turn(cutout);
    return { polygon, box: bounds(polygon) };
  });

  rooms.forEach((room, roomIndex) => {
    if (room.length < 3 || layout.tooManyTiles) return;
    const turned = turn(room);
    const box = bounds(turned);
    // One extra tile per side covers the shift of the patterns.
    const colStart = Math.floor((box.x - origin.x) / pitchX) - 1;
    const colEnd = Math.ceil((box.x + box.w - origin.x) / pitchX) + 1;
    const rowStart = Math.floor((box.y - origin.y) / pitchY) - 1;
    const rowEnd = Math.ceil((box.y + box.h - origin.y) / pitchY) + 1;

    if ((colEnd - colStart) * (rowEnd - rowStart) > MAX_TILES) {
      layout.tooManyTiles = true;
      return;
    }

    for (let col = colStart; col < colEnd; col++) {
      for (let row = rowStart; row < rowEnd; row++) {
        const shift = patternShift(tileMode, col, row);
        const tile = {
          x: origin.x + (col + shift.x) * pitchX,
          y: origin.y + (row + shift.y) * pitchY,
          w,
          h,
        };
        const inRoom = clipToRect(turned, tile);
        if (inRoom.length < 3) continue;
        const touching = gaps
          .filter(({ box }) => overlaps(box, tile))
          .map(({ polygon }) => polygon);

        subtract(inRoom, touching).forEach((region, part) => {
          const { outer: cut, holes: cutHoles } = region;
          const narrowest = minWidth(cut);
          const area = regionArea(region);
          if (narrowest < MIN_PIECE_CM || area < MIN_PIECE_CM ** 2) return;
          const size = bounds(cut);
          layout.pieces.push({
            room: roomIndex,
            col,
            row,
            part,
            shape: turnBack(cut),
            holes: cutHoles.map(turnBack),
            tile,
            cut,
            cutHoles,
            width: size.w,
            height: size.h,
            minWidth: narrowest,
            full: w * h - area < 0.01,
          });
        });
      }
    }
  });

  if (layout.tooManyTiles) layout.pieces = [];
  return layout;
}
