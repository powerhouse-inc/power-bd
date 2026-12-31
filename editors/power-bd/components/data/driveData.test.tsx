import type { Action, PHDocument } from "document-model";
import { actions } from "document-models/lead";
import { PassThrough } from "node:stream";
import type { ReactNode } from "react";
import { renderToPipeableStream } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { documentModels } from "../../../../document-models/document-models.js";

/** The server, and every request that reached it. */
const { asked, server, connectNodes } = vi.hoisted(() => ({
  asked: [] as string[],
  server: {} as {
    records: Map<string, unknown>;
    execute: (id: string, actions: unknown[]) => Promise<unknown>;
    create: (id: string) => void;
    /** How many of the next reads of records find no connection. */
    unreadable: number;
  },
  connectNodes: vi.fn(),
}));
vi.mock("@powerhousedao/reactor-browser", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  GraphQLReactorClient: class {
    get(id: string) {
      asked.push("get");
      return Promise.resolve(server.records.get(id));
    }
    getMany(ids: string[]) {
      // The client sends one request for each 50.
      for (let i = 0; i < ids.length; i += 50) asked.push("getMany");
      if (server.unreadable-- > 0)
        return Promise.reject(new TypeError("Failed to fetch"));
      return Promise.resolve(ids.map((id) => server.records.get(id)));
    }
    newDocument(documentType: string) {
      return Promise.resolve({ header: { id: "new", documentType } });
    }
    create(document: { header: { id: string } }) {
      asked.push("create");
      server.create(document.header.id);
      return Promise.resolve(document);
    }
    execute(id: string, _branch: string, list: unknown[]) {
      asked.push("execute");
      return server.execute(id, list);
    }
  },
  useDriveNodes: connectNodes,
  useDriveById: (id: string) => [server.records.get(id)],
  useSelectedDriveId: () => "office",
  useSetSelectedNode: () => () => undefined,
  useSwitchboards: () => ({
    locate: () => Promise.resolve({ base: "https://sb.example.org" }),
  }),
  useUser: () => undefined,
  useDocumentCache: () => undefined,
  useDocuments: () => undefined,
  useDocumentSafe: () => ({ data: undefined }),
}));

const lead = documentModels.find(
  (m) => m.documentModel.global.id === "powerbd/lead",
);
const leadNamed = (id: string, name: string) => {
  const made = lead?.utils.createDocument() as unknown as PHDocument;
  const named = lead?.reducer(
    made as never,
    actions.setLeadDetails({ name }) as never,
  );
  const { header, ...rest } = named as unknown as PHDocument;
  return { ...rest, header: { ...header, id } } as PHDocument;
};
const nameOf = (d: PHDocument | undefined) =>
  (d?.state as unknown as { global: { name: string } } | undefined)?.global
    .name;

/** The page anew for each test: the live copies belong to the page. */
let data: typeof import("./driveData.js");
async function html(children: ReactNode): Promise<string> {
  const { DriveDataProvider } = data;
  const out = new PassThrough();
  const chunks: string[] = [];
  out.on("data", (chunk) => chunks.push(String(chunk)));
  await new Promise<void>((done, fail) => {
    out.on("end", done);
    const page = renderToPipeableStream(
      <DriveDataProvider driveId="office">{children}</DriveDataProvider>,
      { onAllReady: () => page.pipe(out), onError: fail },
    );
  });
  return chunks.join("");
}
function List() {
  const documents = data.useDriveDocuments();
  const nodes = data.useDriveNodes();
  return <p>{(documents?.length ?? 0) + "/" + (nodes?.length ?? 0)}</p>;
}
let write: ReturnType<typeof data.useDriveWrite>;
function Name({ id }: { id: string }) {
  write = data.useDriveWrite();
  return <b>{nameOf(data.useRecordSafe(id))}</b>;
}

