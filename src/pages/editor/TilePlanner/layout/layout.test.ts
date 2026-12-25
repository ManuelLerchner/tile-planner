import { Point } from "../../../../types/Plan";
import { computeCutPlan, CutPlan, groupLabel, packCuts, tileNeed } from "./cutPlan";
import { centroid, clipToRect, minWidth, signedArea } from "./geometry";
import {
  computeLayout,
  LayoutOptions,
  tileOutline,
  WILD_SHIFTS,
} from "./layout";
import { findBestOffset } from "./optimize";

const rect = (w: number, h: number, x = 0, y = 0): Point[] => [
  { x, y },
  { x: x + w, y },
  { x: x + w, y: y + h },
  { x, y: y + h },
];

const options = (over: Partial<LayoutOptions> = {}): LayoutOptions => ({
  tileDims: [25, 25],
  tileOffset: { x: 0, y: 0 },
  tileMode: "Straight",
  grout: 0,
  ...over,
});

const PATTERNS = [
  "Straight",
  "Interlaced 1",
  "Interlaced 2",
  "Wild",
  "Diagonal",
] as const;

const L_ROOM = [
  { x: 0, y: 0 },
  { x: 300, y: 0 },
  { x: 300, y: 130 },
  { x: 170, y: 130 },
  { x: 170, y: 260 },
  { x: 0, y: 260 },
];

const covered = (pieces: { shape: Point[] }[]) =>
  pieces.reduce((sum, p) => sum + Math.abs(signedArea(p.shape)), 0);

describe("computeLayout", () => {
  test("lays diagonal tiles at 45 degrees and measures cuts along the tile", () => {
    const diagonal = 25 * Math.SQRT2;
    const { pieces, frame } = computeLayout(
      [rect(4 * diagonal, 4 * diagonal)],
      options({ tileMode: "Diagonal" })
    );
    const full = pieces.filter((p) => p.full);
    const cuts = pieces.filter((p) => !p.full);
    // Tile corners meet the walls: only halves along them.
    expect(full).toHaveLength(24);
    expect(cuts).toHaveLength(16);
    for (const cut of cuts) {
      expect(cut.width).toBeCloseTo(25);
      expect(cut.height).toBeCloseTo(25);
      expect(Math.abs(signedArea(cut.shape))).toBeCloseTo((25 * 25) / 2);
    }
    const [a, c] = tileOutline(full[0].tile, frame);
    expect(Math.abs(c.x - a.x)).toBeCloseTo(Math.abs(c.y - a.y));
  });

  test("keeps the joints of the wild pattern apart, also where it repeats", () => {
    const gap = (i: number, step: number) => {
      const next = WILD_SHIFTS[(i + step) % WILD_SHIFTS.length];
      const distance = Math.abs(WILD_SHIFTS[i] - next);
      return Math.min(distance, 1 - distance);
    };
    WILD_SHIFTS.forEach((_, i) => {
      expect(gap(i, 1)).toBeGreaterThan(0.249);
      expect(gap(i, 2)).toBeGreaterThan(0.149);
    });
  });

  test("shifts the rows of the wild pattern above the origin too", () => {
    const { pieces } = computeLayout(
      [rect(250, 250)],
      options({ tileMode: "Wild", tileOffset: { x: 0, y: 100 } })
    );
    const shiftOf = (row: number) =>
      (pieces.find((p) => p.row === row)!.tile.x / 25 + 10) % 1;
    expect(shiftOf(-1)).toBeCloseTo(0.7);
    expect(shiftOf(-4)).toBeCloseTo(0.85);
  });

  test("does not count tiles that only touch a wall", () => {
    const { pieces } = computeLayout([rect(100, 100)], options());
    expect(pieces).toHaveLength(16);
    expect(pieces.every((p) => p.full)).toBe(true);
  });

  test("covers the room at any offset", () => {
    for (const x of [-200, -5, 0.05, 13, 900]) {
      const { pieces } = computeLayout(
        [rect(100, 100)],
        options({ tileOffset: { x, y: 0 } })
      );
      expect(covered(pieces)).toBeGreaterThan(100 * 100 - 100 * 0.1);
    }
  });

  test.each(PATTERNS)(
    "%s covers a concave room exactly, in either winding",
    (tileMode) => {
      const opts = options({ tileMode, tileOffset: { x: -7, y: -4 } });
      for (const room of [L_ROOM, [...L_ROOM].reverse()]) {
        const { pieces } = computeLayout([room], opts);
        expect(covered(pieces)).toBeCloseTo(300 * 130 + 170 * 130, 3);
      }
    }
  );

  test("grout widens the pitch", () => {
    // Four 24.7 cm tiles and three 0.4 cm joints fill 100 cm.
    const { pieces } = computeLayout(
      [rect(100, 100)],
      options({ tileDims: [24.7, 24.7], grout: 0.4 })
    );
    expect(pieces).toHaveLength(16);
    expect(pieces.every((p) => p.full)).toBe(true);
  });

  test("keeps rooms separate and ignores unfinished ones", () => {
    const rooms = [rect(50, 50), rect(10, 10).slice(0, 2), rect(50, 50, 100)];
    const { pieces } = computeLayout(rooms, options());
    expect(pieces.filter((p) => p.room === 0)).toHaveLength(4);
    expect(pieces.filter((p) => p.room === 2)).toHaveLength(4);
    expect(pieces).toHaveLength(8);
  });

  test("handles missing input and refuses absurd tile counts", () => {
    expect(computeLayout([], options()).pieces).toEqual([]);
    const bad = options({ tileDims: [NaN, 25] });
    expect(computeLayout([rect(100, 100)], bad).pieces).toEqual([]);
    const tiny = options({ tileDims: [0.5, 0.5] });
    expect(computeLayout([rect(1000, 1000)], tiny)).toMatchObject({
      pieces: [],
      tooManyTiles: true,
    });
  });
});

