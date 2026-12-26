import { P5CanvasInstance } from "react-p5-wrapper";
import { Point } from "../../../../types/Plan";
import { distance } from "../layout/lines";
import { toScreenPos } from "../Window/UnitConverter";

function label(p5: P5CanvasInstance, text: string, x: number, y: number) {
  p5.stroke(0);
  p5.strokeWeight(3);
  p5.fill(255);
  p5.textSize(15);
  p5.textAlign(p5.CENTER, p5.CENTER);
  p5.text(text, x, y);
}

const inCm = (p5: P5CanvasInstance, length: number) => `${p5.round(length, 1)}`;

/** A dimension line with its length in cm. */
export function drawMeasure(p5: P5CanvasInstance, from: Point, to: Point) {
  const [a, b] = [toScreenPos(from), toScreenPos(to)];
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  p5.push();
  p5.stroke(250, 204, 21);
  p5.strokeWeight(2);
  if (length === 0) {
    p5.noFill();
    p5.circle(a.x, a.y, 10);
  } else {
    const n = { x: (-7 * (b.y - a.y)) / length, y: (7 * (b.x - a.x)) / length };
    p5.line(a.x, a.y, b.x, b.y);
    for (const end of [a, b]) {
      p5.line(end.x - n.x, end.y - n.y, end.x + n.x, end.y + n.y);
    }
    label(
      p5,
      inCm(p5, distance(from, to)) + " cm",
      (a.x + b.x) / 2 + 2.5 * n.x,
      (a.y + b.y) / 2 + 2.5 * n.y
    );
  }
  p5.pop();
}

export function drawRectangle(p5: P5CanvasInstance, from: Point, to: Point) {
  const [a, b] = [toScreenPos(from), toScreenPos(to)];
  p5.push();
  p5.rectMode(p5.CORNERS);
  p5.stroke(0, 255, 0);
  p5.strokeWeight(2);
  p5.fill(125, 255, 125, 40);
  p5.rect(a.x, a.y, b.x, b.y);
  const top = Math.min(a.y, b.y);
  const right = Math.max(a.x, b.x);
  if (a.x !== b.x && a.y !== b.y) {
    label(p5, inCm(p5, Math.abs(to.x - from.x)), (a.x + b.x) / 2, top - 14);
    label(p5, inCm(p5, Math.abs(to.y - from.y)), right + 26, (a.y + b.y) / 2);
  }
  p5.pop();
}
