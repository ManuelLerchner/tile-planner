import { setNote } from "./notes";
import { splitWall, withoutCorner } from "./walls";

const MESH = {
  vertices: [
    { id: 0, x: 0, y: 0 },
    { id: 1, x: 100, y: 0 },
  ],
  edges: [{ startID: 0, endID: 1 }],
};
const drain = { x: 10, y: 20, text: "Drain" };

test("adds, changes and removes notes", () => {
  const one = setNote(undefined, { ...drain, text: " Drain " }, MESH);
  expect(one.notes).toEqual([drain]);
  const moved = setNote(0, { ...drain, x: 50 }, one);
  expect(moved.notes).toEqual([{ ...drain, x: 50 }]);
  expect(setNote(0, { ...drain, text: " " }, moved).notes).toEqual([]);
  expect(setNote(undefined, { ...drain, text: "" }, MESH).notes).toEqual([]);
});

test("notes outlive changes of the walls", () => {
  const mesh = setNote(undefined, drain, MESH);
  expect(withoutCorner(0, mesh).notes).toEqual([drain]);
  expect(splitWall([0, 1], { x: 50, y: 0 }, mesh).notes).toEqual([drain]);
});
