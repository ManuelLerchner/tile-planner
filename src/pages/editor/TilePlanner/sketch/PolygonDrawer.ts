import { P5CanvasInstance } from "react-p5-wrapper";
import { toScreenPos } from "../Window/UnitConverter";
import { WindowData } from "../Window/Window";
import { InterfaceData } from "../TilePlanner";
import { Vector } from "p5";
import { dist2d } from "../math/Vector";
import { MouseData } from "../Window/Mouse";
import { Edge } from "../data/DBConverter";
import { cutoutInReach, doorInReach } from "../helper/inReach";

export function lengthLabelPos({ start, end }: Edge): Vector {
  const offset = end
    .copy()
    .sub(start)
    .rotate(-Math.PI / 2)
    .setMag(20 + 5 * WindowData.scale);
  return toScreenPos(start.copy().add(end).div(2)).add(offset);
}

export function drawPolygons(p5: P5CanvasInstance) {
  const { edges, polygons } = InterfaceData.drawData;
  const { tool, layout } = InterfaceData;
  const { mouseScreenPos } = MouseData;

  p5.textAlign(p5.CENTER, p5.CENTER);

  p5.stroke(0);
  let closestVertexToMouse: Vector | undefined = undefined;
  let closestVertexDist = Infinity;
  for (let polygon of polygons) {
    //area
    p5.strokeWeight(0);
    p5.fill(140, 200, 250, layout.pieces.length > 0 ? 25 : 100);

    p5.beginShape();
    for (let point of polygon.vectors) {
      const pos = toScreenPos(point);
      p5.vertex(pos.x, pos.y);
    }
    p5.endShape(p5.CLOSE);

    // Markers
    p5.fill(255);
    p5.strokeWeight(1);

    for (let point of polygon.vectors) {
      const pos = toScreenPos(point);
      const distToMouse = dist2d(pos, mouseScreenPos);
      if (distToMouse < closestVertexDist && distToMouse < 30) {
        closestVertexDist = distToMouse;
        closestVertexToMouse = point;
      }
      p5.circle(pos.x, pos.y, 12);
    }
  }

  let closestEdgeToMouse: Edge | undefined = undefined;
  let closestEdgeDist = Infinity;

  for (let edge of edges) {
    const { start, end } = edge;
    const center = start.copy().add(end).div(2);

    const startScreenPos = toScreenPos(start);
    const endScreenPos = toScreenPos(end);
    const centerScreenPos = toScreenPos(center);

    const distToMouse = dist2d(centerScreenPos, mouseScreenPos);
    if (distToMouse < closestEdgeDist && distToMouse < 30) {
      closestEdgeDist = distToMouse;
      closestEdgeToMouse = edge;
    }

    //edge
    p5.strokeWeight(3);
    p5.stroke(255, 255, 255);
    p5.line(startScreenPos.x, startScreenPos.y, endScreenPos.x, endScreenPos.y);
  }

  //highlight closest
  const deletes =
    tool === "Delete" &&
    doorInReach() === undefined &&
    cutoutInReach() === undefined;
  const edge =
    closestEdgeToMouse !== undefined && closestEdgeDist < closestVertexDist;
  if (edge) {
    if (closestEdgeToMouse && deletes) {
      const { start, end } = closestEdgeToMouse;
      const startScreenPos = toScreenPos(start);
      const endScreenPos = toScreenPos(end);

      //edge
      p5.strokeWeight(3);
      p5.stroke(255, 0, 0);
      p5.line(
        startScreenPos.x,
        startScreenPos.y,
        endScreenPos.x,
        endScreenPos.y
      );
    }
  } else {
    if (closestVertexToMouse && deletes) {
      const pos = toScreenPos(closestVertexToMouse);
      p5.fill(255, 0, 0);
      p5.circle(pos.x, pos.y, 12);
    }
  }
}

export function drawLengths(p5: P5CanvasInstance) {
  p5.push();
  p5.textAlign(p5.CENTER, p5.CENTER);
  p5.strokeWeight(1);
  p5.stroke(0);
  p5.fill(255);
  for (const edge of InterfaceData.drawData.edges) {
    // Vector.dist would include z, which holds the vertex id.
    const len = dist2d(edge.start, edge.end);
    const { x, y } = lengthLabelPos(edge);
    p5.textSize(Math.min(12 + (len / 30) * WindowData.scale, 20));
    p5.text(p5.round(len, 1), x, y);
  }
  p5.pop();
}
