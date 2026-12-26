import { Translation } from "../../i18n/en";
import { Plan, Point } from "../../types/Plan";
import { Look } from "../editor/Room3D/look";

export type Template = {
  id: keyof Translation["demo"]["templates"];
  plan: Plan;
  look: Look;
};

/** The door is in the wall that starts at the given corner. */
function closedRoom(
  corners: [number, number][],
  door: { corner: number; offset: number; width: number }
): Plan["mesh"] {
  return {
    vertices: corners.map(([x, y], id) => ({ id, x, y })),
    edges: corners.map((_, id) => ({
      startID: id,
      endID: (id + 1) % corners.length,
    })),
    doors: [
      {
        startID: door.corner,
        endID: (door.corner + 1) % corners.length,
        offset: door.offset,
        width: door.width,
      },
    ],
  };
}

const FLUSH: Point = { x: 0, y: 0 };

export const TEMPLATES: Template[] = [
  {
    id: "bathroom",
    plan: {
      mesh: closedRoom(
        [
          [-145, -110],
          [145, -110],
          [145, 70],
          [105, 70],
          [105, 110],
          [-145, 110],
        ],
        { corner: 5, offset: 100, width: 80 }
      ),
      tileDims: [60, 30],
      tileOffset: FLUSH,
      tileMode: "Interlaced 1",
      grout: 0.3,
    },
    look: { material: "marble", grout: "grey" },
  },
  {
    id: "kitchen",
    plan: {
      mesh: closedRoom(
        [
          [-215, -180],
          [215, -180],
          [215, 20],
          [15, 20],
          [15, 180],
          [-215, 180],
        ],
        { corner: 5, offset: 200, width: 90 }
      ),
      tileDims: [60, 60],
      // Leaves narrow strips on purpose, so "Suggest a layout" has work to do.
      tileOffset: { x: 4, y: 4 },
      tileMode: "Straight",
      grout: 0.3,
    },
    look: { material: "concrete", grout: "anthracite" },
  },
  {
    id: "sunroom",
    plan: {
      mesh: closedRoom(
        [
          [-170, -140],
          [170, -140],
          [170, 50],
          [80, 140],
          [-80, 140],
          [-170, 50],
        ],
        { corner: 4, offset: 19, width: 90 }
      ),
      tileDims: [29.8, 29.8],
      tileOffset: FLUSH,
      tileMode: "Straight",
      grout: 0.2,
    },
    look: { material: "terracotta", grout: "anthracite" },
  },
];
