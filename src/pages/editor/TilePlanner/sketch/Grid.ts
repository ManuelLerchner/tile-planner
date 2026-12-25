import { P5CanvasInstance } from "react-p5-wrapper";
import { Point } from "../../../../types/Plan";
import { InterfaceData } from "../TilePlanner";
import { toScreenPos } from "../Window/UnitConverter";

const FULL = [45, 212, 191, 70];
const CUT = [251, 191, 36, 95];
const NARROW = [248, 60, 60, 150];

function drawShape(p5: P5CanvasInstance, shape: Point[]) {
  p5.beginShape();
  for (const point of shape) {
    const { x, y } = toScreenPos(point);
    p5.vertex(x, y);
  }
  p5.endShape(p5.CLOSE);
}

export function showGrid(p5: P5CanvasInstance) {
  const { layout, cutPlan, narrowLimit } = InterfaceData;

  p5.push();
  p5.strokeWeight(1);

  for (const { tile, shape, full, minWidth } of layout.pieces) {
    if (!full) {
      const start = toScreenPos(tile);
      const end = toScreenPos({ x: tile.x + tile.w, y: tile.y + tile.h });
      p5.noFill();
      p5.stroke(110);
      p5.rectMode(p5.CORNERS);
      p5.rect(start.x, start.y, end.x, end.y);
    }
    p5.stroke(0);
    p5.fill(full ? FULL : minWidth < narrowLimit ? NARROW : CUT);
    drawShape(p5, shape);
  }

  p5.noStroke();
  p5.fill(255);
  p5.textAlign(p5.CENTER, p5.CENTER);
  for (const { label, pieces } of cutPlan?.groups ?? []) {
    for (const { shape } of pieces) {
      const corners = shape.map(toScreenPos);
      const xs = corners.map((c) => c.x);
      const ys = corners.map((c) => c.y);
      const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
      const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
      const size = Math.min(maxX - minX, maxY - minY, 22) * 0.7;
      if (size < 6) continue;
      p5.textSize(size);
      p5.text(label, (minX + maxX) / 2, (minY + maxY) / 2);
    }
  }

  p5.pop();
}
