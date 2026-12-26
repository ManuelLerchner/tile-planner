import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Point } from "../../../types/Plan";
import { overlap } from "../TilePlanner/layout/boolean";
import { DoorSpan, openings } from "../TilePlanner/layout/doors";
import { Fixtures } from "../TilePlanner/layout/fixtures";
import {
  clipToRect,
  pointInPolygon,
  signedArea,
} from "../TilePlanner/layout/geometry";
import { Layout } from "../TilePlanner/layout/layout";
import { GROUTS, Look, MATERIALS } from "./look";
import { random, tileTexture } from "./textures";

// Plans are in cm with y pointing up; the scene is in metres with y as height.
const M = 0.01;
const WALL_HEIGHT = 2.4;
const WALL_THICKNESS = 0.1;
const DOOR_HEIGHT = 2;
const TILE_THICKNESS = 0.008;
const GROUT_DEPTH = 0.0015;
/** Rounded tile edges, in cm; keeps tiles apart when laid without a joint. */
const EDGE = 0.1;
const TEXTURE_METRES = 1.3;

type Wall = { mesh: THREE.Mesh; origin: THREE.Vector3; outward: THREE.Vector3 };

const toVectors = (points: Point[]) =>
  points.map((p) => new THREE.Vector2(p.x * M, p.y * M));

function toShape(points: Point[], holes: Point[][] = []) {
  const shape = new THREE.Shape(toVectors(points));
  shape.holes = holes.map((hole) => new THREE.Path(toVectors(hole)));
  return shape;
}

/** A flat area at this height, seen from above. */
function flat(shape: THREE.Shape, height: number, material: THREE.Material) {
  const geometry = new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, height, 0);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

function floorGeometry(layout: Layout, tone: number) {
  const { origin, angle } = layout.frame;
  const geometries = layout.pieces.flatMap(({ cut, cutHoles, col, row, tile }) => {
    const face = clipToRect(cut, {
      x: tile.x + EDGE,
      y: tile.y + EDGE,
      w: tile.w - 2 * EDGE,
      h: tile.h - 2 * EDGE,
    });
    if (face.length < 3) return [];
    const geometry = new THREE.ExtrudeGeometry(toShape(face, cutHoles), {
      depth: TILE_THICKNESS,
      bevelEnabled: false,
    });
    const position = geometry.getAttribute("position");
    const uv = geometry.getAttribute("uv") as THREE.BufferAttribute;
    // The ray tracer only reads vertex colors that include alpha.
    const colors = new Float32Array(position.count * 4);
    const shade = 1 - tone * random(col, row, 1);
    const [du, dv] = [random(col, row, 2), random(col, row, 3)];
    const flip = random(col, row, 4) > 0.5 ? -1 : 1;
    for (let i = 0; i < position.count; i++) {
      uv.setXY(
        i,
        (flip * (position.getX(i) - tile.x * M)) / TEXTURE_METRES + du,
        (flip * (position.getY(i) - tile.y * M)) / TEXTURE_METRES + dv
      );
      colors.set([shade, shade, shade, 1], i * 4);
    }
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 4));
    geometry.translate(-origin.x * M, -origin.y * M, 0);
    geometry.rotateZ(angle);
    geometry.translate(origin.x * M, origin.y * M, 0);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, -TILE_THICKNESS, 0);
    return [geometry];
  });
  const merged = mergeGeometries(geometries);
  geometries.forEach((geometry) => geometry.dispose());
  return merged;
}

/** A box between two corners, in metres; x along the wall, z out of the room. */
type Box = { x: [number, number]; y: [number, number]; z: [number, number] };

/** One mesh for all boxes, or none if they are too thin to see. */
function boxes(parts: Box[], material: THREE.Material): THREE.Mesh[] {
  const geometries = parts
    .filter(({ x }) => x[1] - x[0] > 1e-4)
    .map(({ x, y, z }) =>
      new THREE.BoxGeometry(x[1] - x[0], y[1] - y[0], z[1] - z[0]).translate(
        (x[0] + x[1]) / 2,
        (y[0] + y[1]) / 2,
        (z[0] + z[1]) / 2
      )
    );
  if (geometries.length === 0) return [];
  const merged = mergeGeometries(geometries);
  geometries.forEach((geometry) => geometry.dispose());
  return [new THREE.Mesh(merged, material)];
}

type Materials = Record<
  "paint" | "skirting" | "door" | "metal",
  THREE.Material
>;

