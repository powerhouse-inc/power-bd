/** What Power BD offers an AI of another app: its history tools through the caller's own `ask`, and what it withholds. */
import { describe, expect, it } from "vitest";
import { assistant, offerAssistant } from "./assistant.js";
import type { AssistantContext } from "./assistant-records.js";

const MIRA = "0x1111111111111111111111111111111111111111";
const TOM = "0x2222222222222222222222222222222222222222";

const item = (
  id: string,
  documentType: string,
  global: object,
  revision = 2,
) => ({
  id,
  documentType,
  name: id,
  createdAtUtcIso: "2026-12-01T08:00:00.000Z",
  lastModifiedAtUtcIso: "2026-12-20T08:00:00.000Z",
  revisionsList: [{ scope: "global", revision }],
  state: { global },
});
const ITEMS = [
  item("lead-1", "powerbd/lead", { name: "Marnoble: pilot" }),
  item("lead-gone", "powerbd/lead", { name: "Removed" }),
  item("contact-1", "powerbd/contact", { name: "Marnoble" }),
  item("settings", "powerbd/settings", {
    teamMembers: [{ address: MIRA, name: "Mira Holt" }],
    shares: ["a secret"],
  }),
];
/** A record of another space that a member of this one put in its list. */
const BORROWED = item("lead-elsewhere", "powerbd/lead", { name: "Not ours" });
const operation = (
  index: number,
  type: string,
  input: object,
  address?: string,
) => ({
  index,
  timestampUtcMs: "2026-12-20T08:00:00.000Z",
  action: {
    type,
    input,
    context: address
      ? { signer: { user: { address }, app: { name: "Connect" } } }
      : {},
  },
});
const OPERATIONS = [
  operation(0, "ADD_CONFIDENTIAL_ITEM", { text: "quicksilver" }, MIRA),
  operation(1, "SET_NEXT_STEP", { text: "Send the offer" }, TOM),
];

function question(
  types: string[] | null = ["powerbd/lead"],
  broken = false,
  operations: readonly object[] = OPERATIONS,
) {
  const read: string[] = [];
  const ctx: AssistantContext = {
    driveId: "bd-1",
    types,
    now: Date.parse("2026-12-26T10:00:00.000Z"),
    names: () => Promise.resolve(new Map([[TOM, "Tom Reed"]])),
    ask: (subgraph, query, variables = {}) => {
      expect(subgraph).toBeNull();
      if (broken) return Promise.reject(new Error("down"));
      if (query.includes("query Records")) {
        read.push(typeof variables.type === "string" ? variables.type : "all");
        const items =
          typeof variables.type === "string"
            ? ITEMS.filter((i) => i.documentType === variables.type)
            : ITEMS;
        return Promise.resolve({ findDocuments: { items } });
      }
      if (query.includes("query Record(")) {
        read.push(`record:${String(variables.id)}`);
        return Promise.resolve({
          document: {
            document:
              [...ITEMS, BORROWED].find((i) => i.id === variables.id) ?? null,
          },
          documentIncomingRelationshipEdges: {
            items: [
              { sourceId: variables.id === BORROWED.id ? "bd-2" : "bd-1" },
            ],
          },
        });
      }
      if (query.includes("query Space")) {
        const listed = ITEMS.filter(({ id }) => id !== "lead-gone");
        const nodes = [...listed, BORROWED].map(({ id, documentType }) => ({
          ...{ id, documentType, kind: "file" },
        }));
        return Promise.resolve({
          document: { document: { state: { global: { nodes } } } },
        });
      }
      read.push(`history of ${String(variables.id)}`);
      return Promise.resolve({
        document: { document: { operations: { items: operations } } },
      });
    },
  };
  const run = (name: string, args: Record<string, unknown> = {}) => {
    const tool = assistant.tools.find((t) => t.name === name);
    if (!tool) throw new Error(`no tool ${name}`);
    return tool.run(args, ctx);
  };
  return { read, run };
}

