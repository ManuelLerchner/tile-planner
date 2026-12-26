import { useCallback, useReducer } from "react";
import { Plan } from "../../types/Plan";

/** Typing a size changes the plan at every digit; undo takes them as one. */
const MERGE_MS = 1000;
const MAX_STEPS = 200;

export type PlanHistory = {
  past: Plan[];
  plan: Plan;
  future: Plan[];
  /** What the latest change was about, to merge the next one into it. */
  latest?: { keys: string; time: number };
};

export type HistoryAction =
  | { type: "change"; part: Partial<Plan>; time: number }
  | { type: "undo" }
  | { type: "redo" };

export function planHistory(
  state: PlanHistory,
  action: HistoryAction
): PlanHistory {
  const { past, plan, future, latest } = state;
  switch (action.type) {
    case "change": {
      const { part, time } = action;
      const keys = Object.keys(part).join();
      const merge =
        !part.mesh && latest?.keys === keys && time - latest.time < MERGE_MS;
      return {
        past: merge ? past : [...past, plan].slice(-MAX_STEPS),
        plan: { ...plan, ...part },
        future: [],
        latest: { keys, time },
      };
    }
    case "undo":
      if (past.length === 0) return state;
      return {
        past: past.slice(0, -1),
        plan: past[past.length - 1],
        future: [plan, ...future],
      };
    case "redo":
      if (future.length === 0) return state;
      return {
        past: [...past, plan],
        plan: future[0],
        future: future.slice(1),
      };
  }
}

export function usePlanHistory(initial: Plan) {
  const [{ plan, past, future }, dispatch] = useReducer(planHistory, {
    past: [],
    plan: initial,
    future: [],
  });
  const change = useCallback(
    (part: Partial<Plan>) =>
      dispatch({ type: "change", part, time: Date.now() }),
    []
  );
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);
  return {
    plan,
    change,
    undo: past.length > 0 ? undo : undefined,
    redo: future.length > 0 ? redo : undefined,
  };
}
