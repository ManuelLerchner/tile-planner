export const MATERIALS = {
  porcelain: { roughness: 0.28, tone: 0.02 },
  marble: { roughness: 0.1, tone: 0.03 },
  concrete: { roughness: 0.6, tone: 0.06 },
  terracotta: { roughness: 0.75, tone: 0.16 },
  slate: { roughness: 0.45, tone: 0.1 },
} as const;

export type MaterialName = keyof typeof MATERIALS;
export type GroutName = keyof typeof GROUTS;

export const GROUTS = {
  white: "#e8e6e1",
  grey: "#a5a39e",
  anthracite: "#4a4a4c",
  sand: "#b89f80",
} as const;

export type Look = { material: MaterialName; grout: GroutName };

export const DEFAULT_LOOK: Look = { material: "concrete", grout: "white" };
