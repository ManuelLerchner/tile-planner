import { P5CanvasInstance } from "react-p5-wrapper";
import { Point } from "../../../../types/Plan";
import { labelSpot } from "../layout/labelSpot";
import { tileOutline } from "../layout/layout";
import { InterfaceData } from "../TilePlanner";
import { toScreenPos } from "../Window/UnitConverter";

const FULL = [45, 212, 191, 70];
const CUT = [251, 191, 36, 95];
const NARROW = [248, 60, 60, 150];

function drawShape(
  p5: P5CanvasInstance,
  shape: Point[],
  holes: Point[][] = []
) {
  p5.beginShape();
  const addPoints = (points: Point[]) =>
    points.map(toScreenPos).forEach(({ x, y }) => p5.vertex(x, y));
  addPoints(shape);
  for (const hole of holes) {
    p5.beginContour();
    addPoints(hole);
    p5.endContour();
  }
  p5.endShape(p5.CLOSE);
}

export function showGrid(p5: P5CanvasInstance) {
  const { layout, cutPlan, narrowLimit } = InterfaceData;

  p5.push();
  p5.strokeWeight(1);

  for (const { tile, shape, holes, full, minWidth } of layout.pieces) {
    if (!full) {
      p5.noFill();
      p5.stroke(110);
      drawShape(p5, tileOutline(tile, layout.frame));
    }
    p5.stroke(0);
    p5.fill(full ? FULL : minWidth < narrowLimit ? NARROW : CUT);
    drawShape(p5, shape, holes);
  }

  p5.noStroke();
  p5.fill(255);
  p5.textAlign(p5.CENTER, p5.CENTER);
  for (const { label, pieces } of cutPlan?.groups ?? []) {
    for (const { shape, holes } of pieces) {
      const corners = shape.map(toScreenPos);
      const xs = corners.map((c) => c.x);
      const ys = corners.map((c) => c.y);
      const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
      const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
      const size = Math.min(maxX - minX, maxY - minY, 22) * 0.7;
      if (size < 6) continue;
      p5.textSize(size);
      const { x, y } = toScreenPos(labelSpot(shape, holes));
      p5.text(label, x, y);
    }
  }

  p5.pop();
}
