import { PolygonMesh } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import { rotate } from "./geometry";
import { snapDirection, snapPoint, snapWall } from "./snap";
import { neighborsOf, withoutCorner } from "./walls";

const room = (points: Point[]): PolygonMesh => ({
  vertices: points.map(({ x, y }, id) => ({ id, x, y })),
  edges: points.map((_, id) => ({
    startID: id,
    endID: (id + 1) % points.length,
  })),
});

const SQUARE = [
  { x: 0, y: 0 },
  { x: 300, y: 0 },
  { x: 300, y: 200 },
  { x: 0, y: 200 },
];

const snapCorner = (
  id: number,
  point: Point,
  mesh: PolygonMesh,
  tolerance: number
) =>
  snapPoint(point, withoutCorner(id, mesh), neighborsOf(id, mesh), tolerance);

const expectAt = (actual: Point, expected: Point) => {
  expect(actual.x).toBeCloseTo(expected.x);
  expect(actual.y).toBeCloseTo(expected.y);
};

test("closes a rectangle with a right angle", () => {
  const { point } = snapCorner(2, { x: 304, y: 197 }, room(SQUARE), 10);
  expectAt(point, { x: 300, y: 200 });
});

test("finds right angles in a room that stands at an angle", () => {
  const turned = SQUARE.map((p) => rotate(p, 0.4, { x: 0, y: 0 }));
  const { x, y } = turned[2];
  const { point } = snapCorner(2, { x: x + 4, y: y - 3 }, room(turned), 10);
  expectAt(point, turned[2]);
});

test("extends a slanted wall", () => {
  const mesh: PolygonMesh = {
    vertices: [
      { id: 0, x: 0, y: 0 },
      { id: 1, x: 100, y: 50 },
      { id: 2, x: 0, y: 500 },
    ],
    edges: [{ startID: 0, endID: 1 }],
  };
  const { point, anchors } = snapCorner(2, { x: 201, y: 98 }, mesh, 5);
  expect(point.y).toBeCloseTo(point.x / 2);
  expect(anchors).toEqual([{ id: 0, x: 0, y: 0 }]);
});

test("gives a wall a whole length along a single line", () => {
  const { point } = snapCorner(2, { x: 303, y: 120.4 }, room(SQUARE), 10);
  expectAt(point, { x: 300, y: 120 });
});

test("rounds to whole cm when nothing is near", () => {
  const mesh = room(SQUARE);
  expect(snapCorner(2, { x: 340.3, y: 260.8 }, mesh, 10)).toEqual({
    point: { x: 340, y: 261 },
    anchors: [],
  });
});

test("never puts a corner on top of another one", () => {
  const { point } = snapCorner(2, { x: 300.1, y: 0.1 }, room(SQUARE), 10);
  expect(Math.hypot(point.x - 300, point.y)).toBeGreaterThan(0.01);
});

test("continues at 45° from the corner a new point belongs to", () => {
  const mesh = { vertices: [{ id: 0, x: 10, y: 20 }], edges: [] };
  const { point } = snapPoint({ x: 109, y: 121 }, mesh, mesh.vertices, 5);
  expect(point.x - 10).toBeCloseTo(point.y - 20);
});

test("lines a wall up with another corner", () => {
  const mesh = room([
    { x: 0, y: 0 },
    { x: 400, y: 0 },
    { x: 400, y: 100 },
    { x: 200, y: 100 },
    { x: 200, y: 300 },
    { x: 100, y: 300 },
    { x: 100, y: 200 },
    { x: 0, y: 200 },
  ]);
  // The normal of the wall from 2 to 3 points down, to y = 0.
  expect(snapWall([2, 3], -97, mesh, 5).offset).toBeCloseTo(-100);
  expect(snapWall([2, 3], -30.3, mesh, 5).offset).toBeCloseTo(-30);
});

test("a typed length follows right angles near the mouse", () => {
  const mesh = {
    vertices: [
      { id: 0, x: 0, y: 0 },
      { id: 1, x: 100, y: 0 },
    ],
    edges: [{ startID: 0, endID: 1 }],
  };
  expect(snapDirection({ x: 100, y: 4 }, mesh)).toEqual({ x: 1, y: 0 });
  expect(snapDirection({ x: -4, y: -100 }, mesh)).toEqual({ x: 0, y: -1 });
  const free = snapDirection({ x: 100, y: 30 }, mesh)!;
  expect(free.y / free.x).toBeCloseTo(0.3);
  expect(snapDirection({ x: 0, y: 0 }, mesh)).toBeUndefined();
});
