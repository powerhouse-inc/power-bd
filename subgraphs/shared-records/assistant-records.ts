/**
 * How the offer to other apps' AI (assistant.ts, assistant-changes.ts) reads
 * the space: through the `ask` it was given, with the access of the person the
 * AI answers for.
 */
import type { OperationLike } from "../../editors/power-bd/kit/chat/history.js";
import type { RecordLike } from "../../editors/power-bd/kit/record-delete/index.js";
import {
  memberName,
  type MemberLike,
} from "../../editors/power-bd/kit/settings/settings.js";

export interface AssistantContext {
  driveId: string;
  /** The types of records the bot was let into; null for all. */
  types: readonly string[] | null;
  now: number;
  /** A query to a subgraph by name, or to the Switchboard's own documents (null). Rejects on any error. */
  ask(
    subgraph: string | null,
    query: string,
    variables?: Record<string, unknown>,
  ): Promise<Record<string, unknown>>;
  /** What the asking app calls these people, by lowercase address. */
  names(addresses: readonly string[]): Promise<ReadonlyMap<string, string>>;
}

export const SETTINGS = "powerbd/settings";
/** Records read in one request; a space holds hundreds. */
const MOST_RECORDS = 5000;

export interface Item {
  id: string;
  documentType: string;
  name: string | null;
  createdAtUtcIso: string;
  lastModifiedAtUtcIso: string;
  revisionsList: { scope: string; revision: number }[];
  state: unknown;
}

const ALL_ITEMS = `query Records($driveId: String!) {
  findDocuments(search: { parentId: $driveId }, paging: { limit: ${MOST_RECORDS} }) {
    items { id documentType name createdAtUtcIso lastModifiedAtUtcIso revisionsList { scope revision } state }
  }
}`;
export const allItemsOf = async (ctx: AssistantContext): Promise<Item[]> => {
  const { findDocuments } = await ctx.ask(null, ALL_ITEMS, {
    driveId: ctx.driveId,
  });
  return (findDocuments as { items: Item[] }).items;
};

const ONE_ITEM = `query Record($id: String!) {
  documentIncomingRelationshipEdges(targetIdOrSlug: $id, relationshipType: "child") {
    items { sourceId }
  }
  document(idOrSlug: $id) {
    document { id documentType name createdAtUtcIso lastModifiedAtUtcIso revisionsList { scope revision } state }
  }
}`;
/**
 * One record of the space, or undefined. The Switchboard must say that it lies
 * in this drive: the drive's own list is written by its members, who could name
 * a record of another space, which only the person asking may read.
 */
export const itemOf = async (
  ctx: AssistantContext,
  id: string,
): Promise<Item | undefined> => {
  const { document, documentIncomingRelationshipEdges: edges } = await ctx.ask(
    null,
    ONE_ITEM,
    { id },
  );
  const { items: parents } = edges as { items: { sourceId: string }[] };
  if (!parents.some(({ sourceId }) => sourceId === ctx.driveId))
    return undefined;
  return (document as { document?: Item | null } | null)?.document ?? undefined;
};

export interface Node {
  id: string;
  name: string;
  kind: string;
  documentType?: string;
  parentFolder?: string | null;
}

/** The space's folders and records. */
export async function nodesOf(ctx: AssistantContext): Promise<Node[]> {
  const { document } = await ctx.ask(
    null,
    `query Space($id: String!) { document(idOrSlug: $id) { document { state } } }`,
    { id: ctx.driveId },
  );
  const { state } = (
    document as { document: { state: { global: { nodes: Node[] } } } }
  ).document;
  return state.global.nodes;
}

/** The records the space still holds, with their types; the Switchboard also finds ones that were removed from it. */
export const typesById = (nodes: readonly Node[]): Map<string, string> =>
  new Map(
    nodes.flatMap(({ id, kind, documentType }) =>
      kind === "file" && documentType ? [[id, documentType] as const] : [],
    ),
  );

/** Whether the bot was let into this type of record. The settings are never one of them. */
export const isOpen = (ctx: AssistantContext, type: string): boolean =>
  type.startsWith("powerbd/") &&
  type !== SETTINGS &&
  (ctx.types?.includes(type) ?? true);

