/** What Power BD offers a bot to change, against a small Switchboard in memory that keeps its records with the real models. */
import { Contact } from "document-models/contact";
import { Decision } from "document-models/decision";
import { Lead } from "document-models/lead";
import { Opportunity } from "document-models/opportunity";
import { describe, expect, it } from "vitest";
import { VOCABULARY } from "../../design-system/vocabulary.js";
import { assistant } from "./assistant.js";
import type { Plan } from "./assistant-changes.js";
import type { ChangeContext } from "./assistant-steps.js";
import {
  MOST_OF_A_REFUSAL,
  MOST_OF_AN_ANSWER,
  planFrom,
} from "./power-chat-limits.fixture.js";

const MIRA = "0x1111111111111111111111111111111111111111";
const TOM = "0x2222222222222222222222222222222222222222";
const SECRET = "quicksilver: they are being bought";
const DAY = "2027-01-08T00:00:00.000Z";

type Args = Record<string, unknown>;
/** What the tests look at in a record, of whatever kind. */
interface Global {
  owner: string | null;
  notes: string;
  people: { id: string; name: string }[];
  contactLinks: unknown[];
  interactions: unknown[];
  references: unknown[];
  confidentialItems: unknown[];
}
interface Doc {
  state: { global: Global };
  operations: { global: { error?: string }[] };
}
interface Action {
  id: string;
  type: string;
  input: Record<string, string>;
  timestampUtcMs: string;
}
interface Stored {
  index: number;
  error: string | null;
  action: Action;
}
interface Node {
  id: string;
  name: string;
  kind: string;
  documentType: string;
  parentFolder: string | null;
}
interface Model {
  reducer: (doc: Doc, action: unknown) => Doc;
  utils: { createDocument: (state?: { global: unknown }) => Doc };
}
const MODELS = {
  "powerbd/lead": Lead,
  "powerbd/contact": Contact,
  "powerbd/decision": Decision,
  "powerbd/opportunity": Opportunity,
} as unknown as Partial<Record<string, Model>>;

