import type { Action, PHDocument } from "document-model";
import { describe, expect, it, vi } from "vitest";
import {
  createLiveDrive,
  rejectedActions,
  type DriveSource,
} from "./live-drive.js";

type Node = {
  id: string;
  name: string;
  kind: string;
  parentFolder?: string | null;
  documentType?: string;
};

const doc = (
  id: string,
  rev: number,
  extra: Partial<{ nodes: Node[]; ops: unknown[] }> = {},
) =>
  ({
    header: {
      id,
      name: id,
      documentType: extra.nodes ? "powerhouse/document-drive" : "powerbd/lead",
      revision: { global: rev },
    },
    state: { global: extra.nodes ? { nodes: extra.nodes } : { name: id } },
    operations: { global: extra.ops ?? [] },
  }) as unknown as PHDocument;

const file = (id: string, parentFolder: string | null = "f1"): Node => ({
  id,
  name: id,
  kind: "file",
  parentFolder,
  documentType: "powerbd/lead",
});
const FOLDER: Node = {
  id: "f1",
  name: "Leads",
  kind: "folder",
  parentFolder: null,
};

function server(nodes: Node[], records: Record<string, number>) {
  const state = { drive: doc("drive", 1, { nodes }), records: { ...records } };
  const known = (ids: readonly string[]) =>
    ids.filter((id) => id in state.records);
  const source: DriveSource = {
    getDrive: vi.fn(() => Promise.resolve(state.drive)),
    getMany: vi.fn((ids: readonly string[]) =>
      Promise.resolve(known(ids).map((id) => doc(id, state.records[id]))),
    ),
    revisions: vi.fn((ids: readonly string[]) =>
      Promise.resolve(
        new Map(known(ids).map((id) => [id, { global: state.records[id] }])),
      ),
    ),
    execute: vi.fn((id: string) => Promise.resolve(doc(id, 9))),
  };
  return { state, source };
}

/** A document as the change feed names it. */
const at = (id: string, global: number) => ({ id, revision: { global } });
/** The live copy, without the wait that gathers announced changes. */
const copyOf = (source: DriveSource) => createLiveDrive("drive", source, 0);

