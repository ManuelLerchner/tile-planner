import { Point } from "../../../types/Plan";
import { PolygonMesh } from "../../../types/Drawing";
import { doorSpans } from "../TilePlanner/layout/doors";
import { INK } from "./SheetPage";

const NOTE_SIZE = 3;

/** Doors as gaps in the wall, and notes, on paper in mm. */
export default function PlanExtras({
  mesh,
  toPaper,
  width,
}: {
  mesh: PolygonMesh;
  toPaper: (p: Point) => Point;
  /** Width of the drawing, which long notes may not leave. */
  width: number;
}) {
  return (
    <>
      {doorSpans(mesh).map((span, i) => {
        const [a, b] = [toPaper(span.from), toPaper(span.to)];
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        if (length === 0) return null;
        const n = { x: -(b.y - a.y) / length, y: (b.x - a.x) / length };
        return (
          <g key={i}>
            <line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="white"
              strokeWidth={0.9}
            />
            {[a, b].map((end, j) => (
              <line
                key={j}
                x1={end.x - n.x}
                y1={end.y - n.y}
                x2={end.x + n.x}
                y2={end.y + n.y}
                stroke={INK}
                strokeWidth={0.4}
              />
            ))}
          </g>
        );
      })}
      {mesh.notes?.map((note, i) => {
        const { x, y } = toPaper(note);
        // SVG cannot measure text before it is drawn; this is a wide guess.
        const w = Math.min(note.text.length * NOTE_SIZE * 0.6 + 2, width);
        const left = Math.min(Math.max(x - w / 2, 0), width - w);
        return (
          <g key={i}>
            <rect
              x={left}
              y={y - NOTE_SIZE * 0.8}
              width={w}
              height={NOTE_SIZE * 1.6}
              rx={0.6}
              fill="white"
              stroke={INK}
              strokeWidth={0.2}
            />
            <text
              x={left + w / 2}
              y={y}
              fontSize={NOTE_SIZE}
              fill={INK}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {note.text}
            </text>
          </g>
        );
      })}
    </>
  );
}
