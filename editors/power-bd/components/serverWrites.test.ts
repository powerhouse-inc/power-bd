import type { PHDocument } from "document-model";
import { actions } from "document-models/lead";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { documentModels } from "../../../document-models/document-models.js";
import { createLiveDrive } from "../kit/live-drive/live-drive.js";

/** What the server refuses, and every request that reached it. */
const { asked, refused, net } = vi.hoisted(() => ({
  asked: [] as string[],
  refused: new Set<string>(),
  net: { down: false },
}));
const documentOf = (id: string) => ({
  header: { id, revision: { global: 1 } },
});
vi.mock("@powerhousedao/reactor-browser", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ambientRenownTokenProvider: () => Promise.resolve("a-token"),
  GraphQLReactorClient: class {
    get(id: string) {
      asked.push("one");
      return this.give([id]).then((all) => all.at(0));
    }
    getMany(ids: string[]) {
      asked.push("many");
      return this.give(ids);
    }
    give(ids: string[]) {
      if (net.down) return Promise.reject(new TypeError("Failed to fetch"));
      return ids.some((id) => refused.has(id))
        ? Promise.reject(new Error("Forbidden"))
        : Promise.resolve(ids.map(documentOf));
    }
  },
}));
const { preview, serverDriveSource, startLiveFeed } =
  await import("./serverWrites.js");

type Asked = { variables: Record<string, string> };
/** Answers how far documents are, as the server does. */
const howFar = (_url: string, init: { body: string }) => {
  if (net.down) return Promise.reject(new TypeError("Failed to fetch"));
  asked.push("how far");
  const { variables } = JSON.parse(init.body) as Asked;
  const list = [{ scope: "global", revision: 1 }];
  const data = Object.fromEntries(
    Object.values(variables).map((id, i) => [
      "d" + i,
      refused.has(id) ? null : { document: { revisionsList: list } },
    ]),
  );
  return Promise.resolve(new Response(JSON.stringify({ data })));
};
beforeEach(() => {
  asked.length = 0;
  refused.clear();
  net.down = false;
  vi.stubGlobal("fetch", vi.fn(howFar));
});
afterEach(() => vi.unstubAllGlobals());

const source = () => serverDriveSource("https://sb.example.org", "office");
const many = (n: number) => Array.from({ length: n }, (_, i) => "r" + i);

it("asks how far 1,000 records are in four small requests", async () => {
  expect(await source().revisions(many(1000))).toHaveProperty("size", 1000);
  expect(asked).toEqual(["how far", "how far", "how far", "how far"]);
});

it("leaves out a refused record with two more requests, not one for each of its batch", async () => {
  refused.add("r3");
  const documents = await source().getMany(many(50));
  expect(documents).toHaveLength(49);
  expect(asked).toEqual(["many", "how far", "many"]);
});

it("a lost connection is an error, never an empty space", async () => {
  net.down = true;
  await expect(source().getMany(many(50))).rejects.toThrow("Failed to fetch");
  expect(asked).toEqual(["many"]);
  await expect(source().revisions(many(2))).rejects.toThrow(
    "could not be reached",
  );
});

it("works a change out with the model of the record, and leaves the rest to the server", () => {
  const model = documentModels.find(
    (m) => m.documentModel.global.id === "powerbd/lead",
  );
  const made = model?.utils.createDocument() as unknown as PHDocument;
  // As the server sends one: how far it is, without the operations.
  const lead = {
    ...made,
    header: { ...made.header, revision: { document: 2, global: 5 } },
    operations: { document: [], global: [], local: [] },
  } as unknown as PHDocument;
  const named = preview(lead, [actions.setLeadDetails({ name: "Acme" })]);
  expect(named?.state).toMatchObject({ global: { name: "Acme" } });
  expect(lead.state).toMatchObject({ global: { name: null } });

  // As it is after a write: with the operations of that write alone.
  const written = {
    ...lead,
    header: { ...lead.header, revision: { document: 2, global: 6 } },
    operations: { ...lead.operations, global: named?.operations.global },
  } as unknown as PHDocument;
  const twice = [
    actions.setLeadDetails({ name: "Acme GmbH" }),
    actions.setLeadSource({ sourceDetail: "A fair" }),
  ];
  expect(preview(written, twice)?.state).toMatchObject({
    global: { name: "Acme GmbH", sourceDetail: "A fair" },
  });

  // One the model refuses, and a document of another app.
  expect(preview(lead, [actions.unparkLead({})])).toBeUndefined();
  const other = { header: { documentType: "x/y" } } as PHDocument;
  expect(preview(other, [])).toBeUndefined();
});

it("one small live connection tells the live copy what changed, by id", async () => {
  type Socket = {
    onopen: () => void;
    onmessage: (m: { data: string }) => void;
  };
  const sockets: Socket[] = [];
  const sent: string[] = [];
  const close = vi.fn();
  vi.stubGlobal(
    "WebSocket",
    class {
      close = close;
      constructor() {
        sockets.push(this as unknown as Socket);
      }
      send(text: string) {
        sent.push(text);
      }
    },
  );
  const live = createLiveDrive("office", source(), 0);
  const change = vi.spyOn(live, "change");
  const onUp = vi.fn();
  const stop = startLiveFeed("https://sb.example.org", live, onUp);
  await vi.waitFor(() => expect(sockets).toHaveLength(1));
  const say = (message: object) =>
    sockets.at(0)?.onmessage({ data: JSON.stringify(message) });
  say({ type: "connection_ack" });
  expect(onUp).toHaveBeenCalledTimes(1);
  expect(sent.at(-1)).not.toContain("state");
  const documents = [
    { id: "r1", revisionsList: [{ scope: "global", revision: 7 }] },
  ];
  const context = { parentId: "office", childId: null };
  const documentChanges = { type: "UPDATED", documents, context };
  say({ type: "next", payload: { data: { documentChanges } } });
  expect(change).toHaveBeenCalledWith({
    type: "updated",
    documents: [{ id: "r1", revision: { global: 7 } }],
    parentId: "office",
    childId: undefined,
  });
  stop();
  expect(close).toHaveBeenCalled();
});