describe("a drive's live copy", () => {
  it("reads the tree and every record, in the tree's order", async () => {
    const { source } = server([FOLDER, file("b"), file("a")], { a: 1, b: 1 });
    const live = createLiveDrive("drive", source);
    expect(live.getSnapshot().status).toBe("loading");
    await live.refresh();
    const s = live.getSnapshot();
    expect(s.status).toBe("ready");
    expect(s.nodes?.map((n) => n.id)).toEqual(["f1", "b", "a"]);
    expect(s.documents?.map((d) => d.header.id)).toEqual(["b", "a"]);
  });

  it("leaves out a record the server will not hand over", async () => {
    const { source } = server([file("a"), file("gone")], { a: 1 });
    const live = createLiveDrive("drive", source);
    await live.refresh();
    expect(live.getSnapshot().documents?.map((d) => d.header.id)).toEqual([
      "a",
    ]);
  });

  it("says why the first read failed", async () => {
    const { source } = server([], {});
    (source.getDrive as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error("Forbidden"),
    );
    const live = createLiveDrive("drive", source);
    await live.refresh();
    expect(live.getSnapshot()).toMatchObject({
      status: "failed",
      error: "Forbidden",
    });
  });

  it("keeps the changes a person saved while it read everything again", async () => {
    const { state, source } = server([file("a"), file("b")], { a: 1, b: 1 });
    const live = createLiveDrive("drive", source);
    await live.refresh();

    // Both changed elsewhere, and come back as they were before the write here.
    state.records = { a: 2, b: 2 };
    let answer: (documents: PHDocument[]) => void = () => undefined;
    const getMany = source.getMany as ReturnType<typeof vi.fn>;
    getMany.mockImplementationOnce(
      () => new Promise<PHDocument[]>((resolve) => (answer = resolve)),
    );
    const reading = live.refresh();
    await vi.waitFor(() => expect(getMany).toHaveBeenCalledTimes(2));

    // Meanwhile they change "a", add "c" and remove "b".
    await live.write("a", []);
    state.records.c = 1;
    (source.execute as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      doc("drive", 2, { nodes: [file("a"), file("c")] }),
    );
    await live.write("drive", []);

    answer([doc("a", 2), doc("b", 2)]);
    await reading;
    const { documents, nodes } = live.getSnapshot();
    expect(nodes?.map((n) => n.id)).toEqual(["a", "c"]);
    expect(
      documents?.map((d) => [d.header.id, d.header.revision.global]),
    ).toEqual([
      ["a", 9],
      ["c", 1],
    ]);
  });

  it("reads the records again even when the tree it got is behind its own", async () => {
    const { state, source } = server([file("a")], { a: 1 });
    const live = createLiveDrive("drive", source);
    await live.refresh();
    (source.execute as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      doc("drive", 5, { nodes: [file("a")] }),
    );
    await live.write("drive", []);
    state.records.a = 4;
    await live.refresh();
    expect(live.getSnapshot().byId.get("a")?.header.revision.global).toBe(4);
  });

  it("keeps what it showed when a later read fails", async () => {
    const { source } = server([file("a")], { a: 1 });
    const live = createLiveDrive("drive", source);
    await live.refresh();
    (source.getDrive as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      "offline",
    );
    await live.refresh();
    expect(live.getSnapshot()).toMatchObject({
      status: "ready",
      error: "offline",
    });
    expect(live.getSnapshot().documents).toHaveLength(1);
  });

  it("runs a refresh asked for during one after it, once", async () => {
    const { source } = server([file("a")], { a: 1 });
    const live = createLiveDrive("drive", source);
    const first = live.refresh();
    void live.refresh();
    void live.refresh();
    await first;
    await vi.waitFor(() => expect(source.getDrive).toHaveBeenCalledTimes(2));
  });

  it("reads a newer record the server announced, and nothing for older and foreign ones", async () => {
    const { state, source } = server([file("a")], { a: 2 });
    const live = copyOf(source);
    await live.refresh();
    const listener = vi.fn();
    live.subscribe(listener);
    state.records.a = 3;
    await live.change({ type: "updated", documents: [at("a", 3)] });
    expect(live.getSnapshot().byId.get("a")?.header.revision.global).toBe(3);
    await live.change({
      type: "updated",
      documents: [at("a", 1), at("elsewhere", 5)],
    });
    expect(source.getMany).toHaveBeenCalledTimes(2);
    expect(source.getDrive).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("reads a burst of announced changes in one go", async () => {
    const { state, source } = server([file("a"), file("b")], { a: 1, b: 1 });
    const live = copyOf(source);
    await live.refresh();
    state.records = { a: 4, b: 2 };
    await Promise.all([
      live.change({ type: "updated", documents: [at("a", 2)] }),
      live.change({ type: "updated", documents: [at("b", 2)] }),
      live.change({ type: "updated", documents: [at("a", 4)] }),
    ]);
    expect(source.getMany).toHaveBeenCalledTimes(2);
    expect(source.getMany).toHaveBeenLastCalledWith(["a", "b"]);
    expect(live.getSnapshot().byId.get("a")?.header.revision.global).toBe(4);
  });

  it("reads only the new record when the drive gains one, and drops a removed one", async () => {
    const { state, source } = server([file("a"), file("b")], {
      a: 1,
      b: 1,
      c: 1,
    });
    const live = copyOf(source);
    await live.refresh();
    (source.getMany as ReturnType<typeof vi.fn>).mockClear();
    state.drive = doc("drive", 2, { nodes: [file("a"), file("c")] });
    await live.change({ type: "updated", documents: [at("drive", 2)] });
    expect(source.getMany).toHaveBeenCalledWith(["c"]);
    expect(live.getSnapshot().documents?.map((d) => d.header.id)).toEqual([
      "a",
      "c",
    ]);
  });

  it("does not ask for a tree older than the one it holds", async () => {
    const { state, source } = server([file("a")], { a: 1 });
    state.drive = doc("drive", 5, { nodes: [file("a")] });
    const live = copyOf(source);
    await live.refresh();
    await live.change({ type: "updated", documents: [at("drive", 4)] });
    expect(source.getDrive).toHaveBeenCalledTimes(1);
  });

  it("drops a deleted record, named as a document or as a child", async () => {
    const { source } = server([file("a"), file("b"), file("c")], {
      a: 1,
      b: 1,
      c: 1,
    });
    const live = copyOf(source);
    await live.refresh();
    await live.change({
      type: "DELETED",
      documents: [at("b", 2), at("unrelated", 1)],
    });
    expect(live.getSnapshot().documents?.map((d) => d.header.id)).toEqual([
      "a",
      "c",
    ]);
    await live.change({ type: "deleted", documents: [], childId: "c" });
    expect(live.getSnapshot().documents?.map((d) => d.header.id)).toEqual([
      "a",
    ]);
  });

  it("re-reads the tree on a structural change that did not carry it, fetching only new records", async () => {
    const { state, source } = server([file("a"), file("b")], {
      a: 1,
      b: 1,
      c: 1,
    });
    const live = createLiveDrive("drive", source);
    await live.refresh();
    (source.getMany as ReturnType<typeof vi.fn>).mockClear();
    state.drive = doc("drive", 2, { nodes: [file("a"), file("b"), file("c")] });
    await live.change({
      type: "CHILD_ADDED",
      documents: [],
      parentId: "drive",
    });
    expect(source.getDrive).toHaveBeenCalledTimes(2);
    expect(source.getMany).toHaveBeenCalledWith(["c"]);
    expect(live.getSnapshot().documents?.map((d) => d.header.id)).toEqual([
      "a",
      "b",
      "c",
    ]);
    await live.change({
      type: "CHILD_ADDED",
      documents: [],
      parentId: "another-drive",
    });
    expect(source.getDrive).toHaveBeenCalledTimes(2);
  });

  it("notes a failure when reading an announced change fails, and forgets it when the server answers", async () => {
    const { state, source } = server([file("a")], { a: 1, n: 1 });
    const live = copyOf(source);
    await live.refresh();
    (source.getDrive as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error("offline"),
    );
    await live.change({
      type: "child_added",
      documents: [],
      parentId: "drive",
    });
    expect(live.getSnapshot().error).toBe("offline");
    await live.refresh();
    expect(live.getSnapshot().error).toBeUndefined();

    state.drive = doc("drive", 2, { nodes: [file("a"), file("n")] });
    (source.getMany as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error("timeout"),
    );
    await live.change({ type: "updated", documents: [at("drive", 2)] });
    expect(live.getSnapshot().error).toBe("timeout");
  });

  it("takes a write's result in at once and reports what was rejected", async () => {
    const { source } = server([file("a")], { a: 1 });
    const live = createLiveDrive("drive", source);
    await live.refresh();
    const action = {
      id: "act-1",
      type: "SET_NAME",
      input: {},
      scope: "global",
    } as unknown as Action;
    (source.execute as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      doc("a", 2, {
        ops: [
          {
            index: 1,
            error: "Name required",
            action: { id: "act-1", type: "SET_NAME" },
          },
        ],
      }),
    );
    const { rejected } = await live.write("a", [action]);
    expect(rejected[0]).toMatchObject({
      message: "Name required",
      documentId: "a",
      actionId: "act-1",
      scope: "global",
      kind: "reducer-error",
    });
    expect(live.getSnapshot().byId.get("a")?.header.revision).toEqual({
      global: 2,
    });
  });

  it("takes a write to the drive in as the new tree", async () => {
    const { source } = server([file("a")], { a: 1 });
    const live = createLiveDrive("drive", source);
    await live.refresh();
    (source.execute as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      doc("drive", 2, { nodes: [FOLDER, file("a")] }),
    );
    await live.write("drive", []);
    expect(live.getSnapshot().nodes?.map((n) => n.id)).toEqual(["f1", "a"]);
  });

  it("a write to the drive went through, even when a record it lists can't be read now", async () => {
    const { state, source } = server([file("a")], { a: 1, b: 1 });
    const live = createLiveDrive("drive", source);
    await live.refresh();
    state.drive = doc("drive", 2, { nodes: [file("a"), file("b")] });
    (source.execute as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      state.drive,
    );
    (source.getMany as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error("offline"),
    );
    await live.write("drive", []);
    expect(live.getSnapshot().error).toBe("offline");
    await live.refresh();
    expect(live.getSnapshot().error).toBeUndefined();
    expect(live.getSnapshot().byId.has("b")).toBe(true);
  });

  it("gives two records the same name at the same time with two writes", async () => {
    const { source } = server([file("a"), file("b")], { a: 1, b: 1 });
    const live = createLiveDrive("drive", source);
    await live.refresh();
    const named = (id: string) =>
      ({
        type: "UPDATE_NODE",
        scope: "global",
        input: { id, name: "Acme" },
      }) as unknown as Action;
    await Promise.all([
      live.write("drive", [named("a")]),
      live.write("drive", [named("b")]),
    ]);
    expect(source.execute).toHaveBeenCalledTimes(2);
  });

  it("re-reads only the tree and the records it newly lists", async () => {
    const { state, source } = server([file("a")], { a: 1, b: 1 });
    const live = createLiveDrive("drive", source);
    await live.refresh();
    (source.getMany as ReturnType<typeof vi.fn>).mockClear();
    state.drive = doc("drive", 2, { nodes: [file("a"), file("b")] });
    await live.syncTree();
    expect(source.getMany).toHaveBeenCalledWith(["b"]);
    expect(live.getSnapshot().documents?.map((d) => d.header.id)).toEqual([
      "a",
      "b",
    ]);
  });

  it("ignores changes that come before the first read", async () => {
    const { source } = server([file("a")], { a: 1 });
    const live = copyOf(source);
    await live.change({ type: "updated", documents: [at("a", 2)] });
    await live.change({ type: "deleted", documents: [at("a", 2)] });
    expect(source.getMany).not.toHaveBeenCalled();
    expect(live.getSnapshot().status).toBe("loading");
  });

  it("reads a drive whose state has no tree as empty", async () => {
    const { state, source } = server([], {});
    state.drive = {
      header: { id: "drive", revision: { global: 1 } },
      state: { global: {} },
    } as unknown as PHDocument;
    const live = createLiveDrive("drive", source);
    await live.refresh();
    expect(live.getSnapshot()).toMatchObject({
      status: "ready",
      nodes: [],
      documents: [],
    });
  });

  it("reads a record the server names without saying how far it is", async () => {
    const { state, source } = server([file("a")], { a: 1 });
    const live = copyOf(source);
    await live.refresh();
    state.records.a = 4;
    await live.change({
      type: "updated",
      documents: [{ id: "a", revision: {} }],
    });
    expect(live.getSnapshot().byId.get("a")?.header.revision.global).toBe(4);
  });

  it("asks a drive of 1,000 records for them once, and afterwards only for what is newer", async () => {
    const records = new Map(
      Array.from({ length: 1000 }, (_, i) => ["r" + i, 1] as const),
    );
    const { state, source } = server(
      [...records.keys()].map((id) => file(id)),
      Object.fromEntries(records),
    );
    const live = copyOf(source);
    await live.refresh();
    expect(source.getMany).toHaveBeenCalledTimes(1);
    expect(source.revisions).not.toHaveBeenCalled();
    const drawn = live.getSnapshot();

    // Back on the tab, nothing changed: nobody draws again.
    await live.refresh();
    expect(source.getMany).toHaveBeenCalledTimes(1);
    expect(live.getSnapshot()).toBe(drawn);

    state.records.r7 = 2;
    await live.refresh();
    expect(source.getMany).toHaveBeenCalledTimes(2);
    expect(source.getMany).toHaveBeenLastCalledWith(["r7"]);
  });

  it("stops telling a listener that unsubscribed", async () => {
    const { source } = server([file("a")], { a: 1 });
    const live = createLiveDrive("drive", source);
    const listener = vi.fn();
    const stop = live.subscribe(listener);
    stop();
    await live.refresh();
    expect(listener).not.toHaveBeenCalled();
  });
});

describe("rejectedActions", () => {
  it("names only the asked actions that carry an error", () => {
    const d = doc("a", 3, {
      ops: [
        { index: 0, action: { id: "mine-ok", type: "A" } },
        { index: 1, error: "nope", action: { id: "mine-bad", type: "B" } },
        { index: 2, error: "other", action: { id: "not-mine", type: "C" } },
      ],
    });
    const asked = [
      { id: "mine-ok" },
      { id: "mine-bad" },
    ] as unknown as Action[];
    expect(rejectedActions(d, asked).map((e) => e.actionId)).toEqual([
      "mine-bad",
    ]);
  });

  it("skips a scope whose operations are missing", () => {
    const d = {
      header: { id: "a" },
      operations: {
        global: null,
        local: [{ index: 0, error: "x", action: { id: "q", type: "Q" } }],
      },
    } as unknown as PHDocument;
    expect(
      rejectedActions(d, [{ id: "q" }] as unknown as Action[]).map(
        (e) => e.scope,
      ),
    ).toEqual(["local"]);
  });

  it("reads a document without operations as nothing rejected", () => {
    const d = { header: { id: "a" } } as unknown as PHDocument;
    expect(rejectedActions(d, [])).toEqual([]);
  });
});

describe("a change made here", () => {
  const named = (name: string, id: string, more: object = {}) =>
    ({
      id,
      type: "SET_NAME",
      scope: "global",
      input: { name, ...more },
    }) as unknown as Action;
  type Answer = { ok: (d: PHDocument) => void; no: (e: Error) => void };
  /** A live copy whose server answers a write when told to. */
  async function writing() {
    const { state, source } = server([file("a"), file("b")], { a: 1, b: 1 });
    const answers: Answer[] = [];
    source.execute = vi.fn(
      () => new Promise<PHDocument>((ok, no) => answers.push({ ok, no })),
    );
    source.preview = vi.fn((document, actions) => {
      const name = (actions.at(0)?.input as { name: string }).name;
      return { ...document, state: { global: { name } } } as never;
    });
    const live = copyOf(source);
    await live.refresh();
    const nameIn = (d: PHDocument | undefined) =>
      (d?.state as unknown as { global: { name: string } }).global.name;
    const name = () => nameIn(live.getSnapshot().byId.get("a"));
    return { state, source, answers, live, name };
  }

  it("shows at once, and the answer of the server takes its place", async () => {
    const { live, name, answers } = await writing();
    const saved = live.getSnapshot().saved.get("a");
    const done = live.write("a", [named("mine", "1")]);
    expect(name()).toBe("mine");
    expect(live.getSnapshot().saved.get("a")).toBe(saved);
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    answers.at(0)?.ok(doc("a", 2));
    await done;
    expect(name()).toBe("a");
    expect(live.getSnapshot().saved.get("a")?.header.revision.global).toBe(2);
  });

  it("goes away again when the server refuses, and the other changes stay", async () => {
    const { live, name, answers } = await writing();
    const first = live.write("a", [named("one", "1")]);
    const second = live.write("a", [named("two", "2")]);
    expect(name()).toBe("two");
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    answers.at(1)?.no(new Error("Forbidden"));
    await expect(second).rejects.toThrow("Forbidden");
    expect(name()).toBe("one");
    answers.at(0)?.no(new Error("Failed to fetch"));
    await expect(first).rejects.toThrow("Failed to fetch");
    expect(name()).toBe("a");
  });

  it("is sent once for a double click, though ids and times differ", async () => {
    const { live, source, answers } = await writing();
    const click = (id: string) =>
      live.write("a", [
        named("x", id, { id: "new " + id, addedAt: new Date().toISOString() }),
      ]);
    const both = [click("1"), click("2")];
    void live.write("a", [named("y", "3")]);
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    expect(source.execute).toHaveBeenCalledTimes(2);
    answers.at(0)?.ok(doc("a", 2));
    const [one, two] = await Promise.all(both);
    expect(one).toBe(two);

    // Once it is answered, saying the same again is a new change.
    void click("4");
    await vi.waitFor(() => expect(answers).toHaveLength(3));
  });

  it("is waited for when only the server can say what it does", async () => {
    const { live, name, source, answers } = await writing();
    source.preview = undefined;
    const done = live.write("a", [named("mine", "1")]);
    void live.write("not here", [named("z", "2")]);
    expect(name()).toBe("a");
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    answers.at(0)?.ok(doc("a", 2));
    await done;
  });

  it("takes a deleted record off the list at once, and puts it back when refused", async () => {
    const { state, live } = await writing();
    const shown = () => live.getSnapshot().documents?.map((d) => d.header.id);
    let refuse: (e: Error) => void = () => undefined;
    const refused = live.remove(
      "b",
      () => new Promise((_, no) => (refuse = no)),
    );
    expect(shown()).toEqual(["a"]);
    const again = vi.fn(() => Promise.resolve());
    await live.remove("b", again);
    expect(again).not.toHaveBeenCalled();
    refuse(new Error("Forbidden"));
    await expect(refused).rejects.toThrow("Forbidden");
    expect(shown()).toEqual(["a", "b"]);

    state.drive = doc("drive", 2, { nodes: [file("a")] });
    await live.remove("b", () => Promise.resolve());
    expect(live.getSnapshot().nodes?.map((n) => n.id)).toEqual(["a"]);
  });
});
