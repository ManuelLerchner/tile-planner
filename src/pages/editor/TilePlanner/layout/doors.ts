import { Door, PolygonMesh } from "../../../../types/Drawing";
import { Point } from "../../../../types/Plan";
import { along, distance, dot, lineThrough, minus, position } from "./lines";
import { cornerOf, WallID } from "./walls";

/** The two ends of a door opening. */
export type DoorSpan = { from: Point; to: Point };

export const DOOR_WIDTH = 90;

function wallLine(
  { startID, endID }: Omit<Door, "offset" | "width">,
  mesh: PolygonMesh
) {
  const [start, end] = [cornerOf(startID, mesh), cornerOf(endID, mesh)];
  const line = start && end && lineThrough(start, end);
  return line && { line, length: distance(start, end) };
}

const clamp = (value: number, max: number) =>
  Math.min(Math.max(value, 0), Math.max(max, 0));

/** Doors stay inside their wall, also after it got shorter. */
export function doorSpan(door: Door, mesh: PolygonMesh): DoorSpan | undefined {
  const wall = wallLine(door, mesh);
  if (!wall) return undefined;
  const width = Math.min(door.width, wall.length);
  const offset = clamp(door.offset, wall.length - width);
  return {
    from: along(wall.line, offset),
    to: along(wall.line, offset + width),
  };
}

export const doorSpans = (mesh: PolygonMesh): DoorSpan[] =>
  (mesh.doors ?? []).flatMap((door) => doorSpan(door, mesh) ?? []);

/** A door centered at the point; undefined where another one is in the way. */
export function doorAt(
  [startID, endID]: WallID,
  at: Point,
  mesh: PolygonMesh
): Door | undefined {
  const wall = wallLine({ startID, endID }, mesh);
  if (!wall) return undefined;
  const width = Math.min(DOOR_WIDTH, wall.length);
  const center = position(at, wall.line);
  const offset = clamp(Math.round(center - width / 2), wall.length - width);
  const taken = (mesh.doors ?? []).some((other) => {
    if (other.startID !== startID || other.endID !== endID) return false;
    const span = doorSpan(other, mesh);
    return (
      span &&
      position(span.from, wall.line) < offset + width &&
      position(span.to, wall.line) > offset
    );
  });
  return taken ? undefined : { startID, endID, offset, width };
}

export const addDoor = (door: Door, mesh: PolygonMesh): PolygonMesh => ({
  ...mesh,
  doors: [...(mesh.doors ?? []), door],
});

export const removeDoor = (index: number, mesh: PolygonMesh): PolygonMesh => ({
  ...mesh,
  doors: mesh.doors?.filter((_, i) => i !== index),
});

const changeDoor = (
  index: number,
  part: Partial<Door>,
  mesh: PolygonMesh
): PolygonMesh => ({
  ...mesh,
  doors: mesh.doors?.map((door, i) =>
    i === index ? { ...door, ...part } : door
  ),
});

/** Keeps the middle of the door in place. */
export function setDoorWidth(index: number, width: number, mesh: PolygonMesh) {
  const door = mesh.doors?.[index];
  const wall = door && wallLine(door, mesh);
  if (!wall) return mesh;
  const fitting = Math.min(width, wall.length);
  const offset = door.offset + (door.width - fitting) / 2;
  return changeDoor(
    index,
    { width: fitting, offset: clamp(offset, wall.length - fitting) },
    mesh
  );
}

export function slideDoor(
  index: number,
  movement: Point,
  step: number,
  mesh: PolygonMesh
): PolygonMesh {
  const door = mesh.doors?.[index];
  const wall = door && wallLine(door, mesh);
  if (!wall) return mesh;
  const target = door.offset + dot(movement, wall.line.dir);
  const offset = step ? Math.round(target / step) * step : target;
  return changeDoor(
    index,
    { offset: clamp(offset, wall.length - door.width) },
    mesh
  );
}

/** Hands the doors of a split wall to the half that holds their middle. */
export function splitDoors(
  [a, b]: WallID,
  id: number,
  at: Point,
  mesh: PolygonMesh
): Door[] | undefined {
  const start = cornerOf(a, mesh);
  return mesh.doors?.map((door) => {
    const forward = door.startID === a && door.endID === b;
    const backward = door.startID === b && door.endID === a;
    const span = doorSpan(door, mesh);
    if (!start || !span || !(forward || backward)) return door;
    const { width } = door;
    const middle = {
      x: (span.from.x + span.to.x) / 2,
      y: (span.from.y + span.to.y) / 2,
    };
    const inFirst = distance(start, middle) < distance(start, at);
    const [startID, from, length] = inFirst
      ? [a, start, distance(start, at)]
      : [id, at, distance(at, cornerOf(b, mesh)!)];
    return {
      startID,
      endID: inFirst ? id : b,
      width: Math.min(width, length),
      offset: clamp(
        distance(from, middle) - width / 2,
        length - Math.min(width, length)
      ),
    };
  });
}

/** Parts of the wall from a to b that doors leave open, in cm from a. */
export function openings(
  a: Point,
  b: Point,
  doors: DoorSpan[]
): [number, number][] {
  const line = lineThrough(a, b);
  if (!line) return [];
  const length = distance(a, b);
  const offLine = (p: Point) =>
    Math.abs(dot(minus(p, a), { x: -line.dir.y, y: line.dir.x }));
  const spans = doors
    .filter(({ from, to }) => offLine(from) < 0.01 && offLine(to) < 0.01)
    .map(({ from, to }) =>
      [position(from, line), position(to, line)].sort((p, q) => p - q)
    )
    .filter(([from, to]) => from > -0.01 && to < length + 0.01)
    .sort((p, q) => p[0] - q[0]);
  return spans.reduce<[number, number][]>((merged, [from, to]) => {
    const last = merged[merged.length - 1];
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else merged.push([Math.max(from, 0), Math.min(to, length)]);
    return merged;
  }, []);
}
