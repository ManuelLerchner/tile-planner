import { PolygonMesh } from "../../../../types/Drawing";
import { InterfaceData } from "../TilePlanner";
import { DrawingToVectors } from "./DBConverter";

/** Meshes are never changed in place, because undo keeps the old ones. */
export function setMesh(mesh: PolygonMesh) {
  InterfaceData.mesh = mesh;
  InterfaceData.drawData = DrawingToVectors(mesh);
}
