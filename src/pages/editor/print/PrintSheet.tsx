import { useLanguage } from "../../../i18n/LanguageProvider";
import { Plan, Point } from "../../../types/Plan";
import { overlap } from "../TilePlanner/layout/boolean";
import { cutoutsFromMesh } from "../TilePlanner/layout/cutouts";
import { CutPlan, tileNeed, withSpare } from "../TilePlanner/layout/cutPlan";
import { bounds, signedArea } from "../TilePlanner/layout/geometry";
import { labelSpot } from "../TilePlanner/layout/labelSpot";
import { Layout, Piece } from "../TilePlanner/layout/layout";
import PlanExtras from "./PlanExtras";
import SheetPage, { INK, MUTED } from "./SheetPage";
import { fitLabel, scaleBar, SheetLayout } from "./sheet";

function CutLabel({
  piece,
  text,
  center,
  mmPerCm,
}: {
  piece: Piece;
  text: string;
  center: Point;
  mmPerCm: number;
}) {
  const label = fitLabel(piece.shape, text, mmPerCm, piece.holes);
  if (!label) return null;
  return (
    <text
      x={center.x}
      y={center.y}
      fontSize={label.size}
      fill={INK}
      textAnchor="middle"
      dominantBaseline="central"
      transform={
        label.upright ? `rotate(-90 ${center.x} ${center.y})` : undefined
      }
    >
      {text}
    </text>
  );
}