const drive = (ids: string[]) => ({
  header: {
    id: "office",
    documentType: "powerhouse/document-drive",
    revision: { global: ids.length },
  },
  state: {
    global: {
      nodes: ids.map((id) => ({
        id,
        name: id,
        kind: "file",
        documentType: "powerbd/lead",
        parentFolder: null,
      })),
    },
  },
});
beforeEach(async () => {
  vi.resetModules();
  data = await import("./driveData.js");
  asked.length = 0;
  server.unreadable = 0;
  connectNodes.mockReset();
  server.records = new Map<string, unknown>([
    ["office", drive(["a"])],
    ["a", leadNamed("a", "Acme")],
  ]);
});
afterEach(() => vi.unstubAllGlobals());

it("opens a drive of 1,000 leads with one read of each, however many parts of the page ask", async () => {
  const ids = Array.from({ length: 1000 }, (_, i) => "lead " + i);
  const one = leadNamed("x", "Acme");
  server.records = new Map<string, unknown>([
    ["office", drive(ids)],
    ...ids.map(
      (id) => [id, { ...one, header: { ...one.header, id } }] as const,
    ),
  ]);
  const page = await html([
    <List key="1" />,
    <List key="2" />,
    <Name key="3" id="lead 7" />,
  ]);
  expect(page.match(/1000\/1000/g)).toHaveLength(2);
  const count = (what: string) => asked.filter((a) => a === what).length;
  expect([count("get"), count("getMany"), asked.length]).toEqual([1, 20, 21]);

  // Another screen of the same drive asks for nothing.
  await html(<List />);
  expect(asked).toHaveLength(21);
  // And the list of files is not asked of Connect as well.
  expect(connectNodes.mock.calls.every(([id]) => id === undefined)).toBe(true);
});

/** Sends a new name, as if from this event, and holds the answer back. */
async function rename(event: object | undefined) {
  await html(<Name id="a" />);
  vi.stubGlobal("window", { event });
  let refuse: (e: Error) => void = () => undefined;
  server.execute = () => new Promise((_, no) => (refuse = no));
  const errors: Error[] = [];
  const action: Action = actions.setLeadDetails({ name: "Acme GmbH" });
  const send = () => write.dispatchTo(action, "a", (e) => errors.push(...e));
  const done = send();
  return { send, done, errors, refuse: (e: Error) => refuse(e) };
}

it("shows a change at once, and without a connection says so and puts back what was", async () => {
  const { done, errors, refuse } = await rename({ type: "click", detail: 1 });
  expect(await html(<Name id="a" />)).toContain("Acme GmbH");
  refuse(new TypeError("Failed to fetch"));
  await done;
  expect(await html(<Name id="a" />)).toContain("<b>Acme</b>");
  expect(errors.map((e) => e.message)).toEqual([
    "We couldn't save this change. Check your connection and try again.",
  ]);
});

it("leaves the page alone for text typed into a field, so a refusal cannot take it away", async () => {
  const { done, errors, refuse } = await rename({ type: "focusout" });
  expect(await html(<Name id="a" />)).toContain("<b>Acme</b>");
  refuse(new Error("This name is taken."));
  await done;
  expect(errors.map((e) => e.message)).toEqual(["This name is taken."]);
});

it("sends the change of a double click once", async () => {
  const { send, done, refuse } = await rename({ type: "click", detail: 1 });
  vi.stubGlobal("window", { event: { type: "click", detail: 2 } });
  await send();
  expect(asked.filter((a) => a === "execute")).toHaveLength(1);
  refuse(new Error("no"));
  await done;
});