function space({ types = null as string[] | null, shared = "" } = {}) {
  const documents = new Map<
    string,
    { type: string; name: string; doc: Doc; stored: Stored[] }
  >();
  const folders = ["Leads", "Organisations", "Decisions", "Opportunities"].map(
    (name) => ({ id: name, name, kind: "folder", parentFolder: null }),
  );
  const files: Node[] = [];
  const put = (id: string, type: string, name: string, global: Args) => {
    const doc = (
      MODELS[type] ?? MODELS["powerbd/lead"]!
    ).utils.createDocument();
    documents.set(id, {
      type,
      name,
      stored: [],
      doc: {
        ...doc,
        state: {
          global: {
            ...(MODELS[type] && doc.state.global),
            ...global,
          } as Global,
        },
      },
    });
    files.push({
      id,
      name,
      kind: "file",
      documentType: type,
      parentFolder: null,
    });
  };
  put("settings", "powerbd/settings", "Settings", {
    timeZone: "Europe/Zurich",
    teamMembers: [
      { id: "1", name: "Mira Holt", address: MIRA, active: true },
      { id: "2", name: "Tom Reed", address: TOM, active: true },
      {
        id: "3",
        name: "Tom Ashe",
        address: MIRA.replaceAll("1", "3"),
        active: true,
      },
      {
        id: "4",
        name: "Old Hand",
        address: MIRA.replaceAll("1", "4"),
        active: false,
      },
    ],
    shares: shared
      ? [
          {
            id: "s",
            documentId: shared,
            documentType: "",
            revokedAt: null,
            expiresAt: "2027-02-01T00:00:00.000Z",
          },
        ]
      : [],
  });
  put("playbook", "powerbd/playbook", "Playbook", {});
  put("org", "powerbd/contact", "Marnoble", {
    name: "Marnoble",
    notes: "Slow payers",
    people: [
      { id: "iva", name: "Iva Tarn", role: null, email: null, phone: null },
    ],
  });
  put("quill", "powerbd/contact", "Quillfeather", { name: "Quillfeather" });
  put("sent", "powerbd/proposal", "Pilot offer", {
    title: "Pilot offer",
    status: "SENT",
  });
  put("call", "powerbd/opportunity", "Rural Trade", {
    name: "Rural Trade",
    owner: TOM,
  });
  put("lead", "powerbd/lead", "Marnoble: pilot", {
    name: "Marnoble: pilot",
    kind: "SALES",
    organisationId: "org",
    owner: MIRA,
    nextSteps: [
      {
        id: "s1",
        text: "Send the outline",
        owner: MIRA,
        dueDate: DAY,
        doneAt: null,
      },
    ],
    confidentialItems: [
      {
        id: "c1",
        text: SECRET,
        subjectContactId: "quill",
        addedBy: MIRA,
        addedAt: DAY,
      },
    ],
  });

  const sent: string[] = [];
  const asked: string[] = [];
  /** What goes wrong on the way. */
  const trouble = {
    refuses: null as string | null,
    losesTheAnswer: false,
    unreadable: false,
  };
  const ask = (
    subgraph: string | null,
    query: string,
    variables: Args = {},
  ): Promise<Args> => {
    expect(subgraph).toBeNull();
    if (trouble.unreadable && sent.length > 0)
      return Promise.reject(new Error("down"));
    const { driveId, type, id, since } = variables as {
      driveId: string;
      type?: string;
      id: string;
      since: number;
    };
    const name = /query (\w+)/.exec(query)?.[1] ?? "Unknown";
    asked.push(name);
    const toItem = (
      key: string,
      one: { type: string; name: string; doc: Doc; stored: Stored[] },
    ) => ({
      id: key,
      documentType: one.type,
      name: one.name,
      createdAtUtcIso: DAY,
      lastModifiedAtUtcIso: DAY,
      revisionsList: [{ scope: "global", revision: one.stored.length }],
      state: structuredClone(one.doc.state),
    });
    if (query.includes("query Records")) {
      expect(driveId).toBe("bd-1");
      const items = type
        ? [...documents].filter(([, one]) => one.type === type)
        : [...documents];
      return Promise.resolve({
        findDocuments: {
          items: items.map(([key, one]) => toItem(key, one)),
        },
      });
    }
    if (query.includes("query Record(")) {
      const one = documents.get(id);
      return Promise.resolve({
        document: { document: one ? toItem(id, one) : null },
        documentIncomingRelationshipEdges: { items: [{ sourceId: "bd-1" }] },
      });
    }
    if (query.includes("query Space"))
      return Promise.resolve({
        document: {
          document: { state: { global: { nodes: [...folders, ...files] } } },
        },
      });
    if (query.includes("query Defaults"))
      return Promise.resolve({
        createDefaults: {
          signaturePolicy: "v2-required",
          protocolVersions: { "base-reducer": 3 },
        },
      });
    return Promise.resolve({
      document: {
        document: {
          operations: { items: documents.get(id)!.stored.slice(since) },
        },
      },
    });
  };
  const change = (
    _: string | null,
    mutation: string,
    variables: Args = {},
  ): Promise<Args> => {
    const kind = /mutation (\w+)/.exec(mutation)![1];
    sent.push(kind);
    if (trouble.refuses === kind) return Promise.reject(new Error("Forbidden"));
    const { document, id, actions } = variables as {
      document: { header: { id: string; documentType: string; name: string } };
      id: string;
      actions: Action[];
    };
    if (kind === "Add") {
      const { header } = document;
      if (documents.has(header.id)) return Promise.reject(new Error("taken"));
      put(header.id, header.documentType, header.name, {});
    } else if (kind === "Delete") {
      documents.delete(id);
      files.splice(
        files.findIndex((one) => one.id === id),
        1,
      );
    } else if (id === "bd-1") {
      for (const { input } of actions)
        files.find((one) => one.id === input.srcFolder)!.parentFolder =
          input.targetParentFolder;
    } else {
      const one = documents.get(id)!;
      const { reducer, utils } = MODELS[one.type]!;
      for (const action of actions) {
        if (one.stored.some((old) => old.action.id === action.id)) continue;
        const next = reducer(
          utils.createDocument({ global: one.doc.state.global }),
          { ...action, scope: "global" },
        );
        const { error } = next.operations.global.at(-1)!;
        one.stored.push({
          index: one.stored.length,
          error: error ?? null,
          action,
        });
        if (!error) one.doc = next;
      }
    }
    return trouble.losesTheAnswer
      ? Promise.reject(new Error("took too long"))
      : Promise.resolve({});
  };
  const ctx: ChangeContext = {
    ...{
      driveId: "bd-1",
      types,
      now: Date.parse("2026-12-26T10:00:00.000Z"),
      ask,
      change,
      changeId: "change-1",
    },
    names: () => Promise.resolve(new Map([[TOM, "Tommy"]])),
    by: {
      bot: "Nova",
      owner: "Mira Holt",
      asker: "Mira Holt",
      decided: "Tom Reed",
    },
  };
  const offer = (name: string) =>
    assistant.changes.find((one) => one.name === name)!;
  /** As Power Chat has it: it refuses a plan that is too big for a card. */
  const plan = async (name: string, args: Args, now = ctx.now) => {
    const made = await offer(name).plan(args, { ...ctx, now });
    planFrom(made);
    return made;
  };
  const run = (
    name: string,
    { todo }: Pick<Plan, "todo">,
    more: Partial<ChangeContext> = {},
  ) =>
    offer(name).run(JSON.parse(JSON.stringify(todo)) as unknown, {
      ...ctx,
      ...more,
    });
  const global = (id: string) => documents.get(id)?.doc.state.global as Global;
  return {
    ctx,
    plan,
    run,
    global,
    sent,
    asked,
    trouble,
    documents,
    files,
    change,
  };
}
const said = ({ lines }: Plan) =>
  lines.map(
    ({ label, before, after }) =>
      `${label}: ${before ? `${before} → ` : ""}${after}`,
  );

