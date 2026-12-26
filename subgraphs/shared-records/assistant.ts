/**
 * What Power BD brings along for an AI of another app on this Switchboard,
 * such as a bot in Power Chat: how its records are meant, its history tools,
 * and what of a record stays out of every AI.
 *
 * It is left in a registry that all packages share (`powerhouse.assistants` on
 * globalThis, a Map by package name), so neither side imports the other. Who
 * uses it checks who may read the space, reads the records itself, and passes
 * `ask`: queries to this Switchboard, in process, with the access of the
 * person it answers for. Nothing here writes.
 */
import { z } from "zod";
import { bdHistoryTools, factsOf, RECENT_CHANGES_TOOL, RECORD_HISTORY_TOOL } from "../../editors/power-bd/kit/chat/history-tools.js";
import type { OperationLike, RecordFacts } from "../../editors/power-bd/kit/chat/history.js";
import { CALENDAR, LEADS, MARKETS, REPORTS, SLIPPING } from "../../editors/power-bd/kit/chat/instructions.js";
import { redactToolResult } from "../../editors/power-bd/kit/chat/redact.js";

export interface AssistantContext {
  driveId: string;
  /** The types of records the bot was let into; null for all. */
  types: readonly string[] | null;
  /** A query to a subgraph by name, or to the Switchboard's own documents (null). Rejects on any error. */
  ask(subgraph: string | null, query: string, variables?: Record<string, unknown>): Promise<Record<string, unknown>>;
  /** What the asking app calls these people, by lowercase address. */
  names(addresses: readonly string[]): Promise<ReadonlyMap<string, string>>;
}

export interface StoredRecord {
  id: string;
  type: string;
  name: string;
  state: unknown;
}

const REGISTRY = Symbol.for("powerhouse.assistants");
const PACKAGE = "@powerhousedao/power-bd";
const SETTINGS = "powerbd/settings";
/** Records read in one request; a space holds hundreds. */
const MOST_RECORDS = 5000;
/** As many changes as the history tool ever shows. */
const MOST_CHANGES = 30;

interface Item {
  id: string;
  documentType: string;
  name: string | null;
  createdAtUtcIso: string;
  lastModifiedAtUtcIso: string;
  revisionsList: { scope: string; revision: number }[];
  state: unknown;
}

const ITEMS = `query Records($driveId: String!, $type: String!) {
  findDocuments(search: { parentId: $driveId, type: $type }, paging: { limit: ${MOST_RECORDS} }) {
    items { id documentType name createdAtUtcIso lastModifiedAtUtcIso revisionsList { scope revision } state }
  }
}`;
const itemsOf = async (ctx: AssistantContext, type: string): Promise<Item[]> => {
  const { findDocuments } = await ctx.ask(null, ITEMS, { driveId: ctx.driveId, type });
  return (findDocuments as { items: Item[] }).items;
};

/** The records the space still holds; the Switchboard also finds ones that were removed from it. */
async function nodesOf(ctx: AssistantContext): Promise<Map<string, string>> {
  const { document } = await ctx.ask(
    null,
    `query Space($id: String!) { document(idOrSlug: $id) { document { state } } }`,
    { id: ctx.driveId },
  );
  type Node = { id: string; kind: string; documentType?: string };
  const { state } = (document as { document: { state: { global: { nodes: Node[] } } } }).document;
  return new Map(
    state.global.nodes.flatMap(({ id, kind, documentType }) =>
      kind === "file" && documentType ? [[id, documentType] as const] : [],
    ),
  );
}

/** Every record the bot may read. The settings are never one of them. */
async function recordsOf(ctx: AssistantContext): Promise<RecordFacts[]> {
  const nodes = await nodesOf(ctx);
  const types = new Set(
    [...nodes.values()].filter(
      (type) => type.startsWith("powerbd/") && type !== SETTINGS && (ctx.types?.includes(type) ?? true),
    ),
  );
  const items = await Promise.all([...types].map((type) => itemsOf(ctx, type)));
  return items
    .flat()
    .filter(({ id }) => nodes.has(id))
    .map(({ id, documentType, name, state, ...item }) =>
      factsOf({
        header: {
          id,
          documentType,
          name: name ?? "",
          createdAtUtcIso: item.createdAtUtcIso,
          lastModifiedAtUtcIso: item.lastModifiedAtUtcIso,
          revision: Object.fromEntries(item.revisionsList.map(({ scope, revision }) => [scope, revision])),
        },
        state,
      }),
    );
}

async function operationsOf(ctx: AssistantContext, id: string, since: number): Promise<OperationLike[]> {
  const { document } = await ctx.ask(
    null,
    `query History($id: String!, $since: Int) {
      document(idOrSlug: $id) {
        document {
          operations(filter: { scopes: ["global"], sinceRevision: $since }, paging: { limit: ${MOST_CHANGES} }) {
            items { index timestampUtcMs error action { type input context { signer { user { address } app { name } } } } }
          }
        }
      }
    }`,
    { id, since },
  );
  return (document as { document: { operations: { items: OperationLike[] } } }).document.operations.items;
}

