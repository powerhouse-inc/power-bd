/**
 * What Power BD brings along for an AI of another app on this Switchboard,
 * such as a bot in Power Chat: how its records are meant, its history tools,
 * and what of a record stays out of every AI.
 *
 * It is left in a registry that all packages share (`powerhouse.assistants` on
 * globalThis, a Map by package name), so neither side imports the other. Who
 * uses it checks who may read the space, reads the records itself, and passes
 * `ask`: queries to this Switchboard, in process, with the access of the
 * person it answers for. The tools only read; what changes a record is offered
 * apart from them, as `changes` (assistant-changes.ts).
 */
import { z } from "zod";
import {
  bdHistoryTools,
  factsOf,
  RECENT_CHANGES_TOOL,
  RECORD_HISTORY_TOOL,
} from "../../editors/power-bd/kit/chat/history-tools.js";
import type {
  OperationLike,
  RecordFacts,
} from "../../editors/power-bd/kit/chat/history.js";
import {
  CALENDAR,
  LEADS,
  MARKETS,
  REPORTS,
  SLIPPING,
} from "../../editors/power-bd/kit/chat/instructions.js";
import { redactToolResult } from "../../editors/power-bd/kit/chat/redact.js";
import { CHANGES } from "./assistant-changes.js";
import {
  allItemsOf,
  isOpen,
  itemOf,
  nodesOf,
  operationsOf,
  SETTINGS,
  typesById,
  type AssistantContext,
  type Item,
} from "./assistant-records.js";

export interface StoredRecord {
  id: string;
  type: string;
  name: string;
  state: unknown;
}

const REGISTRY = Symbol.for("powerhouse.assistants");
const PACKAGE = "@powerhousedao/power-bd";
/** As many changes as the history tool ever shows. */
const MOST_CHANGES = 30;

const toFacts = ({
  id,
  documentType,
  name,
  state,
  ...item
}: Item): RecordFacts =>
  factsOf({
    header: {
      id,
      documentType,
      name: name ?? "",
      createdAtUtcIso: item.createdAtUtcIso,
      lastModifiedAtUtcIso: item.lastModifiedAtUtcIso,
      revision: Object.fromEntries(
        item.revisionsList.map(({ scope, revision }) => [scope, revision]),
      ),
    },
    state,
  });

/** Every record the bot may read. The settings are never one of them. */
async function recordsOf(ctx: AssistantContext): Promise<RecordFacts[]> {
  const [rawNodes, all] = await Promise.all([nodesOf(ctx), allItemsOf(ctx)]);
  const nodes = typesById(rawNodes);
  return all
    .filter(
      ({ id, documentType }) => nodes.has(id) && isOpen(ctx, documentType),
    )
    .map(toFacts);
}

/** The team's names from the settings, of which a bot learns nothing else, then the asking app's. */
async function namesFor(
  ctx: AssistantContext,
  operations: readonly OperationLike[],
  settingsId: string | undefined,
) {
  const signers = operations.flatMap(
    ({ action }) => action.context?.signer?.user?.address ?? [],
  );
  if (signers.length === 0) return () => undefined;
  const [known, settings] = await Promise.all([
    ctx.names([...new Set(signers)]),
    settingsId
      ? itemOf(ctx, settingsId).catch(() => undefined)
      : Promise.resolve(undefined),
  ]);
  const names = new Map(known);
  const team = (
    settings?.state as
      | { global?: { teamMembers?: { address: string; name: string }[] } }
      | undefined
  )?.global?.teamMembers;
  for (const { address, name } of team ?? [])
    if (name.trim()) names.set(address.toLowerCase(), name.trim());
  return (address: string) => names.get(address.toLowerCase());
}

const UNREADABLE = /forbidden|not found|unauthenticated/i;

/** One record of the space that the bot may read, or undefined. */
async function openItem(
  ctx: AssistantContext,
  id: string,
): Promise<Item | undefined> {
  try {
    const item = await itemOf(ctx, id);
    return item && isOpen(ctx, item.documentType) ? item : undefined;
  } catch (error) {
    if (error instanceof Error && UNREADABLE.test(error.message))
      return undefined;
    throw error;
  }
}

