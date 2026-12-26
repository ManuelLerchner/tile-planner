import { PolygonMesh } from "../../../../types/Drawing";
import { computeLayout } from "./layout";
import {
  addDoor,
  doorAt,
  doorSpans,
  openings,
  setDoorWidth,
  slideDoor,
} from "./doors";
import { snapMeasure } from "./measure";
import { findBestOffset } from "./optimize";
import { setWallLength, splitWall, withoutCorner, withoutWall } from "./walls";

const ROOM: PolygonMesh = {
  vertices: [
    { id: 0, x: 0, y: 0 },
    { id: 1, x: 300, y: 0 },
    { id: 2, x: 300, y: 200 },
    { id: 3, x: 0, y: 200 },
  ],
  edges: [0, 1, 2, 3].map((id) => ({ startID: id, endID: (id + 1) % 4 })),
};
const withDoor = addDoor(doorAt([0, 1], { x: 200, y: 0 }, ROOM)!, ROOM);
const xs = (mesh: PolygonMesh) =>
  doorSpans(mesh).map(({ from, to }) => [from.x, to.x]);

test("puts a door at the clicked place, inside the wall", () => {
  expect(xs(withDoor)).toEqual([[155, 245]]);
  expect(doorAt([0, 1], { x: 5, y: 0 }, ROOM)?.offset).toBe(0);
  expect(doorAt([0, 1], { x: 240, y: 0 }, withDoor)).toBeUndefined();
});

test("a door stays in its wall when either changes", () => {
  expect(xs(setWallLength([0, 1], 200, withDoor))).toEqual([[110, 200]]);
  expect(xs(setDoorWidth(0, 100, withDoor))).toEqual([[150, 250]]);
  expect(xs(slideDoor(0, { x: 500, y: 9 }, 1, withDoor))).toEqual([[210, 300]]);
});

test("a door goes with its half of a split wall, whatever its direction", () => {
  for (const wall of [
    [0, 1],
    [1, 0],
  ] as [number, number][]) {
    expect(xs(splitWall(wall, { x: 100, y: 0 }, withDoor))[0].sort()).toEqual([
      155, 245,
    ]);
  }
});

test("a door goes away with its wall", () => {
  expect(withoutWall([1, 0], withDoor).doors).toEqual([]);
  expect(withoutCorner(1, withDoor).doors).toEqual([]);
  expect(withoutWall([1, 2], withDoor).doors).toHaveLength(1);
});

test("finds the openings of a wall in both directions", () => {
  const [a, b, c] = ROOM.vertices;
  const doors = doorSpans(withDoor);
  expect(openings(a, b, doors)).toEqual([[155, 245]]);
  expect(openings(b, a, doors)).toEqual([[55, 145]]);
  expect(openings(b, c, doors)).toEqual([]);
});

test("measures to corners, edges and straight across", () => {
  const wall: [{ x: number; y: number }, { x: number; y: number }][] = [
    [
      { x: 100, y: 0 },
      { x: 100, y: 200 },
    ],
  ];
  const start = { x: 0, y: 50 };
  expect(snapMeasure({ x: 98, y: 3 }, start, wall, 5)).toEqual({
    x: 100,
    y: 0,
  });
  expect(snapMeasure({ x: 98, y: 52 }, start, wall, 5)).toEqual({
    x: 100,
    y: 50,
  });
  expect(snapMeasure({ x: 98, y: 90 }, start, wall, 5)).toEqual({
    x: 100,
    y: 90,
  });
  expect(snapMeasure({ x: 40.5, y: 90 }, start, wall, 5)).toEqual({
    x: 40.5,
    y: 90,
  });
});

test("a suggested layout leaves no narrow strip in a doorway", () => {
  // Along y, 200 cm hold 6 tiles of 33 and a strip of 2 cm.
  const options = {
    tileDims: [33, 33] as [number, number],
    tileOffset: { x: 0, y: 2 },
    tileMode: "Straight" as const,
    grout: 0,
  };
  const rooms = [ROOM.vertices];
  const tileOffset = findBestOffset(rooms, options, 5, {
    doors: doorSpans(withDoor),
    cutouts: [],
  });
  const atDoor = computeLayout(rooms, { ...options, tileOffset }).pieces.filter(
    ({ shape }) =>
      shape.some((p) => p.y < 0.01) && shape.some((p) => p.x > 155 && p.x < 245)
  );
  expect(atDoor.length).toBeGreaterThan(0);
  atDoor.forEach(({ minWidth }) => expect(minWidth).toBeGreaterThanOrEqual(5));
});
