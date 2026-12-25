import { Plan, Point } from "../../../../types/Plan";
import { bounds, clipToRect, minWidth, Rect, signedArea } from "./geometry";

export type LayoutOptions = Omit<Plan, "mesh">;

export type Piece = {
  room: number;
  col: number;
  row: number;
  /** The uncut tile this piece comes from. */
  tile: Rect;
  shape: Point[];
  width: number;
  height: number;
  minWidth: number;
  full: boolean;
};

export type Layout = {
  pieces: Piece[];
  /** Set when the tiles are too small for the room to be laid out. */
  tooManyTiles: boolean;
};

const MAX_TILES = 20000;
/** Thinner strips disappear in the joint along the wall. */
const MIN_PIECE_CM = 0.1;

export function computeLayout(
  rooms: Point[][],
  { tileDims: [w, h], tileOffset, tileMode, grout }: LayoutOptions
): Layout {
  const layout: Layout = { pieces: [], tooManyTiles: false };
  const closedRooms = rooms.filter((room) => room.length > 2);
  if (closedRooms.length === 0 || !(w > 0 && h > 0)) return layout;

  const joint = grout > 0 ? grout : 0;
  const pitchX = w + joint;
  const pitchY = h + joint;
  const all = bounds(closedRooms.flat());
  const originX = all.x + tileOffset.x;
  const originY = all.y + tileOffset.y;

  rooms.forEach((room, roomIndex) => {
    if (room.length < 3 || layout.tooManyTiles) return;
    const box = bounds(room);
    // One extra tile per side covers the half-tile shift of the brick patterns.
    const colStart = Math.floor((box.x - originX) / pitchX) - 1;
    const colEnd = Math.ceil((box.x + box.w - originX) / pitchX) + 1;
    const rowStart = Math.floor((box.y - originY) / pitchY) - 1;
    const rowEnd = Math.ceil((box.y + box.h - originY) / pitchY) + 1;

    if ((colEnd - colStart) * (rowEnd - rowStart) > MAX_TILES) {
      layout.tooManyTiles = true;
      return;
    }

    for (let col = colStart; col < colEnd; col++) {
      for (let row = rowStart; row < rowEnd; row++) {
        const shiftX = tileMode === "Interlaced 1" && row % 2 !== 0;
        const shiftY = tileMode === "Interlaced 2" && col % 2 !== 0;
        const tile = {
          x: originX + (col + (shiftX ? 0.5 : 0)) * pitchX,
          y: originY + (row + (shiftY ? 0.5 : 0)) * pitchY,
          w,
          h,
        };
        const shape = clipToRect(room, tile);
        if (shape.length < 3) continue;
        const narrowest = minWidth(shape);
        const area = Math.abs(signedArea(shape));
        if (narrowest < MIN_PIECE_CM || area < MIN_PIECE_CM ** 2) continue;

        const size = bounds(shape);
        layout.pieces.push({
          room: roomIndex,
          col,
          row,
          tile,
          shape,
          width: size.w,
          height: size.h,
          minWidth: narrowest,
          full: w * h - area < 0.01,
        });
      }
    }
  });

  if (layout.tooManyTiles) layout.pieces = [];
  return layout;
}
