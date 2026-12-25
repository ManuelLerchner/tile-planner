import * as THREE from "three";
import { MaterialName } from "./look";

const SIZE = 512;

/** Deterministic, so a plan looks the same every time it is opened. */
export function random(...seed: number[]): number {
  const dot = seed.reduce((sum, s, i) => sum + s * [127.1, 311.7, 74.7][i], 0);
  const value = Math.sin(dot) * 43758.5453;
  return value - Math.floor(value);
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Value noise that repeats every `period` cells, so the texture tiles. */
function noise(x: number, y: number, period: number, seed: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const wrap = (v: number) => ((v % period) + period) % period;
  const at = (i: number, j: number) => random(wrap(i), wrap(j), seed);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const bottom = at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx;
  const top = at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx;
  return bottom * (1 - ty) + top * ty;
}

function fractal(u: number, v: number, base: number, seed: number): number {
  let sum = 0;
  let weight = 0.5;
  for (let cells = base; cells <= base * 16; cells *= 2) {
    sum += weight * noise(u * cells, v * cells, cells, seed);
    weight /= 2;
  }
  return sum;
}

type Rgb = [number, number, number];

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const PAINT: Record<MaterialName, (u: number, v: number) => Rgb> = {
  porcelain: (u, v) =>
    mix([226, 224, 218], [240, 238, 233], fractal(u, v, 4, 1)),
  marble: (u, v) => {
    const warp = fractal(u, v, 3, 2);
    const veins = Math.abs(fractal(u + warp * 0.35, v + warp * 0.2, 3, 3) - 0.48);
    const vein = Math.exp(-veins * 38) * (0.35 + 0.65 * fractal(u, v, 4, 4));
    return mix(mix([244, 243, 240], [225, 226, 228], warp), [120, 124, 132], vein);
  },
  concrete: (u, v) =>
    mix([128, 127, 124], [182, 180, 175], fractal(u, v, 5, 5)),
  terracotta: (u, v) =>
    mix([150, 78, 52], [205, 124, 88], fractal(u, v, 6, 6)),
  slate: (u, v) => mix([38, 42, 48], [88, 94, 102], fractal(u, v * 1, 6, 7)),
};

export function tileTexture(material: MaterialName): THREE.Texture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const [r, g, b] = PAINT[material](x / SIZE, y / SIZE);
      image.data.set([r, g, b, 255], (y * SIZE + x) * 4);
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

const SUN_RADIUS = THREE.MathUtils.degToRad(3);

/**
 * Sky as an environment map. The ray tracer also needs the sun in it: a disc
 * of real size gives soft shadow edges, which a directional light cannot.
 */
export function skyTexture(sun?: {
  direction: THREE.Vector3;
  intensity: number;
}): THREE.DataTexture {
  const width = 512;
  const height = 256;
  const data = new Uint16Array(width * height * 4);
  const solidAngle = 2 * Math.PI * (1 - Math.cos(SUN_RADIUS));
  const direction = new THREE.Vector3();

  for (let y = 0; y < height; y++) {
    const elevation = ((y + 0.5) / height - 0.5) * Math.PI;
    const up = Math.sin(elevation);
    const haze = Math.pow(1 - Math.abs(up), 3);
    const sky: Rgb =
      up > 0
        ? mix([0.62, 0.78, 1.05], [1.05, 1.02, 0.96], haze)
        : [0.32, 0.31, 0.3];
    for (let x = 0; x < width; x++) {
      let color = sky;
      if (sun) {
        // Matches the equirectangular lookup in three.js.
        const azimuth = ((x + 0.5) / width - 0.5) * 2 * Math.PI;
        const flat = Math.cos(elevation);
        direction.set(
          flat * Math.cos(azimuth),
          up,
          flat * Math.sin(azimuth)
        );
        if (direction.angleTo(sun.direction) < SUN_RADIUS) {
          const radiance = sun.intensity / solidAngle;
          color = [radiance, radiance * 0.93, radiance * 0.82];
        }
      }
      const i = (y * width + x) * 4;
      data[i] = THREE.DataUtils.toHalfFloat(color[0]);
      data[i + 1] = THREE.DataUtils.toHalfFloat(color[1]);
      data[i + 2] = THREE.DataUtils.toHalfFloat(color[2]);
      data[i + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }

  const texture = new THREE.DataTexture(
    data,
    width,
    height,
    THREE.RGBAFormat,
    THREE.HalfFloatType
  );
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.wrapS = THREE.RepeatWrapping;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
