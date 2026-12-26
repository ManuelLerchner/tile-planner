export interface Vertex {
  id: number;
  x: number;
  y: number;
}

export interface IDEdge {
  startID: number;
  endID: number;
}

/** An opening in the wall between two corners. */
export interface Door extends IDEdge {
  /** Distance in cm from the first corner to the door. */
  offset: number;
  width: number;
}

export interface Note {
  x: number;
  y: number;
  text: string;
}

export interface PolygonMesh {
  vertices: Vertex[];
  edges: IDEdge[];
  /** Missing in plans from before there were doors. */
  doors?: Door[];
  notes?: Note[];
  /** Corners of shapes that stay without tiles. */
  cutouts?: number[];
}

export function getFreeID(vertices: Vertex[]) {
  const ids = vertices.map((vertex) => vertex.id);
  const maxID = Math.max(...ids);
  if (maxID === -Infinity) {
    return 0;
  }
  return maxID + 1;
}
