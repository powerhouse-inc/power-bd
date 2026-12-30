import { expect, it } from "vitest";
import { entryIn } from "./useCitedChat.js";

type Drive = Parameters<typeof entryIn>[0];

it("finds a cited document in the vault, and nothing in an account, which lists no files", () => {
  const file = {
    id: "note",
    name: "Note",
    kind: "file",
    documentType: "bai/note",
  };
  const vault = { state: { global: { nodes: [file] } } } as unknown as Drive;
  expect(entryIn(vault, "note")).toBe(file);
  for (const account of [{}, { state: {} }, { state: { global: {} } }])
    expect(entryIn(account as Drive, "note")).toBeUndefined();
  expect(entryIn(undefined, "note")).toBeUndefined();
});
