import { useCallback, useEffect, useRef, useState } from "react";
import { createAutosave, SaveStatus } from "./autosave";

/** Saves the value whenever it changes; without `save` it does nothing. */
export function useAutosave<T>(
  value: T,
  save: ((value: T) => Promise<void>) | undefined
) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const autosave = useRef<ReturnType<typeof createAutosave<T>>>();
  const seen = useRef(value);
  const latestSave = useRef(save);
  latestSave.current = save;

  useEffect(() => {
    const current = createAutosave<T>(
      async (next) => latestSave.current?.(next),
      setStatus
    );
    autosave.current = current;
    const warn = (e: BeforeUnloadEvent) => {
      if (!current.isBusy()) return;
      current.flush();
      e.preventDefault();
      // Older browsers only ask when this is set.
      e.returnValue = "";
    };
    // Phones may end a page in the background without any further event.
    const hide = () => {
      if (document.visibilityState === "hidden") current.flush();
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("visibilitychange", hide);
      current.close();
    };
  }, []);

  useEffect(() => {
    if (seen.current === value) return;
    seen.current = value;
    if (latestSave.current) autosave.current?.change(value);
  }, [value]);

  const flush = useCallback(() => void autosave.current?.flush(), []);
  return { status, flush };
}
