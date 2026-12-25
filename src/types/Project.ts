import { DrawingRow } from "../database/drawingRow";

export type Project = {
  id: string;
  name: string;
  description: string;
  created_at: string;
  drawings: Omit<DrawingRow, "projects"> | null;
};
