import { Plan } from "../../types/Plan";
import { HistoryAction, planHistory, PlanHistory } from "./planHistory";

const PLAN: Plan = {
  mesh: { vertices: [], edges: [] },
  tileDims: [30, 30],
  tileOffset: { x: 0, y: 0 },
  tileMode: "Straight",
  grout: 0,
};
const run = (...actions: HistoryAction[]) =>
  actions.reduce<PlanHistory>(planHistory, {
    past: [],
    plan: PLAN,
    future: [],
  });
const grout = (value: number, time: number): HistoryAction => ({
  type: "change",
  part: { grout: value },
  time,
});

test("goes back and forth", () => {
  const steps = [grout(1, 0), grout(2, 5000)];
  expect(run(...steps, { type: "undo" }).plan.grout).toBe(1);
  expect(
    run(...steps, { type: "undo" }, { type: "undo" }, { type: "undo" }).plan
  ).toEqual(PLAN);
  expect(run(...steps, { type: "undo" }, { type: "redo" }).plan.grout).toBe(2);
});

test("a new change drops what was undone", () => {
  const { plan, future } = run(grout(1, 0), { type: "undo" }, grout(3, 10), {
    type: "redo",
  });
  expect(plan.grout).toBe(3);
  expect(future).toEqual([]);
});

test("undoes quick typing in one step, but every edit of the room", () => {
  expect(run(grout(1, 0), grout(12, 200), { type: "undo" }).plan.grout).toBe(0);
  const mesh = (time: number): HistoryAction => ({
    type: "change",
    part: { mesh: { vertices: [], edges: [] } },
    time,
  });
  expect(run(mesh(0), mesh(100)).past).toHaveLength(2);
});
