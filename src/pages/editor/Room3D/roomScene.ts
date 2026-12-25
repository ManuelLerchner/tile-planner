import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Point } from "../../../types/Plan";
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
const TILE_THICKNESS = 0.008;
const GROUT_DEPTH = 0.0015;
/** Rounded tile edges, in cm; keeps tiles apart when laid without a joint. */
const EDGE = 0.1;
const TEXTURE_METRES = 1.3;

type Wall = { mesh: THREE.Mesh; origin: THREE.Vector3; outward: THREE.Vector3 };

const toShape = (points: Point[]) =>
  new THREE.Shape(points.map((p) => new THREE.Vector2(p.x * M, p.y * M)));

function floorGeometry(layout: Layout, tone: number) {
  const { origin, angle } = layout.frame;
  const geometries = layout.pieces.flatMap(({ cut, col, row, tile }) => {
    const face = clipToRect(cut, {
      x: tile.x + EDGE,
      y: tile.y + EDGE,
      w: tile.w - 2 * EDGE,
      h: tile.h - 2 * EDGE,
    });
    if (face.length < 3) return [];
    const geometry = new THREE.ExtrudeGeometry(toShape(face), {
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

function buildWalls(
  room: Point[],
  paint: THREE.Material,
  skirting: THREE.Material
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

    const geometry = new THREE.BoxGeometry(
      length + before + after,
      WALL_HEIGHT,
      WALL_THICKNESS
    );
    geometry.translate(
      (length + after - before) / 2,
      WALL_HEIGHT / 2,
      WALL_THICKNESS / 2
    );
    const mesh = new THREE.Mesh(geometry, paint);
    mesh.position.set(a.x * M, 0, -a.y * M);
    mesh.rotation.y = angle;

    const board = new THREE.BoxGeometry(length, 0.06, 0.012);
    board.translate(length / 2, 0.03, -0.006);
    mesh.add(new THREE.Mesh(board, skirting));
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

  constructor(rooms: Point[][], layout: Layout, look: Look) {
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

    if (layout.pieces.length > 0) {
      const floor = new THREE.Mesh(floorGeometry(layout, tone), this.tiles);
      floor.receiveShadow = true;
      this.group.add(floor);
    }
    for (const room of this.rooms) {
      const geometry = new THREE.ShapeGeometry(toShape(room));
      geometry.rotateX(-Math.PI / 2);
      geometry.translate(0, -GROUT_DEPTH, 0);
      const screed = new THREE.Mesh(geometry, this.grout);
      screed.receiveShadow = true;
      this.group.add(screed);
      this.walls.push(...buildWalls(room, paint, skirting));
    }
    this.walls.forEach((wall) => this.group.add(wall.mesh));

    const box = new THREE.Box3().setFromObject(this.group);
    box.getCenter(this.center);
    this.radius = box.getSize(new THREE.Vector3()).length() / 2;
  }

  /** Hides walls that stand between an outside camera and the floor. */
  updateWalls({ position }: THREE.Camera) {
    const plan = { x: position.x / M, y: -position.z / M };
    const inside =
      position.y < WALL_HEIGHT &&
      this.rooms.some((room) => pointInPolygon(plan, room));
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
      target: new THREE.Vector3(middle.x * M, 0.45, -middle.y * M),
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
