import { PolygonMesh } from "../../../../types/Drawing";
import { roomsFromMesh } from "../data/rooms";
import { floorArea, regionArea } from "./boolean";
import { computeCutPlan, tileNeed } from "./cutPlan";
import {
  cutoutAt,
  cutoutsFromMesh,
  innerRoomAt,
  makeCutout,
  moveShape,
  withoutShape,
} from "./cutouts";
import { bounds, pointInPolygon } from "./geometry";
import { labelSpot } from "./labelSpot";
import { computeLayout, LayoutOptions } from "./layout";
import { findBestOffset } from "./optimize";
import { addRectangle, splitWall, withoutCorner } from "./walls";

const EMPTY: PolygonMesh = { vertices: [], edges: [] };
const ROOM = addRectangle({ x: 0, y: 0 }, { x: 300, y: 300 }, EMPTY);
const withCutout = (x: number, y: number, w: number, h: number) =>
  addRectangle({ x, y }, { x: x + w, y: y + h }, ROOM, true);
const OPTIONS: LayoutOptions = {
  tileDims: [100, 100],
  tileOffset: { x: 0, y: 0 },
  tileMode: "Straight",
  grout: 0,
};
const lay = (mesh: PolygonMesh, options = OPTIONS) =>
  computeLayout(roomsFromMesh(mesh), options, cutoutsFromMesh(mesh));
const areaOf = (mesh: PolygonMesh, options?: LayoutOptions) =>
  lay(mesh, options).pieces.reduce(
    (sum, { shape, holes }) => sum + regionArea({ outer: shape, holes }),
    0
  );

test("a cutout over whole tiles removes them", () => {
  const { pieces } = lay(withCutout(100, 100, 100, 100));
  expect(pieces).toHaveLength(8);
  expect(pieces.every(({ full }) => full)).toBe(true);
});

test("a column inside a tile leaves a hole", () => {
  const { pieces } = lay(withCutout(130, 130, 40, 40));
  const cut = pieces.filter(({ full }) => !full);
  expect(cut).toHaveLength(1);
  expect(cut[0].holes).toHaveLength(1);
  expect(areaOf(withCutout(130, 130, 40, 40))).toBeCloseTo(90000 - 1600);
});

test("a cutout can split a tile into two pieces", () => {
  const { pieces } = lay(withCutout(140, 50, 20, 200));
  const middle = pieces.filter(({ col, row }) => col === 1 && row === 1);
  expect(middle.map(({ width }) => width)).toEqual([40, 40]);
  expect(new Set(middle.map(({ part }) => part)).size).toBe(2);
});

test("only what lies in the room counts, also for the area", () => {
  const mesh = withCutout(250, 250, 200, 200);
  expect(areaOf(mesh)).toBeCloseTo(90000 - 2500);
  const rooms = roomsFromMesh(mesh);
  const cutouts = cutoutsFromMesh(mesh);
  expect(floorArea(rooms, cutouts)).toBeCloseTo(87500);
  const plan = computeCutPlan(lay(mesh), 5);
  expect(tileNeed(rooms, [100, 100], plan, cutouts).net.squareMeters).toBe(
    8.75
  );
});

test("tiles and cutouts always fill the room exactly", () => {
  // Also turned patterns, shared edges and slanted cutouts.
  let seed = 7;
  const random = (max: number) => {
    seed = (seed * 16807) % 2147483647;
    return (seed % 1000) * (max / 1000);
  };
  for (let i = 0; i < 150; i++) {
    const whole = i % 3 === 0;
    const value = (max: number) =>
      whole ? Math.round(random(max) / 25) * 25 : random(max);
    let mesh = withCutout(
      value(250),
      value(250),
      25 + value(120),
      25 + value(120)
    );
    if (i % 2) {
      const last = mesh.vertices[mesh.vertices.length - 1];
      mesh = {
        ...mesh,
        vertices: [
          ...mesh.vertices.slice(0, -1),
          { ...last, y: last.y + 13.7 },
        ],
      };
    }
    const tileMode = i % 4 === 0 ? "Diagonal" : "Interlaced 1";
    const options = {
      ...OPTIONS,
      tileMode,
      tileDims: [50, 25],
    } as LayoutOptions;
    const floor = floorArea(roomsFromMesh(mesh), cutoutsFromMesh(mesh));
    // Slivers under 1 mm disappear in the joint.
    expect(Math.abs(areaOf(mesh, options) - floor)).toBeLessThan(10);
  }
});

test("a cutout stays one when its corners change", () => {
  const mesh = withCutout(100, 100, 100, 100);
  expect(cutoutAt({ x: 150, y: 150 }, mesh)).toHaveLength(4);
  expect(cutoutAt({ x: 50, y: 50 }, mesh)).toBeUndefined();
  const split = splitWall([4, 5], { x: 150, y: 100 }, mesh);
  expect(cutoutsFromMesh(split)[0]).toHaveLength(5);
  expect(withoutCorner(4, mesh).cutouts).toEqual([5, 6, 7]);
});

test("a shape drawn inside a room can become a cutout", () => {
  const mesh = addRectangle({ x: 50, y: 50 }, { x: 90, y: 90 }, ROOM);
  expect(innerRoomAt({ x: 10, y: 10 }, mesh)).toBeUndefined();
  const inner = innerRoomAt({ x: 60, y: 60 }, mesh)!;
  expect(inner).toHaveLength(4);
  const cut = makeCutout(inner, mesh);
  expect(roomsFromMesh(cut)).toHaveLength(1);
  expect(innerRoomAt({ x: 60, y: 60 }, cut)).toBeUndefined();
  expect(withoutShape(inner, cut)).toEqual({ ...ROOM, cutouts: [] });
});

test("labels stay off holes and notches", () => {
  const square = (from: number, to: number) => [
    { x: from, y: from },
    { x: to, y: from },
    { x: to, y: to },
    { x: from, y: to },
  ];
  expect(labelSpot(square(0, 10))).toEqual({ x: 5, y: 5 });
  const spot = labelSpot(square(0, 10), [square(3, 7)]);
  expect(pointInPolygon(spot, square(0, 10))).toBe(true);
  expect(pointInPolygon(spot, square(3, 7))).toBe(false);
});

test("a wall to the room does not turn the room into a cutout", () => {
  const mesh = withCutout(100, 100, 100, 100);
  const joined = { ...mesh, edges: [...mesh.edges, { startID: 0, endID: 4 }] };
  expect(cutoutsFromMesh(joined)).toEqual([]);
});

test("a moved cutout lines up with the wall", () => {
  const mesh = withCutout(100, 100, 50, 50);
  const ids = cutoutAt({ x: 120, y: 120 }, mesh)!;
  const [moved] = cutoutsFromMesh(
    moveShape(ids, { x: -96, y: 20.3 }, mesh, 10)
  );
  expect(bounds(moved)).toEqual({ x: 0, y: 120, w: 50, h: 50 });
});

test("suggesting a layout lines the tiles up with cutouts", () => {
  // Leaves a floor of two whole rows in the middle.
  const mesh = addRectangle(
    { x: 0, y: 250 },
    { x: 300, y: 300 },
    withCutout(0, 0, 300, 50),
    true
  );
  const tileOffset = findBestOffset(roomsFromMesh(mesh), OPTIONS, 5, {
    doors: [],
    cutouts: cutoutsFromMesh(mesh),
  });
  const { pieces } = lay(mesh, { ...OPTIONS, tileOffset });
  expect(pieces).toHaveLength(6);
  expect(pieces.every(({ full }) => full)).toBe(true);
});
