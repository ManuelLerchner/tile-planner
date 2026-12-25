import { PolygonMesh } from "./Drawing";
import { TileMode } from "./TileMode";

export type Point = { x: number; y: number };

/** Everything needed to lay out a floor. All lengths in cm. */
export type Plan = {
  mesh: PolygonMesh;
  tileDims: [number, number];
  tileOffset: Point;
  tileMode: TileMode;
  grout: number;
};
