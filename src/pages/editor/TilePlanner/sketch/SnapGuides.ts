import { P5CanvasInstance } from "react-p5-wrapper";
import { Point } from "../../../../types/Plan";
import { cornerOf, neighborsOf } from "../layout/walls";
import { InterfaceData } from "../TilePlanner";
import { toScreenPos } from "../Window/UnitConverter";

const GUIDE = [232, 121, 249];
const MARK_SIZE = 14;

/** Lines from what a point was snapped to. */
export function drawGuides(
  p5: P5CanvasInstance,
  point: Point,
  anchors: Point[]
) {
  const pos = toScreenPos(point);
  p5.push();
  p5.stroke(GUIDE);
  p5.strokeWeight(1.5);
  for (const anchor of anchors) {
    const { x, y } = toScreenPos(anchor);
    p5.line(x, y, pos.x, pos.y);
  }
  p5.pop();
}

/** Small squares in the right angles at these corners and the ones next to them. */
export function drawRightAngles(p5: P5CanvasInstance, ids: number[]) {
  const { mesh } = InterfaceData;
  const affected = new Set(
    ids.flatMap((id) => [id, ...neighborsOf(id, mesh).map((n) => n.id)])
  );

  p5.push();
  p5.stroke(GUIDE);
  p5.strokeWeight(1.5);
  p5.noFill();
  affected.forEach((id) => {
    const vertex = cornerOf(id, mesh);
    if (!vertex) return;
    const corner = toScreenPos(vertex);
    const arms = neighborsOf(id, mesh).map((neighbor) =>
      toScreenPos(neighbor).sub(corner).normalize()
    );
    arms.forEach((a, i) =>
      arms.slice(i + 1).forEach((b) => {
        if (a.mag() === 0 || b.mag() === 0) return;
        if (Math.abs(a.dot(b)) > 1e-6) return;
        const p = a.copy().mult(MARK_SIZE).add(corner);
        const q = b.copy().mult(MARK_SIZE).add(corner);
        const tip = p.copy().add(q).sub(corner);
        p5.line(p.x, p.y, tip.x, tip.y);
        p5.line(q.x, q.y, tip.x, tip.y);
      })
    );
  });
  p5.pop();
}