/** One of a record's changes as it is stored, with why it was refused, if it was. */
export type Stored = OperationLike & {
  error?: string | null;
  action: { id: string };
};

export async function operationsOf(
  ctx: AssistantContext,
  id: string,
  since: number,
  most: number,
): Promise<Stored[]> {
  const { document } = await ctx.ask(
    null,
    `query History($id: String!, $since: Int) {
      document(idOrSlug: $id) {
        document {
          operations(filter: { scopes: ["global"], sinceRevision: $since }, paging: { limit: ${most} }) {
            items { index timestampUtcMs error action { id type input context { signer { user { address } app { name } } } } }
          }
        }
      }
    }`,
    { id, since },
  );
  return (document as { document: { operations: { items: Stored[] } } })
    .document.operations.items;
}

const settingsOf = (items: readonly Item[]) =>
  items.map(
    ({ state }) =>
      (
        state as {
          global?: { teamMembers?: MemberLike[]; timeZone?: string | null };
        }
      ).global ?? {},
  );

/** The space as a change needs it: read once for a plan, and again when it is carried out. */
export interface Space {
  driveId: string;
  now: string;
  /** The team's time zone. */
  zone: string;
  nodes: readonly Node[];
  /** The records that the bot was let into. */
  records: readonly Item[];
  /** All records, the settings included, for the app's own rules. Nothing of the others may be told. */
  all: readonly RecordLike[];
  isOpen: (type: string) => boolean;
  /** A record that the bot was let into, or a plain sentence why not. */
  record: (id: string) => Item;
  /** The address of a team member who can be given work. */
  member: (name: string) => string;
  personName: (address: string) => string;
}

const ADDRESS = /^0x[0-9a-f]{40}$/i;
const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

export async function spaceOf(ctx: AssistantContext): Promise<Space> {
  const [nodes, all] = await Promise.all([nodesOf(ctx), allItemsOf(ctx)]);
  const types = typesById(nodes);
  const items = all.filter(
    ({ id, documentType }) =>
      types.has(id) && documentType.startsWith("powerbd/"),
  );
  const settings = settingsOf(
    items.filter(({ documentType }) => documentType === SETTINGS),
  );
  const team = settings.flatMap(({ teamMembers }) => teamMembers ?? []);
  const inChat = await ctx.names(
    team.map(({ address }) => address.toLowerCase()),
  );
  const records = items.filter(({ documentType }) => isOpen(ctx, documentType));
  return {
    driveId: ctx.driveId,
    now: new Date(ctx.now).toISOString(),
    zone: settings.map(({ timeZone }) => timeZone).find(Boolean) ?? "UTC",
    nodes,
    records,
    all: items.map(({ id, documentType, name, state }) => ({
      header: { id, documentType, name: name ?? "" },
      state,
    })),
    isOpen: (type) => isOpen(ctx, type),
    record: (id) => {
      const found = records.find((record) => record.id === id);
      if (!found)
        throw new Error(
          "That isn't a record of Power BD that this bot can read.",
        );
      return found;
    },
    member: (name) => {
      const active = team.filter((member) => member.active);
      if (ADDRESS.test(name)) {
        const member = active.find(({ address }) => same(address, name));
        if (member) return member.address;
      }
      const called = (member: MemberLike) => [
        member.name,
        inChat.get(member.address.toLowerCase()) ?? member.name,
      ];
      const whole = active.filter((member) =>
        called(member).some((one) => same(one, name)),
      );
      const found =
        whole.length > 0
          ? whole
          : active.filter((member) =>
              called(member).some((one) => same(one.split(/\s+/)[0], name)),
            );
      if (found.length === 1) return found[0].address;
      throw new Error(
        found.length > 1
          ? `More than one person on the team is called ${name}. Give the full name.`
          : `Nobody on the team is called ${name}. People are added to the team in Power BD's Settings.`,
      );
    },
    personName: (address) =>
      memberName(team, address)?.trim() ||
      inChat.get(address.toLowerCase()) ||
      "Someone not on the team",
  };
}
