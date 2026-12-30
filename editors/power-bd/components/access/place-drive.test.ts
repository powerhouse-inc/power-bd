import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { placeDrive } from "./useDriveSwitchboard.js";

type Directory = Parameters<typeof placeDrive>[0];
const PAGE = Symbol.for("workos.from-server.1");
const BASE = "https://sb.example.org";
/** The directory of the host; it answers these, one after the other, and then the last one. */
const directory = (...answers: (string | undefined)[]) => {
  const locate = vi.fn(() => {
    const base = answers.length > 1 ? answers.shift() : answers.at(0);
    return Promise.resolve(base && { base });
  });
  return { asked: locate, it: { locate } as unknown as Directory };
};

beforeEach(() => {
  const kept = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => kept.set(key, value),
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  Reflect.deleteProperty(globalThis, PAGE);
});

it("a drive kept only in this browser is here", async () => {
  expect(await placeDrive(directory(undefined).it, "mine")).toEqual({
    kind: "here",
  });
});

it("a drive of a server stays there when the page loads without a connection", async () => {
  await placeDrive(directory(BASE).it, "office");
  expect(await placeDrive(directory(undefined).it, "office")).toEqual({
    kind: "server",
    base: BASE,
  });
});

it("waits while the drive is put on its server, instead of taking the old copy here", async () => {
  vi.useFakeTimers();
  const narrowing = new Set(["office"]);
  Reflect.set(globalThis, PAGE, { narrowing });
  const { asked, it: here } = directory(undefined, undefined, BASE);
  const placed = placeDrive(here, "office");
  await vi.advanceTimersByTimeAsync(1_000);
  expect(await placed).toEqual({ kind: "server", base: BASE });
  expect(asked).toHaveBeenCalledTimes(3);
});

it("does not wait for ever, and does not call such a drive one kept here", async () => {
  vi.useFakeTimers();
  Reflect.set(globalThis, PAGE, { narrowing: new Set(["office"]) });
  const placed = placeDrive(directory(undefined).it, "office");
  await vi.advanceTimersByTimeAsync(10_000);
  expect(await placed).toEqual({ kind: "unknown" });
});

it("works without the shared part, without storage and without a directory", async () => {
  vi.stubGlobal("localStorage", undefined);
  expect(await placeDrive(directory(BASE).it, "office")).toEqual({
    kind: "server",
    base: BASE,
  });
  expect(await placeDrive(directory(undefined).it, "x")).toEqual({
    kind: "here",
  });
  expect(await placeDrive(null as unknown as Directory, "x")).toEqual({
    kind: "unknown",
  });
});
