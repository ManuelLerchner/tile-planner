import p5 from "../p5";

/** p5 only exports it as a member, which cannot be imported by name. */
export class Vector extends p5.Vector {}

export function dist2d(a: Vector, b: Vector) {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
}

export function center(a: Vector, b: Vector) {
  return a.copy().add(b).div(2);
}
