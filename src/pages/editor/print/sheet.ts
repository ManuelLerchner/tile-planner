import { Point } from "../../../types/Plan";
import { bounds, pointInPolygon, Rect } from "../TilePlanner/layout/geometry";
import { labelSpot } from "../TilePlanner/layout/labelSpot";

export type Orientation = "portrait" | "landscape";

/** A4; all lengths in mm. */
export const PAPER = {
  portrait: { width: 210, height: 297 },
  landscape: { width: 297, height: 210 },
};
export const MARGIN = 10;
const HEADER_AND_FOOTER = 40;
/** Room for the dimension lines around the plan. */
const DIMENSIONS = 11;

const SCALES = [5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200, 250, 500];

export type SheetLayout = {
  orientation: Orientation;
  /** The n in 1:n. */
  scale: number;
  drawing: { width: number; height: number };
};

function fit(room: Rect, orientation: Orientation): SheetLayout {
  const { width, height } = PAPER[orientation];
  const drawing = {
    width: width - 2 * MARGIN,
    height: height - 2 * MARGIN - HEADER_AND_FOOTER,
  };
  // Rooms are in cm, paper is in mm.
  const needed = Math.max(
    (room.w * 10) / (drawing.width - 2 * DIMENSIONS),
    (room.h * 10) / (drawing.height - 2 * DIMENSIONS)
  );
  const scale = SCALES.find((s) => s >= needed) ?? Math.ceil(needed);
  return { orientation, scale, drawing };
}

/** Picks the largest standard scale that fits, turning the page if allowed. */
export function layoutSheet(
  room: Rect,
  orientation: Orientation | "auto"
): SheetLayout {
  if (orientation !== "auto") return fit(room, orientation);
  const portrait = fit(room, "portrait");
  const landscape = fit(room, "landscape");
  if (portrait.scale !== landscape.scale) {
    return portrait.scale < landscape.scale ? portrait : landscape;
  }
  return room.w > room.h ? landscape : portrait;
}

/** Space for the 3D picture between the header and its caption, in mm. */
export function photoArea(orientation: Orientation) {
  const { width, height } = PAPER[orientation];
  return { width: width - 2 * MARGIN, height: height - 2 * MARGIN - 26 };
}

/** Length in cm of a scale bar that stays between about 10 and 50 mm. */
export function scaleBar(scale: number): number {
  return (
    [500, 200, 100, 50, 20, 10].find((cm) => (cm * 10) / scale <= 50) ?? 1000
  );
}

/** Average glyph width relative to the font size. */
const GLYPH = 0.53;
const LABEL_MM = { min: 1.2, max: 2.6, step: 0.1 };
/** Free space around a label, relative to its size. */
const LABEL_PADDING = 1.1;

/**
 * The largest font size, in mm, at which a text around the label spot stays
 * inside the shape. Undefined when even the smallest does not fit.
 */
export function fitLabel(
  shape: Point[],
  text: string,
  mmPerCm: number,
  holes: Point[][] = []
): { size: number; upright: boolean } | undefined {
  const { x, y } = labelSpot(shape, holes);
  const { w, h } = bounds(shape);
  const fits = (size: number, upright: boolean) => {
    const along = (text.length * GLYPH * size * LABEL_PADDING) / mmPerCm / 2;
    const across = (size * LABEL_PADDING) / mmPerCm / 2;
    const [dx, dy] = upright ? [across, along] : [along, across];
    const corners = [-1, 1].flatMap((i) =>
      [-1, 1].map((j) => ({ x: x + i * dx, y: y + j * dy }))
    );
    return (
      corners.every((corner) => pointInPolygon(corner, shape)) &&
      // Corners of a notch or hole can poke into the text between its corners.
      ![shape, ...holes].flat().some((p) => Math.abs(p.x - x) < dx && Math.abs(p.y - y) < dy)
    );
  };

  for (let size = LABEL_MM.max; size > LABEL_MM.min - 1e-6; size -= LABEL_MM.step) {
    for (const upright of h > w ? [true, false] : [false, true]) {
      if (fits(size, upright)) return { size, upright };
    }
  }
  return undefined;
}
