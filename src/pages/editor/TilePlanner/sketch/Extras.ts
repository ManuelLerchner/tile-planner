import { P5CanvasInstance } from "react-p5-wrapper";
import { Note } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import { cutoutsFromMesh } from "../layout/cutouts";
import { DoorSpan, doorSpans } from "../layout/doors";
import { distance } from "../layout/lines";
import { InterfaceData } from "../TilePlanner";
import { toScreenPos } from "../Window/UnitConverter";

const DOOR = [251, 146, 60];
const NOTE_SIZE = 14;
/** Pixels between two lines. */
const HATCH = 10;

function label(p5: P5CanvasInstance, text: string, x: number, y: number) {
  p5.stroke(0);
  p5.strokeWeight(3);
  p5.fill(255);
  p5.textSize(15);
  p5.textAlign(p5.CENTER, p5.CENTER);
  p5.text(text, x, y);
}

const inCm = (p5: P5CanvasInstance, length: number) => `${p5.round(length, 1)}`;

export function drawDoor(
  p5: P5CanvasInstance,
  { from, to }: DoorSpan,
  color = DOOR
) {
  const [a, b] = [toScreenPos(from), toScreenPos(to)];
  p5.push();
  p5.strokeCap(p5.SQUARE);
  p5.stroke(51);
  p5.strokeWeight(9);
  p5.line(a.x, a.y, b.x, b.y);
  p5.stroke(color);
  p5.strokeWeight(5);
  p5.line(a.x, a.y, b.x, b.y);
  p5.pop();
}

/** The box around the text of a note, centered at its position. */
export function noteBox(p5: P5CanvasInstance, { text }: Note) {
  p5.push();
  p5.textSize(NOTE_SIZE);
  const w = p5.textWidth(text) + 16;
  p5.pop();
  return { w, h: NOTE_SIZE + 12 };
}

export function drawNote(p5: P5CanvasInstance, note: Note, marked = false) {
  const { x, y } = toScreenPos(note);
  const { w, h } = noteBox(p5, note);
  p5.push();
  p5.rectMode(p5.CENTER);
  p5.stroke(marked ? 255 : 120);
  p5.strokeWeight(marked ? 2 : 1);
  p5.fill(254, 240, 138);
  p5.rect(x, y, w, h, 5);
  p5.noStroke();
  p5.fill(30);
  p5.textSize(NOTE_SIZE);
  p5.textAlign(p5.CENTER, p5.CENTER);
  p5.text(note.text, x, y);
  p5.pop();
}

/** Hatched, like openings in a floor plan. */
export function drawCutout(
  p5: P5CanvasInstance,
  corners: Point[],
  color?: number[]
) {
  const points = corners.map(toScreenPos);
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const context = p5.drawingContext as CanvasRenderingContext2D;

  p5.push();
  context.beginPath();
  points.forEach(({ x, y }) => context.lineTo(x, y));
  context.closePath();
  context.clip();
  p5.noStroke();
  p5.fill(color ? [...color, 90] : [15, 23, 42, 160]);
  p5.rect(left, top, right - left, bottom - top);
  p5.stroke(148, 163, 184, 150);
  p5.strokeWeight(1);
  const height = bottom - top;
  for (let x = left - height; x < right; x += HATCH) {
    p5.line(x, bottom, x + height, top);
  }
  p5.pop();
}

export function drawCutouts(p5: P5CanvasInstance) {
  cutoutsFromMesh(InterfaceData.mesh).forEach((c) => drawCutout(p5, c));
}

export function drawDoors(p5: P5CanvasInstance) {
  doorSpans(InterfaceData.mesh).forEach((span) => drawDoor(p5, span));
}

export function drawNotes(p5: P5CanvasInstance) {
  InterfaceData.mesh.notes?.forEach((note) => drawNote(p5, note));
}

/** What was typed for the next wall, next to where that wall starts. */
export function drawTypedLength(p5: P5CanvasInstance, start: Point) {
  const { x, y } = toScreenPos(start);
  p5.push();
  label(p5, `${InterfaceData.typedLength} cm ⏎`, x, y - 24);
  p5.pop();
}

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
