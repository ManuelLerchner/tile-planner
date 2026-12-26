import { PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import type RoomPreview from "../pages/editor/Room3D/RoomPreview";
import {
  Fixtures,
  fixturesOf,
} from "../pages/editor/TilePlanner/layout/fixtures";
import {
  computeLayout,
  Layout,
} from "../pages/editor/TilePlanner/layout/layout";
import { Plan, Point } from "../types/Plan";
import PlanThumbnail from "./PlanThumbnail";

/** Keeps a pointer that only passes by from starting a 3D view. */
const HOVER_DELAY = 150;

type Room = {
  View: typeof RoomPreview;
  rooms: Point[][];
  layout: Layout;
  fixtures: Fixtures;
};

/** The 2D plan; under a mouse it turns into a 3D room that leans with it. */
export default function PlanPreview({
  rooms,
  plan,
  label,
  className = "",
}: {
  /** Corners of each room, in order; at least one room. */
  rooms: Point[][];
  plan: Plan;
  label: string;
  className?: string;
}) {
  const [room, setRoom] = useState<Room>();
  const [ready, setReady] = useState(false);
  const timer = useRef<number>();
  /** Identifies the current hover, so a late import cannot open an old one. */
  const hover = useRef(0);

  const leave = useCallback(() => {
    hover.current++;
    window.clearTimeout(timer.current);
    setRoom(undefined);
    setReady(false);
  }, []);
  useEffect(
    () => () => {
      hover.current++;
      window.clearTimeout(timer.current);
    },
    []
  );

  const enter = (e: PointerEvent) => {
    // On touch screens a tap should open the plan right away.
    if (e.pointerType === "touch") return;
    const current = ++hover.current;
    timer.current = window.setTimeout(async () => {
      try {
        const { default: View } =
          await import("../pages/editor/Room3D/RoomPreview");
        const fixtures = fixturesOf(plan.mesh);
        const layout = computeLayout(rooms, plan, fixtures.cutouts);
        if (hover.current === current && layout.pieces.length > 0)
          setRoom({ View, rooms, layout, fixtures });
      } catch {
        // Offline, for example: the 2D plan simply stays.
      }
    }, HOVER_DELAY);
  };
  const show = useCallback(() => setReady(true), []);

  return (
    <div
      className={"relative h-44 " + className}
      onPointerEnter={enter}
      onPointerLeave={leave}
    >
      <PlanThumbnail
        rooms={rooms}
        plan={plan}
        label={label}
        className={
          "w-full h-full p-4 transition-opacity duration-200 " +
          (ready ? "opacity-0" : "")
        }
      />
      {room && (
        <div
          className={
            "absolute inset-0 transition-opacity duration-200 " +
            (ready ? "" : "opacity-0")
          }
        >
          <room.View
            mode="tilt"
            rooms={room.rooms}
            layout={room.layout}
            fixtures={room.fixtures}
            onReady={show}
          />
        </div>
      )}
    </div>
  );
}