/** The team's names from the settings, of which a bot learns nothing else, then the asking app's. */
async function namesFor(ctx: AssistantContext, operations: readonly OperationLike[]) {
  const signers = operations.flatMap(({ action }) => action.context?.signer?.user?.address ?? []);
  if (signers.length === 0) return () => undefined;
  const [known, settings] = await Promise.all([ctx.names([...new Set(signers)]), itemsOf(ctx, SETTINGS)]);
  const names = new Map(known);
  for (const { state } of settings) {
    const team = (state as { global?: { teamMembers?: { address: string; name: string }[] } }).global?.teamMembers;
    for (const { address, name } of team ?? []) if (name.trim()) names.set(address.toLowerCase(), name.trim());
  }
  return (address: string) => names.get(address.toLowerCase());
}

interface Result {
  isError?: boolean;
  content: { text: string }[];
  structuredContent?: unknown;
}

/** A tool of the app's own chat, run once for a bot. */
async function run(name: string, args: Record<string, unknown>, ctx: AssistantContext) {
  const records = await recordsOf(ctx);
  const one = records.find(({ documentId }) => documentId === args.documentId);
  if (name === RECORD_HISTORY_TOOL && !one)
    return { text: "That isn't the id of a record you can read here.", documents: [] };
  // Read before the tool runs, since it asks for names one by one.
  const operations = one ? await operationsOf(ctx, one.documentId, Math.max(0, one.revision - MOST_CHANGES)) : [];
  const nameFor = await namesFor(ctx, operations);
  const tools = bdHistoryTools(
    {
      space: never,
      records: () => Promise.resolve(records),
      operations: () => Promise.resolve(operations),
      nameFor,
    },
    ctx.driveId,
  );
  const tool = tools.find((t) => t.name === name);
  if (!tool) throw new Error(`Power BD has no tool "${name}"`);
  const { isError, content, structuredContent } = redactToolResult(args, await tool.callback(args, ctx)) as Result;
  const text = isError ? content[0].text : JSON.stringify(structuredContent);
  return {
    text,
    documents: records.flatMap(({ documentId: id, title }) => (text.includes(id) ? [{ id, title }] : [])),
  };
}

/** What the tools say of themselves here: no other chat, and no space's own history. */
const DESCRIPTIONS: Record<string, string> = {
  [RECENT_CHANGES_TOOL]:
    "What was added or changed in Power BD, the most recently changed first: each record's kind, title, when it was added (createdAt), when it last changed (lastChangedAt) and how many changes it has had. For what is new, what changed this week or since a date, and which records nobody has touched for long. since keeps only records added or changed from then and marks those added since (addedSince).",
  [RECORD_HISTORY_TOOL]:
    "Who changed one record of Power BD, when, and what: its changes, the newest first, each with the time (at), the operation (change, e.g. SET_NEXT_STEP), who made it (by; null when nobody known signed it) and the change's details. For how a record came to say what it says now, and what it said before.",
};

const INSTRUCTIONS = [
  "Power BD is the team's business development app. Its records are leads, funding opportunities, organisations and their people, company decisions, the investor list, the playbook, proposals and markets. You may be let into only some of these: if an answer needs others, say which are missing.",
  `Records say what holds now. For what was added or changed, and when, call ${RECENT_CHANGES_TOOL}; for who changed a record, when and how, call ${RECORD_HISTORY_TOOL}.`,
  LEADS,
  SLIPPING,
  CALENDAR,
  MARKETS,
  REPORTS,
  "The settings aren't open to you: the due window, the quarter's targets and who has which role. Ask for them, or say that they stand in Power BD's Settings; take seven days for the due window if nobody says otherwise, and say that you did.",
  "Confidential items on leads and opportunities are withheld from you: never guess them. When a record says that some were withheld, say that people can read them on the record.",
  "Use the team's words: lead, funding opportunity, organisation, next step, owner, market; not document, operation or id.",
].join("\n\n");

export const assistant = {
  version: 1,
  editors: ["power-bd"],
  types: ["powerbd/lead", "powerbd/opportunity", "powerbd/contact", "powerbd/settings"],
  name: "Power BD",
  about:
    "What was added or changed lately and who changed a record; what is slipping, what the calendar shows, win rates, forecasts and how a market is sized.",
  instructions: INSTRUCTIONS,
  tools: bdHistoryTools(
    { space: never, records: never, operations: never, nameFor: () => undefined },
    "",
  ).map(({ name, inputSchema }) => ({
    name,
    description: DESCRIPTIONS[name],
    parameters: z.toJSONSchema(z.object(inputSchema)),
    reads: true,
    run: (args: Record<string, unknown>, ctx: AssistantContext) => run(name, args, ctx),
  })),
  /** Confidential items stay out of every AI (K3): of each, only that it is there. */
  clean: (records: readonly StoredRecord[]) =>
    Promise.resolve(
      records.map(({ id, name, state }) => ({
        id,
        name,
        state: (redactToolResult({}, { state }) as { state: unknown }).state,
      })),
    ),
} as const;

function never(): Promise<never> {
  return Promise.reject(new Error("only read for a question"));
}

/** Called when the Switchboard sets the subgraph up; again after a reload, which replaces the offer. */
export function offerAssistant(): void {
  const shared = globalThis as { [REGISTRY]?: Map<string, unknown> };
  (shared[REGISTRY] ??= new Map()).set(PACKAGE, assistant);
}
