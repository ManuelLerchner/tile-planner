import { PolygonMesh } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import { cutoutsFromMesh } from "./cutouts";
import { DoorSpan, doorSpans } from "./doors";

/** What a room has besides walls and tiles. */
export type Fixtures = { doors: DoorSpan[]; cutouts: Point[][] };

export const fixturesOf = (mesh: PolygonMesh): Fixtures => ({
  doors: doorSpans(mesh),
  cutouts: cutoutsFromMesh(mesh),
});