describe("geometry", () => {
  test("clips a diagonal wall", () => {
    const triangle = [
      { x: 0, y: 0 },
      { x: 20, y: 0 },
      { x: 0, y: 20 },
    ];
    const clipped = clipToRect(triangle, { x: 0, y: 0, w: 10, h: 10 });
    expect(Math.abs(signedArea(clipped))).toBeCloseTo(100);
  });

  test("finds the center of mass in either winding", () => {
    const triangle = [
      { x: 10, y: 10 },
      { x: 40, y: 10 },
      { x: 10, y: 40 },
    ];
    for (const shape of [triangle, [...triangle].reverse()]) {
      expect(centroid(shape).x).toBeCloseTo(20);
      expect(centroid(shape).y).toBeCloseTo(20);
    }
  });

  test("measures slivers across, not by bounding box", () => {
    const diagonalStrip = [
      { x: 0, y: 0 },
      { x: 20, y: 20 },
      { x: 19, y: 21 },
      { x: -1, y: 1 },
    ];
    expect(minWidth(diagonalStrip)).toBeCloseTo(Math.SQRT2);
  });
});

describe("cut plan", () => {
  test("reuses offcuts, including the saw kerf", () => {
    // 110 cm = 4 tiles + 10 cm: two 10 cm strips fit one 25 cm tile.
    const layout = computeLayout([rect(110, 100)], options());
    const plan = computeCutPlan(layout, 5);
    expect(plan).toMatchObject({
      fullTiles: 16,
      cutPieces: 4,
      narrowPieces: 0,
      tilesWithoutReuse: 20,
      tilesWithReuse: 18,
    });
    expect(plan.groups).toHaveLength(1);
    expect(plan.groups[0]).toMatchObject({
      label: "A",
      width: 10,
      height: 25,
      rectangular: true,
    });

    // Two exact halves do not fit one tile once the blade takes its share.
    const halves = computeLayout([rect(112.5, 50)], options());
    expect(packCuts(halves.pieces.filter((p) => !p.full))).toBe(2);
  });

  test("flags narrow cuts and separates mirrored shapes", () => {
    const narrow = computeLayout([rect(103, 100)], options());
    expect(computeCutPlan(narrow, 5).narrowPieces).toBe(4);

    const corners = [
      { x: 10, y: 0 },
      { x: 40, y: 0 },
      { x: 50, y: 10 },
      { x: 50, y: 25 },
      { x: 0, y: 25 },
      { x: 0, y: 10 },
    ];
    const plan = computeCutPlan(computeLayout([corners], options()), 5);
    expect(plan.groups).toHaveLength(2);
    expect(plan.groups.every((g) => !g.rectangular)).toBe(true);
  });

  test("labels continue after Z", () => {
    expect([0, 25, 26, 27, 52].map(groupLabel)).toEqual([
      "A",
      "Z",
      "AA",
      "AB",
      "BA",
    ]);
  });
});

describe("findBestOffset", () => {
  const cost = (plan: CutPlan) => plan.cutPieces + 2 * plan.narrowPieces;

  test("removes avoidable narrow cuts", () => {
    const rooms = [rect(103, 100)];
    const best = findBestOffset(rooms, options(), 5);
    const plan = computeCutPlan(
      computeLayout(rooms, options({ tileOffset: best })),
      5
    );
    expect(plan.narrowPieces).toBe(0);
  });

  test.each(PATTERNS)(
    "never gets worse (%s)",
    (tileMode) => {
      const opts = options({ tileMode, tileDims: [60, 30], grout: 0.3 });
      const plan = (tileOffset: Point) =>
        computeCutPlan(computeLayout([L_ROOM], { ...opts, tileOffset }), 5);
      const before = plan(opts.tileOffset);
      const after = plan(findBestOffset([L_ROOM], opts, 5));
      expect(cost(after)).toBeLessThanOrEqual(cost(before));
      if (cost(after) === cost(before)) {
        expect(after.tilesWithReuse).toBeLessThanOrEqual(before.tilesWithReuse);
      }
    }
  );

  test("starts in the corner that keeps the most tiles whole", () => {
    const room = [
      { x: 0, y: 29.3 },
      { x: 370.7, y: 0 },
      { x: 370.7, y: 300 },
      { x: 170.7, y: 300 },
      { x: 0, y: 129.3 },
    ];
    const opts = options({ tileMode: "Interlaced 1" });
    const plan = (tileOffset: Point) =>
      computeCutPlan(computeLayout([room], { ...opts, tileOffset }), 8);
    const topRight = plan({ x: 370.7, y: 300 });
    const best = plan(findBestOffset([room], opts, 8));
    expect(cost(best)).toBeLessThanOrEqual(cost(topRight));
    expect(best.fullTiles).toBeGreaterThanOrEqual(topRight.fullTiles);
  });
});

test("tile need without and with cutting waste", () => {
  const rooms = [rect(100, 90)];
  const plan = options();
  const cutPlan = computeCutPlan(computeLayout(rooms, plan), 5);
  expect(tileNeed(rooms, plan.tileDims, cutPlan)).toEqual({
    net: { squareMeters: 0.9, tiles: 14.4 },
    gross: { squareMeters: 1, tiles: 16 },
  });
});
