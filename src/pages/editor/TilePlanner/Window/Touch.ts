/** How far a finger may slip, in pixels, and still count as a tap. */
export const TAP_TOLERANCE = 8;

export type Touches = {
  count: number;
  /** Center of the first two fingers, relative to the canvas. */
  x: number;
  y: number;
  /** Distance between the first two fingers; 0 for a single one. */
  spread: number;
};

export function readTouches(
  e: TouchEvent,
  canvas: HTMLCanvasElement
): Touches {
  const { left, top } = canvas.getBoundingClientRect();
  const a = e.targetTouches[0];
  const b = e.targetTouches[1] ?? a;
  return {
    count: e.targetTouches.length,
    x: (a.clientX + b.clientX) / 2 - left,
    y: (a.clientY + b.clientY) / 2 - top,
    spread: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
  };
}