type Entry = { id: string; name: string; kind: string; parentFolder: unknown };
/** The drive on a server that applies what is sent to it. */
function officeWith(folders: string[]) {
  let revision = 1;
  let nodes: Entry[] = [
    ...drive(["a"]).state.global.nodes,
    ...folders.map((name) => ({
      id: name + " folder",
      name,
      kind: "folder",
      parentFolder: null,
    })),
  ];
  const keep = (next: Entry[]) => {
    nodes = next;
    const { header } = drive([]);
    const office = {
      header: { ...header, revision: { global: ++revision } },
      state: { global: { nodes } },
    };
    server.records.set("office", office);
    return office;
  };
  keep(nodes);
  server.create = (id) => {
    server.records.set(id, leadNamed(id, "New lead"));
    const entry = { ...drive([id]).state.global.nodes[0], name: "New lead" };
    keep([...nodes, entry]);
  };
  server.execute = (id, list) => {
    const [{ type, input }] = list as {
      type: string;
      input: Record<string, string>;
    }[];
    if (id !== "office") return Promise.resolve(server.records.get(id));
    return Promise.resolve(
      keep(
        nodes.map((n) => {
          if (type === "MOVE_NODE" && n.id === input.srcFolder)
            return { ...n, parentFolder: input.targetParentFolder };
          if (type === "UPDATE_NODE" && n.id === input.id)
            return { ...n, name: input.name };
          return n;
        }),
      ),
    );
  };
}
let create: (
  name: string,
  options: { open?: boolean },
) => Promise<string | undefined>;
let live: import("../../kit/live-drive/live-drive.js").LiveDrive;
/** The app as a person has it open, with everything asked so far forgotten. */
async function openOffice(folders: string[]) {
  officeWith(folders);
  const { useCreateRecord } = await import("../shared/useCreateRecord.js");
  function Page() {
    data.useDriveDocuments(); // Waits until the drive is read.
    write = data.useDriveWrite();
    const backend = data.useDriveBackend();
    if (backend?.kind === "server") live = backend.live;
    ({ create } = useCreateRecord("office", "Leads", "powerbd/lead", "failed"));
    return <List />;
  }
  await html(<Page />);
  asked.length = 0;
}
const entry = (id: string) =>
  live.getSnapshot().nodes?.find((n) => n.id === id);

it("a new record is in its folder at once, without reading the drive again", async () => {
  await openOffice(["Leads"]);
  expect(await create("New lead", { open: false })).toBe("new");
  expect(asked).toEqual(["create", "execute", "getMany"]);
  expect(entry("new")?.parentFolder).toBe("Leads folder");
  expect(live.getSnapshot().byId.has("new")).toBe(true);
});

it("a new record without a folder to go into is listed all the same", async () => {
  await openOffice([]);
  expect(await create("New lead", { open: false })).toBe("new");
  expect(asked).toEqual(["create", "get", "getMany"]);
  expect(live.getSnapshot().byId.has("new")).toBe(true);
});

it("a new record is made once, though it can't be read right after", async () => {
  await openOffice(["Leads"]);
  server.unreadable = 1;
  expect(await create("New lead", { open: false })).toBe("new");
  expect(asked.filter((a) => a === "create")).toHaveLength(1);
  expect(live.getSnapshot().byId.has("new")).toBe(true);
});

it("a new name shows in the list without reading the drive again", async () => {
  await openOffice([]);
  await write.rename("a", "Acme GmbH");
  expect(asked).toEqual(["execute", "execute"]);
  expect(entry("a")?.name).toBe("Acme GmbH");
});

it("a name changed and changed back before the server has answered ends as the last one", async () => {
  await openOffice([]);
  await Promise.all(["X", "Y", "X"].map((name) => write.rename("a", name)));
  // Each time the record and its entry in the drive.
  expect(asked).toEqual(Array(6).fill("execute"));
  expect(entry("a")?.name).toBe("X");
});

it("reads the drive once, not twice, when the feed tells of the new record before the server has answered", async () => {
  await openOffice(["Leads"]);
  const { execute } = server;
  let told: Promise<void> | undefined;
  server.execute = (id, list) => {
    told = live.change({
      type: "CHILD_ADDED",
      documents: [],
      parentId: "office",
      childId: "new",
    });
    return execute(id, list);
  };
  await create("New lead", { open: false });
  await told;
  expect(asked).toEqual(["create", "execute", "getMany", "get"]);
});

it("a new name the drive refuses is told to whoever asked for it", async () => {
  await openOffice([]);
  server.execute = (id) =>
    id === "office"
      ? Promise.reject(new Error("Forbidden"))
      : Promise.resolve(server.records.get(id));
  await expect(write.rename("a", "Acme GmbH")).rejects.toThrow("Forbidden");
  expect(entry("a")?.name).toBe("a");
});
