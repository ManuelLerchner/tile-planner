import { Plan, Point } from "../../../../types/Plan";
import { floorArea } from "./boolean";
import { bounds, signedArea } from "./geometry";
import { Layout, Piece } from "./layout";

export type CutGroup = {
  label: string;
  width: number;
  height: number;
  /** False for notched or angled pieces, which need a template. */
  rectangular: boolean;
  narrow: boolean;
  pieces: Piece[];
};

export type CutPlan = {
  fullTiles: number;
  cutPieces: number;
  narrowPieces: number;
  /** Tiles to buy when every cut uses a fresh tile. */
  tilesWithoutReuse: number;
  /** Tiles to buy when offcuts are reused. */
  tilesWithReuse: number;
  groups: CutGroup[];
};

/** Material lost to the saw blade. */
const KERF_CM = 0.3;
const EPS = 1e-6;
/** For breakage and later repairs. */
const SPARE = 0.1;

export const withSpare = (tiles: number) => Math.ceil(tiles * (1 + SPARE));

const round = (value: number) => Math.round(value * 10) / 10 + 0;

export function groupLabel(index: number): string {
  const letter = String.fromCharCode(65 + (index % 26));
  return index < 26 ? letter : groupLabel(Math.floor(index / 26) - 1) + letter;
}

/** Equal for pieces that can be cut from the same template without flipping. */
function shapeKey({ cut, cutHoles }: Piece): string {
  const box = bounds(cut);
  const key = (points: Point[]) =>
    points
      .map((p) => `${round(p.x - box.x)},${round(p.y - box.y)}`)
      .sort()
      .join(" ");
  return [key(cut), ...cutHoles.map(key).sort()].join("|");
}

/**
 * Greedy guillotine packing of cut pieces onto tiles. Pieces keep their
 * orientation and occupy their bounding box, so the result never
 * underestimates what the pieces themselves need.
 */
export function packCuts(cuts: Piece[]): number {
  let tiles = 0;
  const offcuts: { w: number; h: number }[] = [];
  const sorted = [...cuts].sort(
    (a, b) => b.width * b.height - a.width * a.height
  );

  for (const { width, height, tile } of sorted) {
    let best = -1;
    offcuts.forEach((o, i) => {
      if (o.w + EPS < width || o.h + EPS < height) return;
      if (best < 0 || o.w * o.h < offcuts[best].w * offcuts[best].h) best = i;
    });

    let source = { w: tile.w, h: tile.h };
    if (best >= 0) source = offcuts.splice(best, 1)[0];
    else tiles++;

    const restW = source.w - width - KERF_CM;
    const restH = source.h - height - KERF_CM;
    // Of the two possible cut orders, keep the one with the largest offcut.
    const [right, top] =
      restW * source.h > restH * source.w
        ? [
            { w: restW, h: source.h },
            { w: width, h: restH },
          ]
        : [
            { w: restW, h: height },
            { w: source.w, h: restH },
          ];
    for (const rest of [right, top]) {
      if (rest.w > 0 && rest.h > 0) offcuts.push(rest);
    }
  }
  return tiles;
}

/** Room area and tile count, without and with the waste from cutting. */
export function tileNeed(
  rooms: Point[][],
  [width, height]: Plan["tileDims"],
  { tilesWithoutReuse }: CutPlan,
  cutouts: Point[][] = []
) {
  const tileArea = width * height;
  const net = floorArea(rooms, cutouts);
  const need = (area: number) => ({
    squareMeters: area / 10000,
    tiles: tileArea > 0 ? area / tileArea : 0,
  });
  return { net: need(net), gross: need(tilesWithoutReuse * tileArea) };
}

export function computeCutPlan(
  { pieces }: Layout,
  narrowLimit: number
): CutPlan {
  const cuts = pieces.filter((piece) => !piece.full);
  const fullTiles = pieces.length - cuts.length;

  const byShape = new Map<string, Piece[]>();
  for (const piece of cuts) {
    const key = shapeKey(piece);
    byShape.set(key, [...(byShape.get(key) ?? []), piece]);
  }

  const groups = Array.from(byShape.values())
    .sort(
      (a, b) =>
        b.length - a.length ||
        b[0].width * b[0].height - a[0].width * a[0].height
    )
    .map((group, index) => ({
      label: groupLabel(index),
      width: round(group[0].width),
      height: round(group[0].height),
      rectangular: isRectangle(group[0]),
      narrow: group[0].minWidth < narrowLimit,
      pieces: group,
    }));

  return {
    fullTiles,
    cutPieces: cuts.length,
    narrowPieces: cuts.filter((piece) => piece.minWidth < narrowLimit).length,
    tilesWithoutReuse: pieces.length,
    tilesWithReuse: fullTiles + packCuts(cuts),
    groups,
  };
}

function isRectangle({ cut, cutHoles, width, height }: Piece): boolean {
  if (cutHoles.length > 0) return false;
  return Math.abs(width * height - Math.abs(signedArea(cut))) < 0.01;
}
