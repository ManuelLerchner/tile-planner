import { useEffect, useRef } from "react";

/** Fields that need the keys themselves; a select jumps to typed letters. */
const typesInto = (target: EventTarget | null) =>
  target instanceof HTMLElement && !!target.closest("input, textarea, select");

/**
 * Keys by name as in KeyboardEvent.key, in lower case. "mod+" stands for Cmd or
 * Ctrl and "shift+" comes after it.
 * An action that returns false leaves the key to the browser.
 */
export function useShortcuts(
  shortcuts: Record<string, (() => unknown) | undefined>
) {
  const latest = useRef(shortcuts);
  latest.current = shortcuts;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || typesInto(e.target)) return;
      const mod = e.metaKey || e.ctrlKey;
      const name =
        (mod ? "mod+" : "") +
        (mod && e.shiftKey ? "shift+" : "") +
        e.key.toLowerCase();
      const action = latest.current[name];
      if (!action || action() === false) return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