/**
 * The records of the space that a history names besides its own, such as a
 * lead's organisation: whoever asks can only link to a record that is listed.
 */
async function alsoNamed(
  ctx: AssistantContext,
  text: string,
  nodes: ReadonlyMap<string, string>,
  own: string,
): Promise<RecordFacts[]> {
  const ids = [...nodes].flatMap(([id, type]) =>
    id !== own && isOpen(ctx, type) && text.includes(id) ? [id] : [],
  );
  const items = await Promise.all(ids.map((id) => openItem(ctx, id)));
  return items.flatMap((item) => (item ? [toFacts(item)] : []));
}

interface Result {
  isError?: boolean;
  content: { text: string }[];
  structuredContent?: unknown;
}

/** A tool of the app's own chat, run once for a bot. */
async function run(
  name: string,
  args: Record<string, unknown>,
  ctx: AssistantContext,
) {
  let records: RecordFacts[];
  let operations: OperationLike[] = [];
  let nameFor: (address: string) => string | undefined = () => undefined;
  let named: (text: string) => Promise<RecordFacts[]> = () =>
    Promise.resolve([]);

  if (name === RECORD_HISTORY_TOOL) {
    const nodes = typesById(await nodesOf(ctx));
    const id = typeof args.documentId === "string" ? args.documentId : "";
    const type = nodes.get(id);
    if (!type || !isOpen(ctx, type))
      return {
        text: "That isn't the id of a record you can read here.",
        documents: [],
      };
    const item = await openItem(ctx, id);
    if (!item)
      return {
        text: "That isn't the id of a record you can read here.",
        documents: [],
      };
    const one = toFacts(item);
    records = [one];
    named = (text) => alsoNamed(ctx, text, nodes, one.documentId);
    // Read before the tool runs, since it asks for names one by one.
    operations = await operationsOf(
      ctx,
      one.documentId,
      Math.max(0, one.revision - MOST_CHANGES),
      MOST_CHANGES,
    );
    const settingsId = [...nodes].find(([, t]) => t === SETTINGS)?.[0];
    nameFor = await namesFor(ctx, operations, settingsId);
  } else {
    records = await recordsOf(ctx);
  }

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
  const { isError, content, structuredContent } = redactToolResult(
    args,
    await tool.callback(args, ctx),
  ) as Result;
  const text = isError ? content[0].text : JSON.stringify(structuredContent);
  return {
    text,
    documents: [...records, ...(await named(text))].flatMap(
      ({ documentId: id, title }) => (text.includes(id) ? [{ id, title }] : []),
    ),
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
  "Only people do these, in Power BD: add or change funding opportunities' own details, proposals, markets, the playbook and the investor list; rename a record; approve or send anything; answer a decision; decide go or no-go; share a record. If somebody asks for one, say so. Nothing in Power BD sends invitations or messages: never say that somebody was told.",
  "Use the team's words: lead, funding opportunity, organisation, next step, owner, market; not document, operation or id.",
].join("\n\n");

export const assistant = {
  version: 1,
  editors: ["power-bd"],
  types: [
    "powerbd/lead",
    "powerbd/opportunity",
    "powerbd/contact",
    "powerbd/settings",
  ],
  name: "Power BD",
  about:
    "What was added or changed lately and who changed a record; what is slipping, what the calendar shows, win rates, forecasts and how a market is sized.",
  instructions: INSTRUCTIONS,
  tools: bdHistoryTools(
    {
      space: never,
      records: never,
      operations: never,
      nameFor: () => undefined,
    },
    "",
  ).map(({ name, inputSchema }) => ({
    name,
    description: DESCRIPTIONS[name],
    parameters: z.toJSONSchema(z.object(inputSchema)),
    reads: true,
    run: (args: Record<string, unknown>, ctx: AssistantContext) =>
      run(name, args, ctx),
  })),
  /** What a bot may offer to change; each only where an administrator turned it on. */
  changes: CHANGES,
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
