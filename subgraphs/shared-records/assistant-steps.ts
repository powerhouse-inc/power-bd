/**
 * What a change does to the space, step by step: tried out on a copy when it is
 * planned, and carried out once somebody let it happen. A refused action
 * doesn't fail on a Switchboard, so what became of each is read back.
 */
import { createHash } from "node:crypto";
import { Contact } from "document-models/contact";
import { Decision } from "document-models/decision";
import { Lead } from "document-models/lead";
import { Opportunity } from "document-models/opportunity";
import { deriveDocumentId, headNewDocument } from "document-model";
import { redactToolResult } from "../../editors/power-bd/kit/chat/redact.js";
import {
  topFolderId,
  type FolderName,
} from "../../editors/power-bd/kit/drive-plan.js";
import {
  deleteVerdict,
  deleteWords,
  linksTo,
} from "../../editors/power-bd/kit/record-delete/index.js";
import { plainError } from "../../editors/power-bd/kit/plain-words/plain-error.js";
import { plainRefusal } from "../../editors/power-bd/kit/plain-words/refusal.js";
import { recordTitle } from "../../editors/power-bd/kit/record-name/index.js";
import {
  openShare,
  sharesOf,
  type Share,
} from "../../editors/power-bd/kit/share/share.js";
import {
  brief,
  difference,
  type Kind,
  type Names,
  type States,
} from "./assistant-facts.js";
import {
  itemOf,
  nodesOf,
  operationsOf,
  SETTINGS,
  spaceOf,
  typesById,
  type AssistantContext,
  type Item,
  type Node,
  type Space,
} from "./assistant-records.js";

export interface Action {
  type: string;
  input: Record<string, unknown>;
}
export type Step =
  | { act: "add"; as: string; type: Kind; name: string; actions: Action[] }
  | {
      act: "change";
      id: string;
      type: Kind;
      revision: number;
      actions: Action[];
    }
  | { act: "delete"; id: string; revision: number };

/** All that carrying a change out needs, as JSON. */
export interface Todo {
  change: string;
  /** When it was planned: part of what a new record's id is made from. */
  at: string;
  steps: Step[];
  /** What the record still lacks after it, for the answer; older plans have none. */
  open?: string;
}

export interface ChangeContext extends AssistantContext {
  /** A mutation on this Switchboard in the name of the bot's owner. */
  change(
    subgraph: string | null,
    mutation: string,
    variables?: Record<string, unknown>,
  ): Promise<Record<string, unknown>>;
  by: { bot: string; owner: string; asker: string; decided: string };
  changeId: string;
}

const MODELS = {
  "powerbd/lead": Lead,
  "powerbd/opportunity": Opportunity,
  "powerbd/contact": Contact,
  "powerbd/decision": Decision,
};
/** Each model has the same shape around a state of its own; the lead's stands for all. */
const modelOf = (type: Kind) => MODELS[type] as unknown as typeof Lead;
export const NOUNS: Record<Kind, string> = {
  "powerbd/lead": "lead",
  "powerbd/opportunity": "funding opportunity",
  "powerbd/contact": "organisation",
  "powerbd/decision": "decision",
};
const FOLDERS: Record<Kind, FolderName> = {
  "powerbd/lead": "Leads",
  "powerbd/opportunity": "Opportunities",
  "powerbd/contact": "Organisations",
  "powerbd/decision": "Decisions",
};

/**
 * All that a bot's change is made of. What only people do isn't in it (see
 * kit/chat/people-only.ts), and neither is anything that adds or removes a
 * confidential item: an AI never sees those, so it can't know what it does.
 */
const ACTIONS = new Set([
  "SET_LEAD_DETAILS",
  "SET_OWNER",
  "SET_LEAD_SOURCE",
  "SET_EXPECTED_CLOSE",
  "SET_LEAD_STATUS",
  "PARK_LEAD",
  "UNPARK_LEAD",
  "SET_OPPORTUNITY_STATUS",
  "ADD_NEXT_STEP",
  "UPDATE_NEXT_STEP",
  "COMPLETE_NEXT_STEP",
  "ADD_INTERACTION",
  "UPDATE_INTERACTION",
  "SET_INTERACTION_OUTCOME",
  "LINK_CONTACT",
  "ADD_REFERENCE",
  "SET_PROFILE",
  "ARCHIVE_CONTACT",
  "ADD_PERSON",
  "SET_QUESTION",
  "SET_DECISION_OWNER",
  "SET_DECIDE_BY",
  "WITHDRAW_DECISION",
]);

// ---- What is only known when it happens ----------------------------------------

/** Stands for the time at which it happens. */
export const NOW = "{now}";
/** Stands for the id of something new, by a name of its own within the change. */
export const fresh = (as: string) => `{new:${as}}`;

