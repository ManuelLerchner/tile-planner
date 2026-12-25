import { Point } from "../../../../types/Plan";

export type Rect = { x: number; y: number; w: number; h: number };

export function bounds(points: Point[]): Rect {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const { x, y } of points) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

/** Counter-clockwise around the pivot, in radians (y pointing up). */
export function rotate({ x, y }: Point, angle: number, pivot: Point): Point {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const [dx, dy] = [x - pivot.x, y - pivot.y];
  return {
    x: pivot.x + dx * cos - dy * sin,
    y: pivot.y + dx * sin + dy * cos,
  };
}

/** Positive for counter-clockwise polygons (y pointing up). */
export function signedArea(polygon: Point[]): number {
  let sum = 0;
  polygon.forEach((p, i) => {
    const q = polygon[(i + 1) % polygon.length];
    sum += p.x * q.y - q.x * p.y;
  });
  return sum / 2;
}

/** Center of mass; unlike the middle of the bounding box it suits triangles. */
export function centroid(polygon: Point[]): Point {
  // Relative to a corner, which keeps the products small and precise.
  const [{ x: ox, y: oy }] = polygon;
  let x = 0;
  let y = 0;
  polygon.forEach((p, i) => {
    const q = polygon[(i + 1) % polygon.length];
    const cross = (p.x - ox) * (q.y - oy) - (q.x - ox) * (p.y - oy);
    x += (p.x + q.x - 2 * ox) * cross;
    y += (p.y + q.y - 2 * oy) * cross;
  });
  const area = signedArea(polygon);
  return { x: ox + x / (6 * area), y: oy + y / (6 * area) };
}

export function pointInPolygon({ x, y }: Point, polygon: Point[]): boolean {
  let inside = false;
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    if ((a.y > y) !== (b.y > y)) {
      const crossing = a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x);
      if (x < crossing) inside = !inside;
    }
  });
  return inside;
}

function clipAxis(
  polygon: Point[],
  axis: "x" | "y",
  limit: number,
  sign: 1 | -1
): Point[] {
  const out: Point[] = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const da = sign * (a[axis] - limit);
    const db = sign * (b[axis] - limit);
    if (da >= 0) out.push({ x: a.x, y: a.y });
    if ((da > 0 && db < 0) || (da < 0 && db > 0)) {
      const t = da / (da - db);
      out.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
    }
  });
  return out;
}

/**
 * Sutherland-Hodgman with the rectangle as clipper, so the polygon itself may
 * be concave. Disjoint results stay joined by zero-width bridges, which do not
 * affect the area.
 */
export function clipToRect(polygon: Point[], rect: Rect): Point[] {
  let out = clipAxis(polygon, "x", rect.x, 1);
  out = clipAxis(out, "x", rect.x + rect.w, -1);
  out = clipAxis(out, "y", rect.y, 1);
  out = clipAxis(out, "y", rect.y + rect.h, -1);
  return out.filter((p, i) => {
    const q = out[(i + 1) % out.length];
    return Math.hypot(p.x - q.x, p.y - q.y) > 1e-6;
  });
}

function convexHull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (input: Point[]) => {
    const hull: Point[] = [];
    for (const p of input) {
      while (hull.length > 1) {
        const a = hull[hull.length - 2];
        const b = hull[hull.length - 1];
        const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
        if (cross > 1e-9) break;
        hull.pop();
      }
      hull.push(p);
    }
    return hull.slice(0, -1);
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}

/** Narrowest extent in any direction, so diagonal slivers count as narrow too. */
export function minWidth(points: Point[]): number {
  const hull = convexHull(points);
  if (hull.length < 3) return 0;
  return Math.min(
    ...hull.map((a, i) => {
      const b = hull[(i + 1) % hull.length];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      return Math.max(
        ...hull.map(
          (p) =>
            Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) /
            length
        )
      );
    })
  );
}
