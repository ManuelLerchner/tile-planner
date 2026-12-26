import { Vector } from "p5";
import { withoutCorner } from "../layout/walls";
import { InterfaceData } from "../TilePlanner";
import { setMesh } from "./setMesh";

export function deletePoint(point: Vector) {
  setMesh(withoutCorner(point.z, InterfaceData.mesh));
}
