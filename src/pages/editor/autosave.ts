export type SaveStatus = "saved" | "saving" | "error";

const DELAY_MS = 1000;
const RETRY_MS = 5000;

/**
 * Saves shortly after the latest change, one save at a time so that an old one
 * can never overtake a newer one. Failed saves are tried again.
 */
export function createAutosave<T>(
  save: (value: T) => Promise<void>,
  onStatus: (status: SaveStatus) => void
) {
  let pending: { value: T } | undefined;
  let running = false;
  let closed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const report = (status: SaveStatus) => {
    if (!closed) onStatus(status);
  };
  const schedule = (delay: number) => {
    clearTimeout(timer);
    timer = setTimeout(flush, delay);
  };

  /** Saves what is waiting without further delay. */
  async function flush() {
    clearTimeout(timer);
    if (running || !pending) return;
    const job = pending;
    pending = undefined;
    running = true;
    report("saving");
    let failed = false;
    try {
      await save(job.value);
    } catch (error) {
      console.error(error);
      failed = true;
    }
    running = false;
    if (failed) {
      pending = pending ?? job;
      report("error");
      if (!closed) schedule(RETRY_MS);
    } else if (pending) {
      flush();
    } else {
      report("saved");
    }
  }

  return {
    change(value: T) {
      pending = { value };
      report("saving");
      schedule(DELAY_MS);
    },
    flush,
    /** Still saves what is waiting, but no longer reports or retries. */
    close() {
      closed = true;
      flush();
    },
    /** Whether leaving now would lose changes. */
    isBusy: () => running || pending !== undefined,
  };
}
