import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { WebGLPathTracer } from "three-gpu-pathtracer";
import { RoomScene } from "./roomScene";
import { skyTexture } from "./textures";

const SUN_INTENSITY = 3.2;
const SUN_ELEVATION = THREE.MathUtils.degToRad(52);
export const PHOTO_SAMPLES = 300;
export const DEFAULT_SUN_ANGLE = 35;
const OVERVIEW_FOV = 40;
const INSIDE_FOV = 68;
const INSIDE_FOV_NARROW = 85;
/** Share of the picture that the room fills on paper; leaves room for walls. */
const FRAME_FILL = 0.92;
const OVERVIEW_DIRECTION = new THREE.Vector3(0.55, 1.15, 1).normalize();
/** How far `tilt` turns the overview, in radians. */
const MAX_LEAN = { x: 0.9, y: 0.35 };
/** Share of the width by which a backdrop room moves right, from this width. */
const BACKDROP_SHIFT = 0.27;
const BACKDROP_WIDE = 1000;

/**
 * view: the full 3D view.
 * backdrop: a page background. See-through, off-center on wide screens so that
 *   text fits beside the room, and without zoom, which would block scrolling.
 * tilt: a small preview that leans with the pointer, see `tilt`. See-through and
 *   without controls, so that clicks and scrolling belong to the page.
 * paper: an image for printing. See-through, one image pixel per CSS pixel.
 */
export type RoomMode = "view" | "backdrop" | "tilt" | "paper";

/** Where the camera stands and looks. */
export type RoomView = {
  eye: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  /** Width of the screen relative to its height. */
  aspect: number;
};