/** A closed door with its frame, for an opening in a wall of this length. */
function buildDoor(
  [from, to]: [number, number],
  wallLength: number,
  { skirting, door, metal }: Materials
): THREE.Mesh[] {
  const FRAME = 0.07;
  const front = 0.02;
  const left = Math.max(from - FRAME, 0);
  const right = Math.min(to + FRAME, wallLength);
  // Deeper than the skirting boards, which end at the opening behind it.
  const z: Box["z"] = [-0.016, 0];
  const frame: Box[] = [
    { x: [left, from], y: [0, DOOR_HEIGHT], z },
    { x: [to, right], y: [0, DOOR_HEIGHT], z },
    { x: [left, right], y: [DOOR_HEIGHT, DOOR_HEIGHT + FRAME], z },
    { x: [from, to], y: [-0.01, 0], z: [0, WALL_THICKNESS] },
  ];

  const margin = 0.13;
  const wide = to - from > 4 * margin;
  const panels: Box[] = wide
    ? [
        [0.16, 0.85],
        [1.12, DOOR_HEIGHT - 0.14],
      ].map(([bottom, top]) => ({
        x: [from + margin, to - margin],
        y: [bottom, top],
        z: [front - 0.01, front],
      }))
    : [];
  const leaf: Box = {
    x: [from + 0.004, to - 0.004],
    y: [0.005, DOOR_HEIGHT - 0.004],
    z: [front, front + 0.04],
  };

  const grip = to - 0.065;
  const handle: Box[] = wide
    ? [
        { x: [grip - 0.012, grip + 0.012], y: [0.9, 1.12], z: [0.012, front] },
        { x: [grip - 0.01, grip + 0.01], y: [1.04, 1.06], z: [-0.035, front] },
        { x: [grip - 0.12, grip + 0.01], y: [1.04, 1.06], z: [-0.05, -0.034] },
      ]
    : [];
  return [
    ...boxes(frame, skirting),
    ...boxes([leaf, ...panels], door),
    ...boxes(handle, metal),
  ];
}

function buildWalls(
  room: Point[],
  doors: DoorSpan[],
  materials: Materials
): Wall[] {
  const corners = signedArea(room) > 0 ? room : [...room].reverse();
  const count = corners.length;
  const heading = (i: number) => {
    const a = corners[(i + count) % count];
    const b = corners[(i + 1 + count) % count];
    return Math.atan2(b.y - a.y, b.x - a.x);
  };
  // Walls overlap at outer corners so that no gap shows.
  const extension = (from: number, to: number) => {
    const turn = Math.atan2(Math.sin(to - from), Math.cos(to - from));
    return turn > 0 ? WALL_THICKNESS * Math.min(Math.tan(turn / 2), 2) : 0;
  };

  return corners.map((a, i) => {
    const b = corners[(i + 1) % count];
    const angle = heading(i);
    const length = Math.hypot(b.x - a.x, b.y - a.y) * M;
    const before = extension(heading(i - 1), angle);
    const after = extension(angle, heading(i + 1));

    const gaps = openings(a, b, doors).map(([from, to]): [number, number] => [
      from * M,
      to * M,
    ]);
    /** The stretches between the doors, for a wall with these ends. */
    const solid = (start: number, end: number, rest: Omit<Box, "x">): Box[] =>
      [...gaps, [end, end]].map(([from], j) => ({
        x: [j === 0 ? start : gaps[j - 1][1], from],
        ...rest,
      }));
    const z: Box["z"] = [0, WALL_THICKNESS];
    const [mesh] = boxes(
      [
        ...solid(-before, length + after, { y: [0, WALL_HEIGHT], z }),
        ...gaps.map((x): Box => ({ x, y: [DOOR_HEIGHT, WALL_HEIGHT], z })),
      ],
      materials.paint
    );
    mesh.position.set(a.x * M, 0, -a.y * M);
    mesh.rotation.y = angle;

    mesh.add(
      ...boxes(
        solid(0, length, { y: [0, 0.06], z: [-0.012, 0] }),
        materials.skirting
      ),
      ...gaps.flatMap((gap) => buildDoor(gap, length, materials))
    );
    mesh.traverse((object) => {
      object.castShadow = object.receiveShadow = true;
    });

    return {
      mesh,
      origin: mesh.position.clone(),
      outward: new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)),
    };
  });
}

