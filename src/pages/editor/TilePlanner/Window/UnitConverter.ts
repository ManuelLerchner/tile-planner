import { Vector } from "../math/Vector";
import { Point } from "../../../../types/Plan";
import { WindowData } from "./Window";

/** Distance in pixels at which things jump to a line while dragged. */
export const SNAP_REACH = 10;

export function pixelsPerCm(): number {
  const { width, range, scale } = WindowData;
  return (width / range) * scale;
}

export function toScreenPos(gamePos: Point): Vector {
  const { width, range, scale, transOffset } = WindowData;
  let x = (((gamePos.x + transOffset.x) * width) / range) * scale;
  let y = -(((gamePos.y + transOffset.y) * width) / range) * scale;

  return new Vector(x, y);
}

export function toGamePos(screenPos: Vector): Vector {
  const { width, range, scale, transOffset } = WindowData;
  let x = screenPos.x / scale / (width / range) - transOffset.x;
  let y = -(screenPos.y / scale / (width / range)) - transOffset.y;

  return new Vector(x, y);
}