describe("what Power BD offers", () => {
  it("is left in the shared registry and only reads", () => {
    const shared = globalThis as {
      [key: symbol]: Map<string, unknown> | undefined;
    };
    offerAssistant();
    offerAssistant();
    expect([
      ...(shared[Symbol.for("powerhouse.assistants")]?.keys() ?? []),
    ]).toEqual(["@powerhousedao/power-bd"]);
    shared[Symbol.for("powerhouse.assistants")] = undefined;
    expect(assistant.tools.map(({ name, reads }) => [name, reads])).toEqual([
      ["getRecentChanges", true],
      ["getRecordHistory", true],
    ]);
    expect(assistant.tools[1].parameters).toMatchObject({
      type: "object",
      required: ["documentId"],
    });
  });

  it("speaks of nothing that only the app's own chat has", () => {
    expect(assistant.instructions).not.toMatch(
      /getDocument|vault|auto-approve|\[\[/i,
    );
    expect(assistant.instructions).toContain("Next step overdue");
  });

  it("says what changed among the records that the bot was let into, in one findDocuments query", async () => {
    const { read, run } = question();
    const { text, documents } = await run("getRecentChanges", {
      since: "2026-12-10",
    });
    expect(JSON.parse(text)).toMatchObject({
      matching: 1,
      records: [{ title: "Marnoble: pilot", addedSince: false }],
    });
    expect(documents).toEqual([{ id: "lead-1", title: "Marnoble: pilot" }]);
    expect(read).toEqual(["all"]);

    // Even when multiple types are open, findDocuments is called once, not once per type.
    const multi = question(null);
    const out = await multi.run("getRecentChanges");
    expect(JSON.parse(out.text)).toMatchObject({ matching: 2 });
    expect(multi.read).toEqual(["all"]);
  });

  it("says who changed a record by name, without confidential text or scanning all records", async () => {
    const { read, run } = question();
    const { text, documents } = await run("getRecordHistory", {
      documentId: "lead-1",
    });
    expect(text).toContain('"by":"Tom Reed"');
    expect(text).toContain('"by":"Mira Holt"');
    expect(text).toContain("Send the offer");
    expect(text).not.toMatch(/quicksilver|a secret/);
    expect(documents).toEqual([{ id: "lead-1", title: "Marnoble: pilot" }]);
    expect(read).toEqual([
      "record:lead-1",
      "history of lead-1",
      "record:settings",
    ]);
  });

  it("lists the other records that a history names, if the bot may read them", async () => {
    const linked = [
      operation(0, "SET_LEAD_DETAILS", { organisationId: "contact-1" }),
      operation(1, "ADD_REFERENCE", { documentId: BORROWED.id }),
      operation(2, "ADD_REFERENCE", { documentId: "lead-gone" }),
    ];
    const lead = { id: "lead-1", title: "Marnoble: pilot" };
    const all = await question(null, false, linked).run("getRecordHistory", {
      documentId: "lead-1",
    });
    expect(all.text).toContain("contact-1");
    expect(all.documents).toEqual([
      lead,
      { id: "contact-1", title: "Marnoble" },
    ]);

    const { read, run } = question(["powerbd/lead"], false, linked);
    const { documents } = await run("getRecordHistory", {
      documentId: "lead-1",
    });
    expect(documents).toEqual([lead]);
    expect(read).not.toContain("record:contact-1");
  });

  it.each(["contact-1", "settings", "lead-gone", "bd-1", "elsewhere"])(
    "reads no history or records of %s",
    async (documentId) => {
      const { read, run } = question();
      await expect(run("getRecordHistory", { documentId })).resolves.toEqual({
        text: "That isn't the id of a record you can read here.",
        documents: [],
      });
      expect(read).toEqual([]);
    },
  );

  it("reads no history of another space's record that this space lists", async () => {
    const { read, run } = question();
    await expect(
      run("getRecordHistory", { documentId: BORROWED.id }),
    ).resolves.toEqual({
      text: "That isn't the id of a record you can read here.",
      documents: [],
    });
    expect(read).toEqual([`record:${BORROWED.id}`]);
  });

  it("treats a per-document permission denial on getRecordHistory as unreadable", async () => {
    const ctx: AssistantContext = {
      driveId: "bd-1",
      types: ["powerbd/lead"],
      now: Date.parse("2026-12-26T10:00:00.000Z"),
      names: () => Promise.resolve(new Map()),
      ask: (_subgraph, query) => {
        if (query.includes("query Space"))
          return Promise.resolve({
            document: {
              document: {
                state: {
                  global: {
                    nodes: [
                      {
                        id: "lead-1",
                        documentType: "powerbd/lead",
                        kind: "file",
                      },
                    ],
                  },
                },
              },
            },
          });
        return Promise.reject(new Error("Forbidden"));
      },
    };
    const tool = assistant.tools.find((t) => t.name === "getRecordHistory")!;
    await expect(tool.run({ documentId: "lead-1" }, ctx)).resolves.toEqual({
      text: "That isn't the id of a record you can read here.",
      documents: [],
    });
  });

  it("never lets the settings in, even where all is open", async () => {
    const { text } = await question(null).run("getRecentChanges");
    expect(text).toContain("Marnoble");
    expect(text).not.toContain("settings");
  });

  it("fails when the space can't be read", async () => {
    await expect(question(null, true).run("getRecentChanges")).rejects.toThrow(
      "down",
    );
  });

  it("withholds confidential items from a record", async () => {
    const state = {
      title: "Marnoble",
      content: ["x"],
      confidentialItems: [{ id: "c", text: "quicksilver" }],
    };
    const [cleaned] = await assistant.clean([
      { id: "lead-1", type: "powerbd/lead", name: "Marnoble", state },
    ]);
    expect(cleaned).toMatchObject({
      id: "lead-1",
      state: { title: "Marnoble", confidentialItems: { withheld: 1 } },
    });
    expect(JSON.stringify(cleaned)).not.toContain("quicksilver");
  });
});