export class RoomScene {
  readonly group = new THREE.Group();
  readonly center = new THREE.Vector3();
  readonly radius: number;
  /** Corners of the rooms at floor level and at the top of the walls. */
  readonly corners: THREE.Vector3[];
  private walls: Wall[] = [];
  private rooms: Point[][];
  private tiles: THREE.MeshPhysicalMaterial;
  private grout: THREE.MeshStandardMaterial;

  constructor(
    rooms: Point[][],
    layout: Layout,
    look: Look,
    { doors, cutouts }: Fixtures
  ) {
    this.rooms = rooms.filter((room) => room.length > 2);
    this.corners = this.rooms
      .flat()
      .flatMap(({ x, y }) =>
        [0, WALL_HEIGHT].map((z) => new THREE.Vector3(x * M, z, -y * M))
      );
    const { roughness, tone } = MATERIALS[look.material];
    this.tiles = new THREE.MeshPhysicalMaterial({
      map: tileTexture(look.material),
      roughness,
      vertexColors: true,
    });
    this.grout = new THREE.MeshStandardMaterial({
      color: GROUTS[look.grout],
      roughness: 0.95,
    });
    const paint = new THREE.MeshStandardMaterial({
      color: "#e9e4da",
      roughness: 0.92,
    });
    const skirting = new THREE.MeshStandardMaterial({
      color: "#fbfaf7",
      roughness: 0.4,
    });
    const door = new THREE.MeshStandardMaterial({
      color: "#a9713f",
      roughness: 0.5,
    });
    const metal = new THREE.MeshStandardMaterial({
      color: "#c9ccd1",
      roughness: 0.3,
      metalness: 1,
    });
    const concrete = new THREE.MeshStandardMaterial({
      color: "#b3afa7",
      roughness: 0.95,
    });
    const materials = { paint, skirting, door, metal };

    if (layout.pieces.length > 0) {
      const floor = new THREE.Mesh(floorGeometry(layout, tone), this.tiles);
      floor.receiveShadow = true;
      this.group.add(floor);
    }
    for (const room of this.rooms) {
      this.group.add(
        flat(toShape(room), -GROUT_DEPTH, this.grout),
        ...cutouts
          .flatMap((cutout) => overlap(cutout, room))
          .map(({ outer, holes }) =>
            flat(toShape(outer, holes), -GROUT_DEPTH / 2, concrete)
          )
      );
      this.walls.push(...buildWalls(room, doors, materials));
    }
    this.walls.forEach((wall) => this.group.add(wall.mesh));

    const box = new THREE.Box3().setFromObject(this.group);
    box.getCenter(this.center);
    this.radius = box.getSize(new THREE.Vector3()).length() / 2;
  }

  contains({ x, y, z }: THREE.Vector3): boolean {
    const plan = { x: x / M, y: -z / M };
    return (
      y < WALL_HEIGHT && this.rooms.some((room) => pointInPolygon(plan, room))
    );
  }

  /** Hides walls that stand between an outside camera and the floor. */
  updateWalls({ position }: THREE.Camera) {
    const inside = this.contains(position);
    const offset = new THREE.Vector3();
    for (const { mesh, origin, outward } of this.walls) {
      mesh.visible =
        inside || offset.subVectors(position, origin).dot(outward) < 0;
    }
  }

  /** Eye-level spot near the corner that is furthest from the middle. */
  standingPoint(): { eye: THREE.Vector3; target: THREE.Vector3 } | undefined {
    const [room] = [...this.rooms].sort(
      (a, b) => Math.abs(signedArea(b)) - Math.abs(signedArea(a))
    );
    if (!room) return undefined;
    const middle = {
      x: room.reduce((sum, p) => sum + p.x, 0) / room.length,
      y: room.reduce((sum, p) => sum + p.y, 0) / room.length,
    };
    const spots = room
      .map((p) => ({
        x: p.x + (middle.x - p.x) * 0.18,
        y: p.y + (middle.y - p.y) * 0.18,
      }))
      .filter((p) => pointInPolygon(p, room))
      .sort(
        (a, b) =>
          Math.hypot(b.x - middle.x, b.y - middle.y) -
          Math.hypot(a.x - middle.x, a.y - middle.y)
      );
    const spot = spots[0] ?? middle;
    return {
      eye: new THREE.Vector3(spot.x * M, 1.6, -spot.y * M),
      target: new THREE.Vector3(middle.x * M, 0.7, -middle.y * M),
    };
  }

  dispose() {
    this.group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      object.material.dispose();
    });
    this.tiles.map?.dispose();
    this.tiles.dispose();
    this.grout.dispose();
  }
}