/** Dimension line parallel to the wall from a to b, on the given side. */
function WallDimension({
  a,
  b,
  text,
  side,
}: {
  a: Point;
  b: Point;
  text: string;
  side: 1 | -1;
}) {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  if (length < 0.5) return null;
  const n = {
    x: (side * (b.y - a.y)) / length,
    y: (-side * (b.x - a.x)) / length,
  };
  const shift = (p: Point, mm: number) => ({
    x: p.x + n.x * mm,
    y: p.y + n.y * mm,
  });
  const line = (p: Point, q: Point) => (
    <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={MUTED} strokeWidth={0.15} />
  );
  const middle = shift({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, 6.2);
  let angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  // Keeps the text readable from the bottom or the right of the page.
  if (angle > 89.9) angle -= 180;
  if (angle <= -90.1) angle += 180;

  return (
    <g>
      {line(shift(a, 4), shift(b, 4))}
      {line(shift(a, 1.2), shift(a, 5))}
      {line(shift(b, 1.2), shift(b, 5))}
      <text
        x={middle.x}
        y={middle.y}
        fontSize={3.2}
        fill={INK}
        textAnchor="middle"
        dominantBaseline="central"
        transform={`rotate(${angle} ${middle.x} ${middle.y})`}
      >
        {text}
      </text>
    </g>
  );
}

const pieceKey = ({ room, col, row, part }: Piece) =>
  [room, col, row, part].join();

type Props = {
  name: string;
  description: string;
  plan: Plan;
  rooms: Point[][];
  layout: Layout;
  cutPlan: CutPlan;
  sheet: SheetLayout;
};

export default function PrintSheet({
  name,
  description,
  plan,
  rooms,
  layout,
  cutPlan,
  sheet,
}: Props) {
  const { language, t } = useLanguage();
  const { width, height } = sheet.drawing;
  const cutouts = cutoutsFromMesh(plan.mesh);
  const mmPerCm = 10 / sheet.scale;
  const box = bounds(rooms.flat());
  const toPaper = (p: Point): Point => ({
    x: width / 2 + (p.x - box.x - box.w / 2) * mmPerCm,
    y: height / 2 - (p.y - box.y - box.h / 2) * mmPerCm,
  });
  const path = (outlines: Point[][]) =>
    outlines
      .map((points) => {
        const corners = points
          .map(toPaper)
          .map((p) => `${p.x.toFixed(3)} ${p.y.toFixed(3)}`);
        return `M${corners.join("L")}Z`;
      })
      .join("");
  const number = (value: number) =>
    value.toLocaleString(language, { maximumFractionDigits: 1 });

  const { net, gross } = tileNeed(
    rooms,
    plan.tileDims,
    cutPlan,
    cutouts
  );
  const amount = ({ squareMeters, tiles }: typeof net) =>
    t.cutPlan.amount(number(squareMeters), number(tiles));
  const bar = scaleBar(sheet.scale);
  const facts = [
    [t.print.tile, plan.tileDims.map((side) => number(side)).join(" × ") + " cm"],
    [t.print.joint, `${number(plan.grout * 10)} mm`],
    [t.print.pattern, t.editor.patterns[plan.tileMode]],
    [t.cutPlan.net, amount(net)],
    [t.cutPlan.gross, amount(gross)],
    [t.cutPlan.fullTiles, number(cutPlan.fullTiles)],
    [t.cutPlan.cutPieces, number(cutPlan.cutPieces)],
    [t.cutPlan.toBuy, number(withSpare(cutPlan.tilesWithReuse))],
  ];

  return (
    <SheetPage
      orientation={sheet.orientation}
      name={name}
      description={description}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{
          width: `${width}mm`,
          height: `${height}mm`,
          flexShrink: 0,
          display: "block",
        }}
      >
        {layout.pieces.map((piece) => (
          <path
            key={pieceKey(piece)}
            d={path([piece.shape, ...piece.holes])}
            fillRule="evenodd"
            fill={piece.full ? "white" : "#dbe7e5"}
            stroke="#6b7280"
            strokeWidth={0.15}
          />
        ))}
        {layout.pieces
          .filter((piece) => !piece.full)
          .map((piece) => (
            <CutLabel
              key={pieceKey(piece)}
              piece={piece}
              mmPerCm={mmPerCm}
              text={`${number(piece.width)} × ${number(piece.height)}`}
              center={toPaper(labelSpot(piece.shape, piece.holes))}
            />
          ))}
        <defs>
          <pattern
            id="cutout-hatch"
            width={1.6}
            height={1.6}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line y2={1.6} stroke={MUTED} strokeWidth={0.2} />
          </pattern>
        </defs>
        {cutouts
          // The page only has space for what lies in the rooms.
          .flatMap((cutout) => rooms.flatMap((room) => overlap(cutout, room)))
          .map(({ outer, holes }, i) => (
            <path
              key={i}
              d={path([outer, ...holes])}
              fillRule="evenodd"
              fill="url(#cutout-hatch)"
              stroke={INK}
              strokeWidth={0.35}
            />
          ))}
        {rooms.map((room, i) => (
          <g key={i}>
            <path
              d={path([room])}
              fill="none"
              stroke={INK}
              strokeWidth={0.6}
              strokeLinejoin="round"
            />
            {room.map((a, j) => {
              const b = room[(j + 1) % room.length];
              return (
                <WallDimension
                  key={j}
                  a={toPaper(a)}
                  b={toPaper(b)}
                  text={number(Math.hypot(b.x - a.x, b.y - a.y))}
                  // Paper y points down, which mirrors the winding.
                  side={signedArea(room) > 0 ? -1 : 1}
                />
              );
            })}
          </g>
        ))}
        <PlanExtras mesh={plan.mesh} toPaper={toPaper} width={width} />
      </svg>

      <footer style={{ height: "25mm", paddingTop: "3mm", fontSize: "3.2mm" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "3mm",
            borderTop: `0.3mm solid ${INK}`,
            paddingTop: "2.5mm",
          }}
        >
          {facts.map(([label, value]) => (
            <div key={label} style={{ whiteSpace: "nowrap" }}>
              <div style={{ color: MUTED, fontSize: "2.7mm" }}>{label}</div>
              <div style={{ fontWeight: 600 }}>{value}</div>
            </div>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "3mm",
            marginTop: "2.5mm",
            color: MUTED,
            fontSize: "2.7mm",
          }}
        >
          <svg
            viewBox={`0 0 ${bar * mmPerCm} 2`}
            style={{ width: `${bar * mmPerCm}mm`, height: "2mm" }}
          >
            <path
              d={`M0.1 0V2M0.1 1H${bar * mmPerCm - 0.1}M${
                bar * mmPerCm - 0.1
              } 0V2`}
              stroke={INK}
              strokeWidth={0.2}
              fill="none"
            />
          </svg>
          <span>
            {bar >= 100 ? `${bar / 100} m` : `${bar} cm`} · {t.print.scale} 1:
            {sheet.scale}
          </span>
          <span style={{ marginLeft: "auto" }}>{t.print.legend}</span>
        </div>
      </footer>
    </SheetPage>
  );
}
