import p5 from "p5/core";
import color from "p5/color";
import events from "p5/events";
import math from "p5/math";
import shape from "p5/shape";
import type from "p5/type";

// The complete package is larger, and its error messages come from a CDN.
// Since 2.4 the core requests them too, for every visitor. Hence ~2.3.
[shape, color, events, math, type].forEach((addon) => addon(p5));
// Without that part, reporting an odd number in a vector would throw.
p5.disableFriendlyErrors = true;

export default p5;
