import { Vector } from "../math/Vector";
import { InterfaceData } from "../TilePlanner";
import { deleteEdge } from "./deleteEdge";

jest.mock("../TilePlanner", () => ({ InterfaceData: {} }));
jest.mock("../math/Vector", () => ({ Vector: class {} }));

test("keeps other walls that share a corner with the deleted one", () => {
  InterfaceData.mesh = {
    vertices: [0, 1, 2, 3].map((id) => ({ id, x: id, y: 0 })),
    edges: [
      { startID: 0, endID: 1 },
      { startID: 0, endID: 2 },
      { startID: 3, endID: 1 },
    ],
  };
  deleteEdge({ start: new Vector(), end: new Vector(), id: [0, 1] });
  expect(InterfaceData.mesh.edges).toEqual([
    { startID: 0, endID: 2 },
    { startID: 3, endID: 1 },
  ]);
});
