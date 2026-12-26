import { PolygonMesh } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import { shapesOf } from "../layout/cutouts";

/**
 * Corners of each connected group of points except cutouts, in drawing order. Unlike
 * DrawingToVectors this needs no p5, so it suits pages without a canvas.
 */
export function roomsFromMesh(mesh: PolygonMesh): Point[][] {
  const byId = new Map(mesh.vertices.map((vertex) => [vertex.id, vertex]));
  const rooms = shapesOf(mesh).filter(({ cutout }) => !cutout);
  return rooms.map(({ ids }) =>
    ids.flatMap((id) => {
      const vertex = byId.get(id);
      return vertex ? [{ x: vertex.x, y: vertex.y }] : [];
    })
  );
}
