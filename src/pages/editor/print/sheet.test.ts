import { fitLabel, layoutSheet, scaleBar } from "./sheet";

const room = (w: number, h: number) => ({ x: 0, y: 0, w, h });

test("turns the page towards the longer side", () => {
  expect(layoutSheet(room(600, 200), "auto").orientation).toBe("landscape");
  expect(layoutSheet(room(200, 600), "auto").orientation).toBe("portrait");
  expect(layoutSheet(room(200, 600), "landscape").orientation).toBe(
    "landscape"
  );
});

test.each([
  [30, 30],
  [290, 220],
  [430, 360],
  [1500, 300],
  [9000, 9000],
])("a %d × %d cm room fits on the page", (w, h) => {
  const { scale, drawing } = layoutSheet(room(w, h), "auto");
  expect((w * 10) / scale).toBeLessThan(drawing.width);
  expect((h * 10) / scale).toBeLessThan(drawing.height);
});

test("the scale bar stays short", () => {
  for (const scale of [5, 10, 25, 50, 100, 250]) {
    expect((scaleBar(scale) * 10) / scale).toBeLessThanOrEqual(50);
  }
});

describe("fitLabel", () => {
  const strip = [
    { x: 0, y: 0 },
    { x: 8, y: 0 },
    { x: 8, y: 30 },
    { x: 0, y: 30 },
  ];

  test("turns the text along the longer side", () => {
    expect(fitLabel(strip, "8 × 30", 0.5)?.upright).toBe(true);
  });

  test("shrinks the text in a triangle, where a rectangle has more room", () => {
    const square = [{ x: 0, y: 0 }, { x: 30, y: 0 }, { x: 30, y: 30 }];
    const triangle = fitLabel(square, "30 × 30", 0.4);
    const full = fitLabel([...square, { x: 0, y: 30 }], "30 × 30", 0.4);
    expect(triangle!.size).toBeLessThan(full!.size);
  });

  test("leaves out text that would cross the edge", () => {
    expect(fitLabel(strip, "8 × 30", 0.1)).toBeUndefined();
  });
});
