import { Plan, Point } from "../types/Plan";
import { doorSpans } from "../pages/editor/TilePlanner/layout/doors";
import { bounds } from "../pages/editor/TilePlanner/layout/geometry";
import {
  computeLayout,
  Piece,
} from "../pages/editor/TilePlanner/layout/layout";

const toPath = (shapes: Point[][]) =>
  shapes
    .map(
      (shape) =>
        "M" +
        shape.map((p) => `${p.x.toFixed(1)} ${(-p.y).toFixed(1)}`).join("L") +
        "Z"
    )
    .join("");

export default function PlanThumbnail({
  rooms,
  plan,
  label,
  className = "w-full h-44",
}: {
  /** Corners of each room, in order; at least one room. */
  rooms: Point[][];
  plan: Plan;
  label: string;
  className?: string;
}) {
  const { x, y, w, h } = bounds(rooms.flat());
  const margin = Math.max(w, h) * 0.02;
  const { pieces } = computeLayout(rooms, plan);
  // One path per color keeps large plans with thousands of tiles light.
  const tiles = (full: boolean) =>
    toPath(pieces.filter((p: Piece) => p.full === full).map((p) => p.shape));

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`${x - margin} ${-(y + h) - margin} ${w + 2 * margin} ${
        h + 2 * margin
      }`}
      className={className}
    >
      <g fillOpacity={0.45} stroke="#0f172a" strokeWidth={1.5}>
        <path d={tiles(true)} fill="#2dd4bf" />
        <path d={tiles(false)} fill="#fbbf24" />
      </g>
      <path
        d={toPath(rooms)}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth={2.5}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {doorSpans(plan.mesh).map(({ from, to }, i) => (
        <line
          key={i}
          x1={from.x}
          y1={-from.y}
          x2={to.x}
          y2={-to.y}
          stroke="#fb923c"
          strokeWidth={5}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
