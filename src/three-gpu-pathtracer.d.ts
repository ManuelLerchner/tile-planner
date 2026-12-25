declare module "three-gpu-pathtracer" {
  import { Camera, Scene, Vector2, WebGLRenderer } from "three";

  export class WebGLPathTracer {
    constructor(renderer: WebGLRenderer);
    bounces: number;
    filterGlossyFactor: number;
    readonly samples: number;
    readonly tiles: Vector2;
    rasterizeSceneCallback: (scene: Scene, camera: Camera) => void;
    setScene(scene: Scene, camera: Camera): void;
    renderSample(): void;
  }
}
