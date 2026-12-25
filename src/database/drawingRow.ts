import { PolygonMesh } from "../types/Drawing";
import { Plan } from "../types/Plan";
import { TileMode } from "../types/TileMode";

export type DrawingRow = {
  id: string;
  mesh: PolygonMesh;
  tile_dims_x: number;
  tile_dims_y: number;
  tile_offset_x: number;
  tile_offset_y: number;
  tile_mode: TileMode;
  /** Missing until the add_grout migration has run. */
  grout?: number;
  projects: {
    name: string;
    description: string;
    user_id: string;
  };
};

/** A nominal 30 cm tile: with the joint it makes a 30 cm grid. */
export const DEFAULT_TILE = {
  tile_dims_x: 29.8,
  tile_dims_y: 29.8,
  grout: 0.2,
};

export const planFromRow = (row: Omit<DrawingRow, "projects">): Plan => ({
  mesh: row.mesh,
  tileDims: [row.tile_dims_x, row.tile_dims_y],
  tileOffset: { x: row.tile_offset_x, y: row.tile_offset_y },
  tileMode: row.tile_mode,
  grout: row.grout ?? 0,
});
