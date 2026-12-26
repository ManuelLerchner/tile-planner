import { withoutWall } from "../layout/walls";
import { InterfaceData } from "../TilePlanner";
import { Edge } from "./DBConverter";
import { setMesh } from "./setMesh";

export function deleteEdge(edge: Edge) {
  setMesh(withoutWall(edge.id, InterfaceData.mesh));
}
