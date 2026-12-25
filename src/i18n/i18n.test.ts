import { de } from "./de";
import { en } from "./en";
import { preferredLanguage } from "./LanguageProvider";

const shape = (value: unknown): unknown =>
  value !== null && typeof value === "object"
    ? Object.fromEntries(
        Object.entries(value).map(([key, child]) => [key, shape(child)])
      )
    : typeof value;

// TypeScript checks keys, but not the length of lists.
test("German and English have the same structure", () => {
  expect(shape(de)).toEqual(shape(en));
});

test("German is the default until somebody chooses", () => {
  expect(preferredLanguage(null)).toBe("de");
  expect(preferredLanguage("nonsense")).toBe("de");
  expect(preferredLanguage("en")).toBe("en");
});
