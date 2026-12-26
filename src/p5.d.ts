// p5 has types for the whole package only.
declare module "p5/core" {
  export { default } from "p5";
}
declare module "p5/shape" {
  const addon: (p5: typeof import("p5").default) => void;
  export default addon;
}
declare module "p5/color" {
  export { default } from "p5/shape";
}
declare module "p5/events" {
  export { default } from "p5/shape";
}
declare module "p5/math" {
  export { default } from "p5/shape";
}
declare module "p5/type" {
  export { default } from "p5/shape";
}