describe("what Power BD offers to change", () => {
  it("says what each is, in the lengths and the kind of schema that a chat takes", () => {
    expect(
      assistant.changes.map(({ name, careful }) => [name, careful]),
    ).toEqual([
      ["add_lead", false],
      ["add_contact", false],
      ["note_talk", false],
      ["update_record", false],
      ["add_decision", false],
      ["close_record", true],
      ["delete_record", true],
    ]);
    for (const { label, about, description, parameters } of assistant.changes) {
      expect(label.length).toBeLessThanOrEqual(60);
      expect(about.length).toBeLessThanOrEqual(200);
      expect(description.length).toBeLessThanOrEqual(4000);
      for (const property of Object.values(parameters.properties))
        expect(["string", "boolean"]).toContain(property.type);
      expect(Object.keys(parameters.properties)).toEqual(
        expect.arrayContaining(parameters.required),
      );
    }
  });
});

describe("adding", () => {
  const LEAD = {
    ...{
      name: "Pilot with Kelvar",
      kind: "SALES",
      organisation: "Kelvar",
      owner: "Tom Reed",
      person_name: "Ona Relt",
      person_role: "Buyer",
    },
    ...{ next_step: "Send the outline", next_step_due: "2027-01-08" },
  };

  it("shows a lead with its new organisation before anything is there, then makes both", async () => {
    const { plan, run, global, sent, files } = space();
    const planned = await plan("add_lead", LEAD);
    expect(planned.title).toBe("Add the lead “Pilot with Kelvar”");
    expect(said(planned)).toEqual([
      "Organisation: name: Kelvar",
      "Organisation: status: Active",
      "Organisation: people: Ona Relt · Buyer",
      "Name: Pilot with Kelvar",
      "Kind: Sales",
      "Organisation: Kelvar (new)",
      "Owner: Tom Reed",
      "Status: To contact",
      "Next step: Send the outline · Tom Reed · due Fri 8 Jan 2027",
      "People: Ona Relt · Buyer",
    ]);
    expect(planned.touches).toEqual(["bd-1"]);
    expect(sent).toEqual([]);

    const { text, documents } = await run("add_lead", planned);
    expect(text).toBe(
      "The organisation “Kelvar” was added. The lead “Pilot with Kelvar” was added.",
    );
    const [organisation, lead] = documents.map(({ id }) => id);
    expect(global(lead)).toMatchObject({
      organisationId: organisation,
      owner: TOM,
      nextSteps: [{ dueDate: DAY }],
    });
    expect(global(lead).contactLinks).toMatchObject([
      { contactId: organisation, personId: global(organisation).people[0].id },
    ]);
    expect(
      files
        .filter(({ id }) => id === lead || id === organisation)
        .map(({ parentFolder }) => parentFolder),
    ).toEqual(["Organisations", "Leads"]);
  });

  it("makes nothing twice when the same change runs again, and something else for another change", async () => {
    const { plan, run, files } = space();
    const planned = await plan("add_lead", LEAD);
    const first = await run("add_lead", planned);
    const before = files.length;
    expect(await run("add_lead", planned)).toEqual(first);
    expect(files.length).toBe(before);
    const other = await run("add_lead", planned, { changeId: "change-2" });
    expect(other.documents[1].id).not.toBe(first.documents[1].id);
  });

  it("says what a lead and a question still lack, before and after", async () => {
    const { plan, run } = space();
    const lead = await plan("add_lead", { name: "Bare", kind: "SALES" });
    const lacks = "the lead has no organisation, no owner, no next step.";
    expect(said(lead)).toContain(`Still open after this: ${lacks}`);
    expect((await run("add_lead", lead)).text).toBe(
      `The lead “Bare” was added. Still open: ${lacks}`,
    );
    const question = await plan("add_decision", { question: "Go on?" });
    expect(said(question)).toContain(
      "Still open after this: the question has no owner, no day by which it must be decided.",
    );
    expect(said(await plan("add_lead", LEAD)).join()).not.toContain("Still");
  });

  it("takes the organisation and the person that are there", async () => {
    const { plan } = space();
    const planned = await plan("add_lead", {
      name: "Second pilot",
      kind: "SALES",
      organisation: "marnoble",
      person_name: "Iva Tarn",
    });
    expect(said(planned)).toEqual(
      expect.arrayContaining(["Organisation: Marnoble", "People: Iva Tarn"]),
    );
    expect(planned.todo.steps).toHaveLength(1);
  });

  it("adds a person to an organisation, but no second organisation of a name", async () => {
    const { plan, run, global } = space();
    const planned = await plan("add_contact", {
      organisation: "org",
      person_name: "Pell Varo",
    });
    expect([planned.title, ...said(planned), ...planned.touches]).toEqual([
      "Add Pell Varo to “Marnoble”",
      "People: Pell Varo",
      "org",
    ]);
    await run("add_contact", planned);
    expect(global("org").people.map((one) => one.name)).toEqual([
      "Iva Tarn",
      "Pell Varo",
    ]);
    await expect(
      plan("add_contact", { organisation: "Marnoble" }),
    ).rejects.toThrow("There is an organisation called “Marnoble” already.");
    await expect(
      plan("add_contact", {
        organisation: "Marnoble",
        person_name: "iva tarn",
      }),
    ).rejects.toThrow("already one of the people");
  });

  it("puts a question up and links it to the lead that waits on it", async () => {
    const { plan, run, global } = space();
    const planned = await plan("add_decision", {
      question: "Give a discount?",
      owner: "Mira",
      decide_by: "2027-01-08",
      lead: "lead",
    });
    expect(said(planned)).toContain(
      "Lead: waits on the decision: Give a discount?",
    );
    expect(planned.touches).toEqual(["bd-1", "lead"]);
    const { documents } = await run("add_decision", planned);
    expect(global(documents[0].id)).toMatchObject({
      question: "Give a discount?",
      owner: MIRA,
      status: "OPEN",
      answer: null,
    });
    expect(global("lead").references).toMatchObject([
      { kind: "DECISION", documentId: documents[0].id },
    ]);
  });
});

