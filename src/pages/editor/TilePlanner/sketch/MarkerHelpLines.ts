import { P5CanvasInstance } from "react-p5-wrapper";
import { Point } from "../../../../types/Plan";
import { WallPreview } from "../helper/wallTarget";
import { distance, distanceToSegment } from "../layout/lines";
import { InterfaceData } from "../TilePlanner";
import { center } from "../math/Vector";
import { toScreenPos } from "../Window/UnitConverter";
import { drawGuides } from "./SnapGuides";

/** Shows the corner and the wall that a click would add. */
export function drawMarkerHelpLines(
  p5: P5CanvasInstance,
  { point, anchors, start, corner, wall }: WallPreview
) {
  const pos = toScreenPos(point);
  const drawLength = (from: Point) => {
    const { x, y } = center(toScreenPos(from), pos);
    p5.text(p5.round(distance(from, point), 1), x, y + 10);
  };

  p5.push();
  drawGuides(p5, point, anchors);
  p5.textAlign(p5.CENTER, p5.CENTER);
  p5.textSize(15);

  if (start && distance(start, point) > 0) {
    const from = toScreenPos(start);
    p5.stroke(0, 255, 0);
    p5.strokeWeight(2);
    p5.line(from.x, from.y, pos.x, pos.y);

    p5.stroke(0);
    p5.strokeWeight(1);
    p5.fill(255, 0, 255);
    drawLength(start);

    const angle = Math.atan2(point.y - start.y, point.x - start.x);
    const quarter = center(center(from, pos), from);
    p5.fill(0, 255, 255);
    p5.text(
      p5.round((angle * 180) / Math.PI, 1) + "°",
      quarter.x,
      quarter.y + 25
    );
  }

  p5.stroke(0);
  p5.strokeWeight(1);
  p5.fill(255, 0, 255);
  if (wall) {
    for (const { start: a, end: b } of InterfaceData.drawData.edges) {
      if (distanceToSegment(point, a, b) > 1e-3) continue;
      [a, b]
        .filter((end) => !start || distance(end, start) > 1e-3)
        .forEach(drawLength);
    }
  }

  if (corner === undefined) p5.fill(125, 255, 125, 200);
  else p5.fill(255, 0, 0);
  p5.circle(pos.x, pos.y, 12);
  p5.pop();
}
