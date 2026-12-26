import { Vector } from "../math/Vector";
import { InterfaceData } from "../TilePlanner";
import { toScreenPos } from "../Window/UnitConverter";

export function nearestPoint(screenPos: Vector): [Vector | undefined, number] {
  const { polygons } = InterfaceData.drawData;

  const points = polygons.map((poly) => poly.vectors).flat();

  const nearestPoint = points.reduce(
    (
      acc: {
        dist: number;
        point?: Vector;
      },
      point: Vector
    ) => {
      const worldPos = toScreenPos(point);
      const dist = worldPos.dist(screenPos);
      if (dist < acc.dist && dist < 30) {
        return { dist, point };
      }
      return acc;
    },
    {
      dist: Infinity,
    }
  );

  return [nearestPoint.point, nearestPoint.dist];
}