describe("noting a talk", () => {
  it("writes it into the history, at the team's time, signed by the bot", async () => {
    const { plan, run, global } = space();
    const talk = {
      record: "lead",
      kind: "CALL",
      summary: "They want a price.",
      day: "2026-12-22",
      time: "14:30",
      team: "Mira Holt, Tommy",
      outcome: "POSITIVE",
    };
    const planned = await plan("note_talk", talk);
    expect(said(planned)).toEqual([
      "History: Call · Held · Tue 22 Dec 2026, 14:30 (Europe/Zurich) · with Mira Holt, Tom Reed · Went well · They want a price.",
      "Written by: The text ends with the bot's name, who asked for it and who agreed.",
      "Still open after this: the lead still stands at “To contact”.",
    ]);
    expect((await run("note_talk", planned)).text).toBe(
      "The lead “Marnoble: pilot” was changed: history. Still open: the lead still stands at “To contact”.",
    );
    expect(global("lead").interactions).toMatchObject([
      {
        ...{
          at: "2026-12-22T13:30:00.000Z",
          status: "HELD",
          teamMembers: [MIRA, TOM],
          outcome: "POSITIVE",
        },
        summary:
          "They want a price.\n(Written by the bot Nova. Mira Holt asked for it, Tom Reed agreed.)",
      },
    ]);
  });

  it("says of a planned meeting how it went, instead of leaving it as not recorded", async () => {
    const { plan, run, global } = space();
    const base = { record: "lead", kind: "MEETING" };
    const kickoff = {
      ...base,
      summary: "Kick-off",
      planned: true,
      day: "2027-01-06",
      time: "10:00",
      team: "Mira",
    };
    const planned = await plan("note_talk", kickoff);
    expect((await run("note_talk", planned)).text).toContain(
      "Still open: nobody is invited or told by this; the lead still stands at “To contact”.",
    );
    const [{ id }] = global("lead").interactions as { id: string }[];

    await expect(
      plan("note_talk", { ...base, summary: "x", meeting: "Lunch" }),
    ).rejects.toThrow(`Planned are: “Kick-off`);
    await expect(
      plan("note_talk", { ...base, summary: "Fine.", meeting: id }),
    ).rejects.toThrow("still to come");

    const moved = await plan("note_talk", {
      ...kickoff,
      summary: "They asked for it.",
      meeting: id,
      day: "2027-01-07",
    });
    expect(moved.title).toBe("Move the meeting for “Marnoble: pilot”");
    await run("note_talk", moved, { changeId: "change-2" });
    const held = await plan("note_talk", {
      ...base,
      summary: "They want a pilot.",
      meeting: id,
      day: "2026-12-23",
      time: "10:00",
      outcome: "POSITIVE",
    });
    await run("note_talk", held, { changeId: "change-3" });
    expect(global("lead").interactions).toMatchObject([
      {
        id,
        status: "HELD",
        at: "2026-12-23T09:00:00.000Z",
        outcome: "POSITIVE",
        teamMembers: [MIRA],
        summary: expect.stringMatching(
          /^Kick-off[^]*They asked for it\.[^]*They want a pilot\./,
        ) as string,
      },
    ]);
  });

  it("cancels a planned meeting", async () => {
    const { plan, run, global } = space();
    const base = { record: "lead", kind: "MEETING", team: "Mira" };
    const when = { planned: true, day: "2027-01-06", time: "10:00" };
    await run(
      "note_talk",
      await plan("note_talk", { ...base, ...when, summary: "Kick-off" }),
    );
    const [{ id }] = global("lead").interactions as { id: string }[];
    const off = { ...base, summary: "They are ill.", meeting: id };
    await expect(
      plan("note_talk", { ...base, summary: "x", cancelled: true }),
    ).rejects.toThrow("Say which planned meeting is cancelled");
    const planned = await plan("note_talk", { ...off, cancelled: true });
    await run("note_talk", planned, { changeId: "change-2" });
    expect(global("lead").interactions).toMatchObject([
      { status: "CANCELLED", at: "2027-01-06T09:00:00.000Z" },
    ]);
  });

  // Power Chat plans again at the click, and carries out only what still looks the same.
  it.each([
    [{}, 5 * 60_000],
    [{ day: "2026-12-26" }, 5 * 60_000],
    [{ day: "2026-12-26" }, 3 * 86_400_000],
    [{ day: "2026-12-22" }, 3 * 86_400_000],
    [{ day: "2026-12-26", time: "09:15" }, 3 * 86_400_000],
  ])("can still be allowed later: %j after %i ms", async (when, later) => {
    const { plan, run, ctx } = space();
    // A planned meeting that is over by then changes nothing about it.
    await run(
      "note_talk",
      await plan("note_talk", {
        ...{ record: "lead", kind: "MEETING", summary: "Kick-off" },
        ...{ planned: true, day: "2026-12-26", time: "11:02" },
      }),
      { changeId: "change-0" },
    );
    const talk = { record: "lead", kind: "CALL", summary: "A price.", ...when };
    const { todo: _, ...before } = await plan("note_talk", talk);
    const { todo: __, ...then } = await plan(
      "note_talk",
      talk,
      ctx.now + later,
    );
    expect(then).toEqual(before);
    expect(said(before as Plan)[0]).toMatch(
      "time" in when ? /2026, 09:15 \(Europe/ : /Dec 2026 · A price/,
    );
  });

  it("keeps the time of a planned meeting that is cancelled, or held that day", async () => {
    const base = { record: "lead", kind: "MEETING", summary: "Kick-off" };
    const when = { planned: true, day: "2026-12-26", time: "10:30" };
    const later = Date.parse("2026-12-28T10:00:00.000Z");
    for (const [how, at] of [
      [{ day: "2026-12-26" }, "2026-12-26T09:30:00.000Z"],
      [{ day: "2026-12-26", cancelled: true }, "2026-12-26T09:30:00.000Z"],
      [{ time: "09:45" }, "2026-12-26T08:45:00.000Z"],
      [{ day: "2026-12-27" }, "2026-12-27T11:00:00.000Z"],
    ] as const) {
      const { plan, run, global } = space();
      const early = Date.parse("2026-12-26T08:00:00.000Z");
      await run(
        "note_talk",
        await plan("note_talk", { ...base, ...when }, early),
      );
      const held = { ...base, summary: "Fine.", ...how };
      const [{ id }] = global("lead").interactions as { id: string }[];
      const planned = await plan("note_talk", { ...held, meeting: id }, later);
      await run("note_talk", planned, { changeId: "change-2" });
      expect(global("lead").interactions).toMatchObject([{ at }]);
    }
  });

  it("fits a card and an answer, however many long meetings nobody recorded", async () => {
    const { plan, run, ctx } = space();
    const long = "They talked about the price and the pilot. ".repeat(34);
    const early = ctx.now - 90 * 86_400_000;
    for (let i = 1; i <= 4; i++) {
      const meeting = {
        ...{ record: "lead", kind: "MEETING", summary: `${i} ${long}` },
        ...{ planned: true, day: `2026-12-0${i}`, time: "10:00" },
      };
      await run("note_talk", await plan("note_talk", meeting, early), {
        changeId: `change-${i + 1}`,
      });
    }
    const talk = { record: "lead", kind: "CALL", summary: long };
    const planned = await plan("note_talk", talk);
    const { text } = await run("note_talk", planned);
    expect(text).toMatch(/of Tue 1 Dec 2026 and 3 more still stand as planned/);
    expect(text.length).toBeLessThanOrEqual(MOST_OF_AN_ANSWER);
    const { text: added } = await run(
      "add_decision",
      await plan("add_decision", { question: long }),
    );
    expect(added).toMatch(/Still open: the question has no owner/);
    expect(added.length).toBeLessThanOrEqual(MOST_OF_AN_ANSWER);
    const why = await plan("note_talk", {
      ...talk,
      kind: "MEETING",
      meeting: "x",
    }).then(String, ({ message }: Error) => message);
    expect(why.slice(0, MOST_OF_A_REFUSAL)).toMatch(
      /on Tue 1 Dec 2026 \(\S+\)/,
    );
  });

  it("names one person when whoever asked let it happen", async () => {
    const { plan, run, global } = space();
    const planned = await plan("note_talk", {
      record: "lead",
      kind: "EMAIL",
      summary: "Sent it.",
    });
    await run("note_talk", planned, {
      by: {
        bot: "Nova",
        owner: "Mira Holt",
        asker: "Tom Reed",
        decided: "Tom Reed",
      },
    });
    expect(global("lead").interactions[0]).toMatchObject({
      at: "2026-12-26T10:00:00.000Z",
      summary: "Sent it.\n(Written by the bot Nova for Tom Reed.)",
    });
  });

  it.each([
    [
      { planned: true, day: "2027-01-06" },
      "Say on which day and at what time the meeting is.",
    ],
    [
      { planned: true, day: "2026-12-01", time: "10:00" },
      "That is in the past",
    ],
    [{ day: "2027-01-06" }, "That is still to come."],
    [
      { planned: true, day: "2027-01-06", time: "10:00", outcome: "POSITIVE" },
      "has no outcome yet",
    ],
    [{ time: "25:00" }, "isn't a time"],
    [{ next_step_due: "2027-01-06" }, "Say what the next step is."],
  ])("refuses %j", async (more, why) => {
    await expect(
      space().plan("note_talk", {
        record: "lead",
        kind: "MEETING",
        summary: "x",
        ...more,
      }),
    ).rejects.toThrow(why);
  });

  it("plans a meeting", async () => {
    const planned = await space().plan("note_talk", {
      record: "call",
      kind: "MEETING",
      summary: "Questions",
      planned: true,
      day: "2027-01-06",
      time: "10:00",
    });
    expect(planned.title).toBe("Plan a meeting for “Rural Trade”");
    expect(said(planned)[0]).toBe(
      "History: Meeting · Scheduled · Wed 6 Jan 2027, 10:00 (Europe/Zurich) · Questions",
    );
  });
});

describe("updating", () => {
  it("shows before and after, and does exactly that", async () => {
    const { plan, run, global } = space();
    const planned = await plan("update_record", {
      record: "lead",
      status: "MET",
      owner: "Tommy",
      expected_close: "2027-03-31",
      step: "send the outline",
      next_step_due: "2027-01-11",
    });
    expect(said(planned)).toEqual([
      "Owner: Mira Holt → Tom Reed",
      "Status: To contact → Met",
      "Expected close: Wed 31 Mar 2027",
      "Next step: Send the outline · Mira Holt · due Fri 8 Jan 2027 → Send the outline · Mira Holt · due Mon 11 Jan 2027",
    ]);
    expect([planned.touches, planned.basis]).toEqual([["lead"], "lead@0"]);
    const { text } = await run("update_record", planned);
    expect(text).toBe(
      "The lead “Marnoble: pilot” was changed: owner, status, expected close, next step.",
    );
    expect(global("lead")).toMatchObject({
      status: "MET",
      owner: TOM,
      nextSteps: [{ dueDate: "2027-01-11T00:00:00.000Z" }],
    });
  });

  it("marks a step done, clears a day and parks with a reason", async () => {
    const { plan, run, global } = space();
    const planned = await plan("update_record", {
      record: "lead",
      step: "s1",
      step_done: true,
      next_step_due: "none",
      status: "PARKED",
      reason: "No budget",
    });
    expect(said(planned)[0]).toBe("Status: To contact → Parked: No budget");
    await run("update_record", planned);
    expect(global("lead")).toMatchObject({
      status: "PARKED",
      nextSteps: [{ dueDate: null, doneAt: "2026-12-26T10:00:00.000Z" }],
    });
  });

  it("adds to notes and keeps what stands there", async () => {
    const { plan, run, global } = space();
    const planned = await plan("update_record", {
      record: "org",
      add_note: "They buy once a year.",
      phone: "123",
    });
    expect(said(planned).slice(0, 2)).toEqual([
      "Phone: 123",
      "Notes, added at the end: They buy once a year.",
    ]);
    await run("update_record", planned);
    expect(global("org").notes).toMatch(
      /^Slow payers\n\nThey buy once a year\.\n\(Written by the bot Nova\./,
    );
  });

  it("does nothing once the record was changed", async () => {
    const { plan, run, global, sent } = space();
    const [first, second] = [
      await plan("update_record", { record: "lead", status: "MET" }),
      await plan("update_record", { record: "lead", owner: "none" }),
    ];
    await run("update_record", first);
    const before = sent.length;
    await expect(run("update_record", second)).rejects.toThrow(
      "was changed since this was shown. Nothing was done.",
    );
    expect([sent.length, global("lead").owner]).toEqual([before, MIRA]);
  });

  it.each([
    [{ record: "lead", status: "PARKED" }, "Why is it parked?"],
    [{ record: "lead", status: "DECIDING" }, "A lead has no such status."],
    [{ record: "lead", status: "WON" }, "is one of these"],
    [
      { record: "lead", status: "MET", owner: "none" },
      "Give the lead an owner first",
    ],
    [{ record: "lead", status: "TO_CONTACT" }, "Nothing would change"],
    [
      { record: "lead", owner: "Tom" },
      "More than one person on the team is called Tom.",
    ],
    [
      { record: "lead", owner: "Old Hand" },
      "Nobody on the team is called Old Hand.",
    ],
    [{ record: "lead", expected_close: "2027-02-30" }, "isn't a day"],
    [{ record: "lead", expected_close: "soon" }, "isn't a day"],
    [{ record: "lead", add_note: "x" }, "A lead has no “add note”."],
    [
      { record: "lead", step: "Something else", step_done: true },
      "Open are: “Send the outline”.",
    ],
    [{ record: "lead", organisation: "call" }, "isn't an organisation"],
    [
      { record: "lead", organisation: "d12" },
      "isn't an organisation that this bot can read",
    ],
    [
      { record: "lead", confidentialItems: "x" },
      "There is no “confidentialItems” to give here.",
    ],
    [{ record: "lead", next_step: "x".repeat(1501) }, "is too long"],
    [{ record: "org", status: "MET" }, "An organisation has no “status”."],
    [
      { record: "sent", owner: "Mira" },
      "“Pilot offer” isn't a lead or a funding opportunity or an organisation or a decision.",
    ],
    [
      { record: "settings", owner: "Mira" },
      "That isn't a record of Power BD that this bot can read.",
    ],
    [
      { record: "bd-1" },
      "That isn't a record of Power BD that this bot can read.",
    ],
  ])("refuses %j", async (args, why) => {
    const { plan, sent } = space();
    await expect(plan("update_record", args)).rejects.toThrow(why);
    expect(sent).toEqual([]);
  });
});

describe("steps that can't be taken back", () => {
  it("are all in the kind that always waits for a click", () => {
    const statuses = (name: string) => {
      const { status } = assistant.changes.find((one) => one.name === name)!
        .parameters.properties;
      return (status as { enum: string[] }).enum;
    };
    const all = [...VOCABULARY.leadStatus, ...VOCABULARY.opportunityStatus].map(
      ({ value }) => value,
    );
    // No-go is a decision that only people take.
    expect(
      [
        ...statuses("update_record"),
        ...statuses("close_record"),
        "NO_GO",
      ].sort(),
    ).toEqual([...new Set(all)].sort());
    expect(statuses("close_record")).toEqual([
      "WON",
      "LOST",
      "PREPARING",
      "SUBMITTED",
      "NEXT_STAGE",
      "AWARDED",
      "REJECTED",
      "WITHDRAWN",
    ]);
  });

  it("closes a lead and says that it is final", async () => {
    const { plan, run, global } = space();
    const planned = await plan("close_record", {
      record: "lead",
      status: "LOST",
      reason: "Too dear",
    });
    expect(said(planned)[0]).toBe("Status: To contact → Lost: Too dear");
    expect(said(planned)[1]).toMatch(/can't be taken back/);
    await run("close_record", planned);
    expect(global("lead")).toMatchObject({
      status: "LOST",
      closedAt: "2026-12-26T10:00:00.000Z",
    });
    await expect(
      plan("note_talk", { record: "lead", kind: "CALL", summary: "x" }),
    ).rejects.toThrow("is closed");
  });

  it.each([
    [{ record: "lead", status: "LOST" }, "Why was it lost?"],
    [
      { record: "call", status: "PREPARING" },
      "Go or no-go is the team lead's decision",
    ],
    [{ record: "call", status: "SUBMITTED" }, "Go or no-go comes first"],
    [{ record: "org", status: "WITHDRAWN" }, "This is only for those."],
  ])("refuses %j", async (args, why) => {
    await expect(space().plan("close_record", args)).rejects.toThrow(why);
  });
});

describe("what is confidential", () => {
  it("is never shown, and stays whatever a bot changes", async () => {
    const { plan, run, global } = space();
    const before = structuredClone(global("lead").confidentialItems);
    const planned = await plan("update_record", {
      record: "lead",
      status: "MET",
      next_step: "Call",
    });
    const result = await run("update_record", planned);
    expect(JSON.stringify([planned, result])).not.toMatch(
      /quicksilver|onfidential/,
    );
    expect(global("lead").confidentialItems).toEqual(before);
  });

  it("can't be touched by a change that was tampered with", async () => {
    const { plan, run, sent } = space();
    const planned = await plan("update_record", {
      record: "lead",
      next_step: "Call",
    });
    const [step] = planned.todo.steps;
    if (step.act === "change")
      step.actions.push({
        type: "REMOVE_CONFIDENTIAL_ITEM",
        input: { id: "c1" },
      });
    await expect(run("update_record", planned)).rejects.toThrow(
      "A bot can't make this change.",
    );
    expect(sent).toEqual([]);
  });

  it("is counted, not told, before a record is deleted with it", async () => {
    const planned = await space().plan("delete_record", { record: "lead" });
    expect(said(planned).join("\n")).toContain(
      "Confidential: 1 confidential item would be deleted with it.",
    );
    expect(JSON.stringify(planned)).not.toContain("quicksilver");
  });

  it("keeps an organisation that only a confidential item names, without telling where", async () => {
    const error = await space()
      .plan("delete_record", { record: "quill" })
      .then(String, String);
    expect(error).toContain(
      "Other records link to this organisation: the record that a bot can't see.",
    );
    expect(error).not.toContain("Marnoble");
  });
});

describe("deleting", () => {
  it("deletes the record that was shown", async () => {
    const { plan, run, global } = space();
    const planned = await plan("delete_record", { record: "lead" });
    expect(planned).toMatchObject({
      title: "Delete the lead “Marnoble: pilot”",
      touches: ["lead", "bd-1"],
      basis: "lead@0",
    });
    await expect(run("update_record", planned)).rejects.toThrow(
      "another kind of change",
    );
    expect(await run("delete_record", planned)).toEqual({
      text: "“Marnoble: pilot” was deleted.",
      documents: [],
    });
    expect(global("lead")).toBeUndefined();
  });

  it.each([
    ["playbook", "are never deleted"],
    ["sent", "A sent proposal stays"],
    ["org", 'the lead "Marnoble: pilot"'],
  ])("keeps %s", async (record, why) => {
    await expect(space().plan("delete_record", { record })).rejects.toThrow(
      why,
    );
  });

  it("asks the rule again when it happens", async () => {
    const { plan, run, global } = space();
    const planned = await plan("delete_record", { record: "call" });
    global("lead").references.push({
      id: "r",
      kind: "OPPORTUNITY",
      documentId: "call",
      title: "Rural Trade",
    });
    await expect(run("delete_record", planned)).rejects.toThrow(
      'the lead "Marnoble: pilot"',
    );
    expect(global("call")).toBeDefined();
  });
});

describe("only what the bot was let into", () => {
  it("keeps to the kinds of records that are ticked", async () => {
    const { plan } = space({ types: ["powerbd/lead"] });
    await expect(
      plan("update_record", { record: "org", phone: "1" }),
    ).rejects.toThrow("can read");
    await expect(
      plan("add_lead", { name: "x", kind: "SALES", organisation: "New one" }),
    ).rejects.toThrow("isn't let into organisations");
    await expect(plan("add_decision", { question: "x?" })).rejects.toThrow(
      "isn't let into this kind of record: decision",
    );
    expect(
      (await plan("update_record", { record: "lead", status: "MET" })).touches,
    ).toEqual(["lead"]);
  });

  it("names no record of another kind", async () => {
    const { plan } = space({
      types: ["powerbd/contact", "powerbd/lead"].slice(0, 1),
    });
    const error = await plan("delete_record", { record: "org" }).then(
      String,
      String,
    );
    expect(error).toContain("the record that a bot can't see");
    expect(error).not.toContain("Marnoble: pilot");
  });

  it("holds when a kind was closed after the plan", async () => {
    const { plan, run, sent } = space();
    const planned = await plan("add_decision", { question: "x?" });
    await expect(
      run("add_decision", planned, { types: ["powerbd/lead"] }),
    ).rejects.toThrow("any more");
    expect(sent).toEqual([]);
  });
});

describe("a record shared by link", () => {
  it("isn't changed where nobody may have to click, and says so where somebody has to", async () => {
    const open = space();
    const planned = await open.plan("update_record", {
      record: "lead",
      next_step: "Call",
    });
    const { plan, run, sent } = space({ shared: "lead" });
    await expect(
      plan("update_record", { record: "lead", next_step: "Call" }),
    ).rejects.toThrow("is shared by link");
    await expect(run("update_record", planned)).rejects.toThrow(
      "is shared by link",
    );
    expect(sent).toEqual([]);
    expect(
      said(
        await plan("close_record", { record: "lead", status: "WON" }),
      ).join(),
    ).toContain("People outside the team see this record");
  });
});

describe("telling what really came of it", () => {
  const change = async (
    how: (made: ReturnType<typeof space>) => void,
    name = "update_record",
    args: Args = { record: "lead", status: "MET" },
  ) => {
    const made = space();
    const planned = await made.plan(name, args);
    how(made);
    return made.run(name, planned);
  };

  it("fails when the server didn't take it", async () => {
    await expect(
      change(({ trouble }) => (trouble.refuses = "Change")),
    ).rejects.toThrow("Power BD's server didn't accept it.");
    await expect(
      change(({ trouble }) => (trouble.refuses = "Delete"), "delete_record", {
        record: "call",
      }),
    ).rejects.toThrow("didn't accept it");
  });

  it("fails when an action was stored as refused, though its job didn't fail", async () => {
    const { plan, run, documents } = space();
    const planned = await plan("update_record", {
      record: "lead",
      next_step: "Call",
    });
    const one = documents.get("lead")!;
    const stored = one.stored;
    stored.push = (...items: Stored[]) => {
      for (const item of items)
        stored[stored.length] = { ...item, error: "The lead is locked" };
      return stored.length;
    };
    await expect(run("update_record", planned)).rejects.toThrow(
      "The lead is locked.",
    );
  });

  it("is done when only the answer got lost", async () => {
    const { text } = await change(
      ({ trouble }) => (trouble.losesTheAnswer = true),
    );
    expect(text).toContain("was changed: status");
  });

  it("says that nobody knows when it can't look afterwards", async () => {
    await expect(
      change(({ trouble }) => (trouble.unreadable = true)),
    ).rejects.toThrow("Nobody can say whether this happened");
  });

  it("says what was done when the rest wasn't", async () => {
    const made = space();
    const planned = await made.plan("add_decision", {
      question: "Discount?",
      lead: "lead",
    });
    const text = await made
      .run("add_decision", planned, {
        change: (subgraph, mutation, variables) =>
          variables?.id === "lead"
            ? Promise.reject(new Error("Forbidden"))
            : made.change(subgraph, mutation, variables),
      })
      .then(String, String);
    expect(text).toContain(
      "Only a part was done. The decision “Discount?” was added. The rest wasn't: Power BD's server didn't accept it.",
    );
  });

  it("loads all records once per space read, reads only the changed record afterwards, and reads the space once after an add", async () => {
    const made = space();
    const planned = await made.plan("update_record", {
      record: "lead",
      status: "MET",
    });
    // Before: 6 findDocuments calls (one per type in the space). After: 1.
    expect(made.asked.filter((q) => q === "Records")).toHaveLength(1);

    made.asked.length = 0;
    await made.run("update_record", planned);
    // carryOut reads space once; whatChanged reads only the 1 updated record, not the whole space again.
    expect(made.asked.filter((q) => q === "Records")).toHaveLength(1);
    expect(made.asked.filter((q) => q === "Record")).toHaveLength(1);

    // Adding a record reads Space once to verify creation and reuses those nodes to file it in its folder.
    const added = await made.plan("add_decision", { question: "Ship now?" });
    made.asked.length = 0;
    await made.run("add_decision", added);
    // 1 Space in carryOut's spaceOf + 1 Space in add's verification (reused for folder lookup).
    expect(made.asked.filter((q) => q === "Space")).toHaveLength(2);
  });
});