/** Where the model has a text by whoever wrote it, but no field for who that was: the text ends with it. */
const SIGNED = ["summary", "context", "notes"];
export const isSigned = ({ input }: Action) =>
  SIGNED.some((field) => typeof input[field] === "string");
const signatureOf = ({ bot, asker, decided }: ChangeContext["by"]) =>
  asker === decided
    ? `(Written by the bot ${bot} for ${asker}.)`
    : `(Written by the bot ${bot}. ${asker} asked for it, ${decided} agreed.)`;

/** An id that is the same however often one change is carried out. */
function idFrom(changeId: string, name: string): string {
  const hex = createHash("sha256").update(`${changeId}/${name}`).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

interface Filling {
  now: string;
  id: (as: string) => string;
  signature?: string;
}
const filled = (action: Action, { now, id, signature }: Filling): Action => ({
  type: action.type,
  input: Object.fromEntries(
    Object.entries(action.input).map(([field, value]) => {
      if (value === NOW) return [field, now];
      const as =
        typeof value === "string"
          ? /^\{new:([a-z]+)\}$/.exec(value)?.[1]
          : undefined;
      if (as) return [field, id(as)];
      return [
        field,
        signature && SIGNED.includes(field) && typeof value === "string"
          ? `${value}\n${signature}`
          : value,
      ];
    }),
  ),
});
const forPlan = (now: string): Filling => ({ now, id: (as) => `new-${as}` });

// ---- Trying it out ------------------------------------------------------------

export const globalOf = <K extends Kind>(_type: K, item: Pick<Item, "state">) =>
  (item.state as { global: States[K] }).global;
export const emptyOf = <K extends Kind>(type: K) =>
  globalOf(type, MODELS[type].utils.createDocument());

/** What the record says with these actions made, by the model's own rules. The first one refused is thrown, as its sentence. */
function after<K extends Kind>(
  type: K,
  state: States[K],
  actions: readonly Action[],
): States[K] {
  const model = modelOf(type);
  let document = model.utils.createDocument({ global: state as LeadGlobal });
  for (const [index, { type: name, input }] of actions.entries()) {
    if (!ACTIONS.has(name)) throw new Error("A bot can't make this change.");
    const action = {
      id: String(index),
      type: name,
      input,
      scope: "global",
      timestampUtcMs: new Date(0).toISOString(),
    };
    document = model.reducer(document, action);
    const { error } = document.operations.global.at(-1) ?? {};
    if (error) throw new Error(sentence(error));
  }
  return document.state.global as unknown as States[K];
}
type LeadGlobal = States["powerbd/lead"];

/** A reason as the models give it. One that lists fields is for programs. */
const sentence = (error: string) =>
  error.trim().startsWith("[")
    ? "Power BD doesn't take one of these values."
    : plainRefusal(error);

/** A record that a change is being planned for: each action is tried out as it is added. */
export class Draft<K extends Kind> {
  readonly actions: Action[] = [];
  state: States[K];

  constructor(
    readonly type: K,
    readonly before: States[K],
    private readonly now: string,
  ) {
    this.state = before;
  }

  do(type: string, input: Record<string, unknown>): void {
    const action = { type, input };
    this.state = after(this.type, this.state, [
      filled(action, forPlan(this.now)),
    ]);
    this.actions.push(action);
  }
}
/** What a draft calls something new. */
export const draftId = forPlan("").id;

export const revisionOf = (item: Item) =>
  item.revisionsList.find(({ scope }) => scope === "global")?.revision ?? 0;
export const titleOf = (item: Pick<Item, "documentType" | "state" | "name">) =>
  recordTitle(item.documentType, item.state) ?? (item.name || "Untitled");

// ---- Shared by link ------------------------------------------------------------

/** Whether people outside the team see the record by a link, which shows it as it is at any moment. */
export function isShared({ all, now }: Space, id: string): boolean {
  const shares = all
    .filter(({ header }) => header.documentType === SETTINGS)
    .flatMap(({ state }) =>
      sharesOf((state as { global?: { shares?: Share[] } }).global),
    );
  return openShare(shares, id, now) !== undefined;
}

/** What can be turned on to happen without a click must never reach people outside the team. */
export function keepInside(space: Space, steps: readonly Step[]): void {
  for (const step of steps)
    if (step.act === "change" && isShared(space, step.id))
      throw new Error(
        `“${titleOf(space.record(step.id))}” is shared by link with people outside the team, who would see this at once. Change it on its page, or stop sharing it first.`,
      );
}

// ---- Deleting -----------------------------------------------------------------

/**
 * Why a record stays, or null when it may go: the record page's rule. What it
 * names is only what the bot may read; a link from any other record, or from a
 * confidential item, still counts, but isn't told apart.
 */
export function deleteRefusal(space: Space, id: string): string | null {
  const item = space.record(id);
  const record = space.all.find(({ header }) => header.id === id);
  const verdict = record && deleteVerdict(record, space.all, space.now);
  if (!verdict)
    return "The settings, the playbook and the investor list are never deleted.";
  if (verdict.may || verdict.why !== "linked")
    return deleteWords(item.documentType, verdict).refusal;
  const open = space.all
    .filter(({ header }) => space.isOpen(header.documentType))
    .map((one) => ({ ...one, state: redactToolResult({}, one.state) }));
  const links = linksTo(record, open);
  const hidden = verdict.links.length - links.length;
  const others =
    hidden > 0
      ? [
          {
            id: "",
            name: "",
            noun:
              hidden > 1
                ? `${hidden} records that a bot can't see`
                : "record that a bot can't see",
          },
        ]
      : [];
  return deleteWords(item.documentType, {
    ...verdict,
    links: [...links, ...others],
  }).refusal;
}

// ---- Carrying it out ----------------------------------------------------------

const CREATE = `mutation Add($document: JSONObject!, $driveId: String!) {
  createDocument(document: $document, parentIdOrSlug: $driveId) { id }
}`;
const EXECUTE = `mutation Change($id: String!, $actions: [ActionInput!]!) {
  execute(documentIdOrSlug: $id, actions: $actions) { id }
}`;
const DELETE = `mutation Delete($id: String!) { deleteDocument(idOrSlug: $id) }`;
const DEFAULTS = `query Defaults($driveId: String!, $type: String!) {
  createDefaults(parentIdOrSlug: $driveId, documentType: $type) { signaturePolicy protocolVersions }
}`;

/**
 * Makes one change, then looks whether it is there, also when the answer was an
 * error: a change that took too long may have been made all the same.
 */
async function made(
  change: Promise<unknown>,
  missing: () => Promise<string | null>,
): Promise<void> {
  const error: unknown = await change.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  let why: string | null;
  try {
    why = await missing();
  } catch (cause) {
    throw new Error(
      "Nobody can say whether this happened: Power BD couldn't be read afterwards. Look at the record before you try again.",
      { cause },
    );
  }
  if (why) throw new Error(why, { cause: error });
}
const NOT_TAKEN = "Power BD didn't accept it.";

async function execute(
  ctx: ChangeContext,
  id: string,
  revision: number,
  name: string,
  actions: readonly Action[],
): Promise<void> {
  if (actions.length === 0) return;
  const start = Date.now();
  const sent = actions.map((action, index) => ({
    ...action,
    id: idFrom(ctx.changeId, `${name}/${index}`),
    scope: "global",
    // Actions are applied in the order of their times.
    timestampUtcMs: new Date(start + index).toISOString(),
  }));
  await made(ctx.change(null, EXECUTE, { id, actions: sent }), async () => {
    const stored = await operationsOf(ctx, id, revision, sent.length + 50);
    for (const { id: actionId } of sent) {
      const operation = stored.find(({ action }) => action.id === actionId);
      if (!operation) return NOT_TAKEN;
      if (operation.error) return sentence(operation.error);
    }
    return null;
  });
}

/** An empty record with an id that is the same however often the change is carried out. */
async function emptyDocument(
  ctx: ChangeContext,
  { as, type, name }: Extract<Step, { act: "add" }>,
  at: string,
) {
  const { createDefaults } = await ctx.ask(null, DEFAULTS, {
    driveId: ctx.driveId,
    type,
  });
  const { signaturePolicy, protocolVersions } = createDefaults as {
    signaturePolicy: "legacy" | "v2-required";
    protocolVersions: Record<string, number>;
  };
  const nonce = idFrom(ctx.changeId, as);
  const document = headNewDocument(
    modelOf(type) as unknown as Parameters<typeof headNewDocument>[0],
    { name, id: nonce },
    signaturePolicy,
    protocolVersions,
  );
  if (signaturePolicy === "legacy") return document;
  // The id is made from the header, so what the header holds has to be the same, too.
  const versions = document.header.protocolVersions ?? {};
  const id = deriveDocumentId({
    documentType: type,
    createdAtUtcIso: at,
    nonce,
    protocolVersions: versions,
  });
  const header = {
    ...document.header,
    id,
    createdAtUtcIso: at,
    lastModifiedAtUtcIso: at,
    sig: { ...document.header.sig, nonce },
  };
  return { ...document, header };
}

async function add(
  ctx: ChangeContext,
  step: Extract<Step, { act: "add" }>,
  at: string,
  known: (id: string) => void,
  filling: Filling,
) {
  const document = await emptyDocument(ctx, step, at);
  const { id } = document.header;
  known(id);
  let nodesAfterCreate: Node[] = [];
  const isThere = async () => {
    nodesAfterCreate = await nodesOf(ctx);
    return typesById(nodesAfterCreate).has(id) ? null : NOT_TAKEN;
  };
  await made(
    ctx.change(null, CREATE, { document, driveId: ctx.driveId }),
    isThere,
  );
  const folder = topFolderId(nodesAfterCreate, FOLDERS[step.type]);
  if (folder) {
    const move = {
      type: "MOVE_NODE",
      input: { srcFolder: id, targetParentFolder: folder },
      scope: "global",
    };
    const actions = [
      {
        ...move,
        id: idFrom(ctx.changeId, `${step.as}/folder`),
        timestampUtcMs: new Date().toISOString(),
      },
    ];
    // In the wrong folder it is still there, and the app shows it in its place.
    await ctx
      .change(null, EXECUTE, { id: ctx.driveId, actions })
      .catch(() => undefined);
  }
  await execute(
    ctx,
    id,
    0,
    step.as,
    step.actions.map((action) => filled(action, filling)),
  ).catch((error: unknown) => {
    const why = plainError(error, "save this change");
    throw new Error(
      `The ${NOUNS[step.type]} “${brief(step.name)}” was added, but it is still empty: somebody has to fill it in or delete it in Power BD. ${why}`,
      {
        cause: error,
      },
    );
  });
  return { id, title: step.name };
}

const NO_NAMES: Names = {
  person: (address) => address,
  title: (id) => id,
  personAt: (_, id) => id,
};

export async function carryOut(
  todo: Todo,
  careful: boolean,
  ctx: ChangeContext,
): Promise<{ text: string; documents: { id: string; title: string }[] }> {
  const space = await spaceOf(ctx);
  const ids = new Map<string, string>();
  const filling: Filling = {
    now: space.now,
    id: (as) => ids.get(as) ?? idFrom(ctx.changeId, as),
    signature: signatureOf(ctx.by),
  };
  // Everything is checked before anything is done.
  if (!careful) keepInside(space, todo.steps);
  for (const step of todo.steps) {
    if (step.act === "add") {
      if (!space.isOpen(step.type))
        throw new Error(
          `This bot isn't let into this kind of record any more: ${NOUNS[step.type]}.`,
        );
      after(
        step.type,
        emptyOf(step.type),
        step.actions.map((action) => filled(action, filling)),
      );
      continue;
    }
    const item = space.record(step.id);
    if (revisionOf(item) !== step.revision)
      throw new Error(
        `“${brief(titleOf(item))}” was changed since this was shown. Nothing was done.`,
      );
    const refusal =
      step.act === "delete" ? deleteRefusal(space, step.id) : null;
    if (refusal) throw new Error(refusal);
    if (step.act === "change")
      after(
        step.type,
        globalOf(step.type, item),
        step.actions.map((action) => filled(action, filling)),
      );
  }

  const done: string[] = [];
  const documents: { id: string; title: string }[] = [];
  for (const step of todo.steps) {
    try {
      if (step.act === "add") {
        documents.push(
          await add(ctx, step, todo.at, (id) => ids.set(step.as, id), filling),
        );
        done.push(`The ${NOUNS[step.type]} “${brief(step.name)}” was added.`);
        continue;
      }
      const item = space.record(step.id);
      const title = titleOf(item);
      if (step.act === "delete") {
        const isGone = async () =>
          typesById(await nodesOf(ctx)).has(step.id) ? NOT_TAKEN : null;
        await made(ctx.change(null, DELETE, { id: step.id }), isGone);
        done.push(`“${brief(title)}” was deleted.`);
        continue;
      }
      await execute(
        ctx,
        step.id,
        step.revision,
        step.id,
        step.actions.map((action) => filled(action, filling)),
      );
      documents.push({ id: step.id, title });
      done.push(await whatChanged(ctx, step, item, title));
    } catch (error) {
      if (done.length === 0) throw error;
      const why = plainError(error, "save this change");
      throw new Error(
        `Only a part was done. ${done.join(" ")} The rest wasn't: ${why}`,
        { cause: error },
      );
    }
  }
  if (todo.open) done.push(`Still open: ${todo.open}`);
  return { text: done.join(" "), documents };
}

/** Told from the record as it is afterwards, not from what was asked for. */
async function whatChanged(
  ctx: ChangeContext,
  { type }: Extract<Step, { act: "change" }>,
  item: Item,
  title: string,
) {
  const now = await itemOf(ctx, item.id);
  if (!now)
    throw new Error("That isn't a record of Power BD that this bot can read.");
  const lines = difference(
    type,
    globalOf(type, item),
    globalOf(type, now),
    NO_NAMES,
  );
  const labels = [...new Set(lines.map(({ label }) => label.toLowerCase()))];
  return `The ${NOUNS[type]} “${brief(title)}” was changed: ${labels.join(", ")}.`;
}
