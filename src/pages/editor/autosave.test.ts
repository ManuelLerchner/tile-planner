import { createAutosave, SaveStatus } from "./autosave";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const settle = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

test("saves once, with the latest value, after the changes stop", async () => {
  const save = jest.fn(async (_: number) => {});
  const statuses: SaveStatus[] = [];
  const { change, isBusy } = createAutosave(save, (s) => statuses.push(s));
  change(1);
  jest.advanceTimersByTime(600);
  change(2);
  jest.advanceTimersByTime(600);
  expect(save).not.toHaveBeenCalled();
  expect(isBusy()).toBe(true);
  jest.advanceTimersByTime(400);
  await settle();
  expect(save.mock.calls).toEqual([[2]]);
  expect(statuses[statuses.length - 1]).toBe("saved");
  expect(isBusy()).toBe(false);
});

test("a change during a save waits for it and is saved afterwards", async () => {
  const done: (() => void)[] = [];
  const save = jest.fn((_: number) => new Promise<void>((r) => done.push(r)));
  const statuses: SaveStatus[] = [];
  const { change } = createAutosave(save, (s) => statuses.push(s));
  change(1);
  jest.advanceTimersByTime(1000);
  change(2);
  jest.advanceTimersByTime(1000);
  expect(save.mock.calls).toEqual([[1]]);
  done[0]();
  await settle();
  expect(save.mock.calls).toEqual([[1], [2]]);
  expect(statuses).not.toContain("saved");
  done[1]();
  await settle();
  expect(statuses[statuses.length - 1]).toBe("saved");
});

test("reports a failed save and tries again", async () => {
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const save = jest
    .fn(async (_: number) => {})
    .mockRejectedValueOnce(new Error("offline"));
  const statuses: SaveStatus[] = [];
  const { change, isBusy } = createAutosave(save, (s) => statuses.push(s));
  change(1);
  jest.advanceTimersByTime(1000);
  await settle();
  expect(statuses[statuses.length - 1]).toBe("error");
  expect(isBusy()).toBe(true);
  jest.advanceTimersByTime(5000);
  await settle();
  expect(save.mock.calls).toEqual([[1], [1]]);
  expect(statuses[statuses.length - 1]).toBe("saved");
  log.mockRestore();
});

test("closing saves what is waiting, silently", async () => {
  const save = jest.fn(async (_: number) => {});
  const onStatus = jest.fn();
  const { change, close } = createAutosave(save, onStatus);
  change(1);
  onStatus.mockClear();
  close();
  await settle();
  expect(save.mock.calls).toEqual([[1]]);
  expect(onStatus).not.toHaveBeenCalled();
});
