import { PolygonMesh } from "../../../../types/Drawing";
import {
  addRectangle,
  drawWallTo,
  neighborsOf,
  roomOf,
  setWallLength,
  WallTarget,
  slideWall,
  splitWall,
} from "./walls";

const room = (points: [number, number][]): PolygonMesh => ({
  vertices: points.map(([x, y], id) => ({ id, x, y })),
  edges: points.map((_, id) => ({
    startID: id,
    endID: (id + 1) % points.length,
  })),
});

const corners = ({ vertices }: PolygonMesh) =>
  vertices.map(({ x, y }) => [
    Math.round(x * 1e6) / 1e6,
    Math.round(y * 1e6) / 1e6,
  ]);

const RECT = room([
  [0, 0],
  [300, 0],
  [300, 200],
  [0, 200],
]);

test("a new wall length keeps a rectangle rectangular", () => {
  const before = JSON.stringify(RECT);
  expect(corners(setWallLength([0, 1], 250.5, RECT))).toEqual([
    [0, 0],
    [250.5, 0],
    [250.5, 200],
    [0, 200],
  ]);
  expect(JSON.stringify(RECT)).toBe(before);
});

test("sets the length of a wall with a loose end", () => {
  const mesh = {
    vertices: [
      { id: 0, x: 0, y: 0 },
      { id: 1, x: 30, y: 40 },
    ],
    edges: [{ startID: 0, endID: 1 }],
  };
  expect(corners(setWallLength([0, 1], 100, mesh))[1]).toEqual([60, 80]);
});

test("walls next to a sliding one keep their direction", () => {
  const trapezoid = room([
    [0, 0],
    [400, 0],
    [300, 100],
    [0, 100],
  ]);
  expect(corners(slideWall([2, 3], -50, trapezoid))).toEqual([
    [0, 0],
    [400, 0],
    [250, 150],
    [0, 150],
  ]);
});

test("a split wall leaves the room closed", () => {
  const mesh = splitWall([1, 0], { x: 100, y: 0 }, RECT);
  expect(mesh.edges).toHaveLength(5);
  mesh.vertices.forEach(({ id }) =>
    expect(neighborsOf(id, mesh)).toHaveLength(2)
  );
});

test("draws a room corner by corner and stops where it began", () => {
  let mesh: PolygonMesh = { vertices: [], edges: [] };
  let start: number | undefined;
  const go = (target: WallTarget) =>
    ({ mesh, start } = drawWallTo(start, target, mesh));
  go({ point: { x: 0, y: 0 } });
  go({ point: { x: 100, y: 0 } });
  go({ point: { x: 100, y: 100 } });
  expect(start).toBe(2);
  go({ point: { x: 0, y: 0 }, corner: 0 });
  expect(start).toBeUndefined();
  expect(mesh.edges).toHaveLength(3);
  mesh.vertices.forEach(({ id }) =>
    expect(neighborsOf(id, mesh)).toHaveLength(2)
  );
});

test("a corner on a wall does not start a new one", () => {
  const { mesh, start } = drawWallTo(
    undefined,
    { point: { x: 100, y: 0 }, wall: [0, 1] },
    RECT
  );
  expect(start).toBeUndefined();
  expect(mesh.edges).toHaveLength(5);
});

test("clicking the start again ends the drawing", () => {
  const corner = { point: { x: 0, y: 0 }, corner: 0 };
  expect(drawWallTo(0, corner, RECT)).toEqual({ mesh: RECT });
});

test("adds a rectangle next to an existing room", () => {
  const mesh = addRectangle({ x: 300, y: 0 }, { x: 400, y: 200 }, RECT);
  expect(mesh.vertices).toHaveLength(8);
  expect(neighborsOf(4, mesh).map(({ id }) => id)).toEqual([5, 7]);
});

test("a room is what its walls connect", () => {
  const two = addRectangle({ x: 500, y: 0 }, { x: 600, y: 100 }, RECT);
  expect(roomOf(2, two)).toEqual(RECT);
  expect(roomOf(5, two).vertices.map(({ id }) => id)).toEqual([4, 5, 6, 7]);
});