/** Owns the WebGL side: a live preview, and a ray-traced photo on demand. */
export class RoomRenderer {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 0.05, 200);
  private controls: OrbitControls;
  private sun = new THREE.DirectionalLight("#fff1dc", SUN_INTENSITY);
  private sky = skyTexture();
  private photoSky?: THREE.Texture;
  private pathTracer?: WebGLPathTracer;
  private room?: RoomScene;
  private tracing = false;
  private dirty = true;
  private disposed = false;
  private frame = 0;
  private resizeObserver: ResizeObserver;

  private onPhotoProgress: (samples: number | undefined) => void;
  private onViewChange: (view: RoomView | undefined) => void;
  private startView?: RoomView;
  private mode: RoomMode;
  private size = { width: 0, height: 0 };
  private lean = { x: 0, y: 0 };
  private leanGoal = { x: 0, y: 0 };

  constructor(
    private container: HTMLElement,
    {
      mode = "view",
      view,
      onViewChange = () => {},
      onPhotoProgress = () => {},
    }: {
      mode?: RoomMode;
      /** Where to start; the overview if omitted. */
      view?: RoomView;
      /** Called with undefined for the overview. */
      onViewChange?: (view: RoomView | undefined) => void;
      /** Samples done so far, or undefined while the live preview is shown. */
      onPhotoProgress?: (samples: number | undefined) => void;
    } = {}
  ) {
    this.mode = mode;
    this.startView = view;
    this.onViewChange = onViewChange;
    this.onPhotoProgress = onPhotoProgress;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: mode !== "view",
      // Lets the finished picture be downloaded after the frame ended.
      preserveDrawingBuffer: true,
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.8;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    if (mode === "view") this.scene.background = new THREE.Color("#1b2536");
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun, this.sun.target);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    if (mode === "backdrop") {
      this.controls.enableZoom = false;
      this.controls.enablePan = false;
      this.renderer.domElement.style.touchAction = "pan-y";
    }
    if (mode === "tilt") this.controls.enabled = false;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.controls.addEventListener("change", () => {
      this.stopPhoto();
      this.dirty = true;
      this.onViewChange({
        eye: this.camera.position.clone(),
        target: this.controls.target.clone(),
        fov: this.camera.fov,
        aspect: this.camera.aspect,
      });
    });

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    this.showLivePreview();
    this.loop();
  }

  setRoom(room: RoomScene, sunAngle: number) {
    this.stopPhoto();
    const first = !this.room;
    if (this.room) {
      this.scene.remove(this.room.group);
      this.room.dispose();
    }
    this.room = room;
    this.scene.add(room.group);
    this.setSun(sunAngle);
    if (!first) return;
    if (this.startView) this.showView(this.startView);
    else this.showOverview();
  }

  setSun(degrees: number) {
    if (!this.room) return;
    this.stopPhoto();
    const { center, radius } = this.room;
    const direction = new THREE.Vector3().setFromSphericalCoords(
      1,
      Math.PI / 2 - SUN_ELEVATION,
      THREE.MathUtils.degToRad(degrees)
    );
    this.sun.target.position.copy(center);
    this.sun.position.copy(center).addScaledVector(direction, radius * 3);
    const shadow = this.sun.shadow.camera;
    shadow.left = shadow.bottom = -radius;
    shadow.right = shadow.top = radius;
    shadow.near = radius;
    shadow.far = radius * 5;
    shadow.updateProjectionMatrix();
    this.photoSky?.dispose();
    this.photoSky = undefined;
    this.dirty = true;
  }

  showOverview() {
    if (!this.room) return;
    const { center, radius } = this.room;
    const angle = new THREE.Spherical().setFromVector3(OVERVIEW_DIRECTION);
    angle.theta -= this.lean.x * MAX_LEAN.x;
    angle.phi -= this.lean.y * MAX_LEAN.y;
    const direction = new THREE.Vector3().setFromSpherical(angle);
    if (this.mode === "paper") {
      this.fillFrame(direction);
      return;
    }
    const vertical = THREE.MathUtils.degToRad(OVERVIEW_FOV);
    const horizontal =
      2 * Math.atan(Math.tan(vertical / 2) * this.camera.aspect);
    const distance = radius / Math.sin(Math.min(vertical, horizontal) / 2);
    this.moveCamera(
      center.clone().addScaledVector(direction, distance),
      center.clone(),
      OVERVIEW_FOV
    );
    this.onViewChange(undefined);
  }

  private showView({ eye, target, fov, aspect }: RoomView) {
    const inside = this.room!.contains(eye);
    // The view from inside fills any page, so it only widens on a narrow one.
    const narrow = this.mode === "paper" && this.camera.aspect < 1;
    const widest = inside && narrow ? Math.max(fov, INSIDE_FOV_NARROW) : fov;
    this.moveCamera(eye, target, widest);
    if (this.mode === "paper" && !inside) this.cropToRoom(aspect);
  }

  /**
   * Leaves out the empty space around what was visible on a screen of the given
   * aspect. The camera stays, as walls appear depending on where it stands.
   */
  private cropToRoom(screenAspect: number) {
    const { camera } = this;
    camera.updateMatrixWorld();
    const top = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const right = top * screenAspect;
    const seen = this.room!.corners.map((corner) =>
      corner.clone().applyMatrix4(camera.matrixWorldInverse)
    );
    // Behind the camera there is nothing to measure; keep the whole screen.
    const measurable = seen.every(({ z }) => z < 0);
    const range = (axis: "x" | "y", limit: number) => {
      const values = measurable
        ? seen.map((p) => p[axis] / -p.z)
        : [-limit, limit];
      const [min, max] = [Math.min(...values), Math.max(...values)];
      return [Math.max(min, -limit), Math.min(max, limit)];
    };
    const [x0, x1] = range("x", right);
    const [y0, y1] = range("y", top);
    if (x1 <= x0 || y1 <= y0) return;

    const half =
      Math.max((y1 - y0) / 2, (x1 - x0) / 2 / camera.aspect) / FRAME_FILL;
    const { width, height } = this.size;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(half));
    camera.setViewOffset(
      width,
      height,
      (((x0 + x1) / 2 / (half * camera.aspect)) * width) / 2,
      ((-(y0 + y1) / 2 / half) * height) / 2,
      width,
      height
    );
    this.dirty = true;
  }

  /**
   * Moves the camera as close as the corners of the room allow. The live views
   * keep their distance instead, so that the room can turn without being cut.
   */
  private fillFrame(direction: THREE.Vector3) {
    const { center, radius, corners } = this.room!;
    const right = new THREE.Vector3(0, 1, 0).cross(direction).normalize();
    const up = direction.clone().cross(right);
    const tangent = Math.tan(THREE.MathUtils.degToRad(OVERVIEW_FOV) / 2);
    const target = center.clone();
    let distance = radius * 3;

    const extent = (axis: THREE.Vector3, from: number) => {
      const seen = corners.map((corner) => {
        const p = corner.clone().sub(target);
        return p.dot(axis) / (from - p.dot(direction));
      });
      return [Math.min(...seen), Math.max(...seen)];
    };

    // Moving the camera changes the perspective, so approach the answer.
    for (let step = 0; step < 15; step++) {
      const [left, rightmost] = extent(right, distance);
      const [bottom, top] = extent(up, distance);
      const needed = Math.max(
        (rightmost - left) / 2 / (tangent * this.camera.aspect),
        (top - bottom) / 2 / tangent
      );
      target.addScaledVector(right, ((left + rightmost) / 2) * distance);
      target.addScaledVector(up, ((bottom + top) / 2) * distance);
      distance *= needed / FRAME_FILL;
    }
    this.moveCamera(
      target.clone().addScaledVector(direction, distance),
      target,
      OVERVIEW_FOV
    );
  }

  /** Leans the overview towards a pointer position; both axes from -1 to 1. */
  tilt(x: number, y: number) {
    this.leanGoal = { x, y };
  }

  showInside() {
    const point = this.room?.standingPoint();
    if (point) this.moveCamera(point.eye, point.target, INSIDE_FOV);
  }

  async startPhoto() {
    const { WebGLPathTracer } = await import("three-gpu-pathtracer");
    if (this.disposed || !this.room) return;
    if (!this.pathTracer) {
      this.pathTracer = new WebGLPathTracer(this.renderer);
      this.pathTracer.bounces = 6;
      this.pathTracer.filterGlossyFactor = 0.5;
      // Splitting each sample keeps slower GPUs responsive.
      this.pathTracer.tiles.set(2, 2);
    }
    const direction = this.sun.position
      .clone()
      .sub(this.sun.target.position)
      .normalize();
    this.photoSky =
      this.photoSky ?? skyTexture({ direction, intensity: SUN_INTENSITY });

    this.room.updateWalls(this.camera);
    this.sun.visible = false;
    this.scene.environment = this.photoSky;
    this.scene.environmentIntensity = 1;
    this.pathTracer.setScene(this.scene, this.camera);
    // The live frame shown until the first samples arrive needs its own light.
    this.pathTracer.rasterizeSceneCallback = () => {};
    this.tracing = true;
    this.onPhotoProgress(0);
  }

  stopPhoto() {
    if (!this.tracing) return;
    this.tracing = false;
    this.showLivePreview();
    this.onPhotoProgress(undefined);
  }

  /** The current picture: the live view, or the photo as far as it has come. */
  toDataURL(): string {
    if (!this.tracing) this.renderLive();
    return this.renderer.domElement.toDataURL("image/png");
  }

  toBlob(): Promise<Blob | null> {
    return new Promise((resolve) =>
      this.renderer.domElement.toBlob(resolve, "image/png")
    );
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.controls.dispose();
    this.room?.dispose();
    this.sky.dispose();
    this.photoSky?.dispose();
    this.renderer.dispose();
    // Browsers cap the number of live contexts; do not wait for the GC.
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private showLivePreview() {
    this.sun.visible = true;
    this.scene.environment = this.sky;
    // Rasterised sky light ignores walls, so it has to be dimmed.
    this.scene.environmentIntensity = 0.55;
    this.dirty = true;
  }

  private moveCamera(eye: THREE.Vector3, target: THREE.Vector3, fov: number) {
    this.stopPhoto();
    this.camera.fov = fov;
    this.camera.position.copy(eye);
    this.camera.updateProjectionMatrix();
    this.controls.target.copy(target);
    this.controls.update();
    this.dirty = true;
  }

  private resize() {
    const { clientWidth, clientHeight } = this.container;
    if (clientWidth === 0 || clientHeight === 0) return;
    // The observer also reports the initial size, which must not stop a photo.
    const { width, height } = this.size;
    if (clientWidth === width && clientHeight === height) return;
    this.size = { width: clientWidth, height: clientHeight };
    this.stopPhoto();
    this.renderer.setPixelRatio(
      this.mode === "paper" ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.setSize(clientWidth, clientHeight);
    this.camera.aspect = clientWidth / clientHeight;
    if (this.mode === "backdrop") {
      const shift = clientWidth >= BACKDROP_WIDE ? BACKDROP_SHIFT : 0;
      this.camera.setViewOffset(
        clientWidth,
        clientHeight,
        -shift * clientWidth,
        0,
        clientWidth,
        clientHeight
      );
    }
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  private renderLive() {
    this.dirty = false;
    this.room?.updateWalls(this.camera);
    this.renderer.render(this.scene, this.camera);
  }

  private followPointer() {
    const dx = this.leanGoal.x - this.lean.x;
    const dy = this.leanGoal.y - this.lean.y;
    if (Math.hypot(dx, dy) < 0.002) return;
    this.lean = { x: this.lean.x + dx * 0.15, y: this.lean.y + dy * 0.15 };
    this.showOverview();
  }

  private loop = () => {
    this.frame = requestAnimationFrame(this.loop);
    this.followPointer();
    if (this.tracing && this.pathTracer) {
      if (this.pathTracer.samples >= PHOTO_SAMPLES) return;
      this.pathTracer.renderSample();
      this.onPhotoProgress(Math.floor(this.pathTracer.samples));
    } else if (this.dirty) {
      this.renderLive();
    }
  };
}
