/**
 * What Power BD offers a bot of another app to change: a few kinds that people
 * understand and turn on one by one. `plan` reads, works out all of it and says
 * it in the words of the app's pages; `run` carries out exactly that.
 *
 * The rules are the pages' own: the status moves of the boards, what the models
 * refuse, and which records are never deleted. What only people do (approve,
 * send, answer a decision, decide go or no-go, share) isn't offered.
 */
import { VOCABULARY } from "../../design-system/vocabulary.js";
import { isClosed } from "../../editors/power-bd/kit/funding/index.js";
import { localTime, zonedInstant } from "../../editors/power-bd/kit/overview/time.js";
import { leadMoveCard, leadStatusMove, opportunityMoveCard, type MoveOutcome } from "../../editors/power-bd/kit/overview-view/move.js";
import { opportunityStatusMove } from "../../editors/power-bd/kit/overview-view/status-moves.js";
import { deleteWords } from "../../editors/power-bd/kit/record-delete/index.js";
import { brief, dayText, difference, type Kind, type Line, type Names, type States } from "./assistant-facts.js";
import { spaceOf, type AssistantContext, type Item, type Space } from "./assistant-records.js";
import {
  carryOut,
  deleteRefusal,
  Draft,
  draftId,
  emptyOf,
  fresh,
  globalOf,
  isShared,
  isSigned,
  keepInside,
  NOUNS,
  NOW,
  revisionOf,
  titleOf,
  type ChangeContext,
  type Step,
  type Todo,
} from "./assistant-steps.js";

export interface Plan {
  title: string;
  lines: Line[];
  touches: string[];
  basis: string;
  todo: Todo;
}

// ---- What the AI gives ----------------------------------------------------------

type Property = { type: "string"; description: string; enum?: string[] } | { type: "boolean"; description: string };
const text = (description: string): Property => ({ type: "string", description });
const oneOf = (values: readonly string[], description: string): Property => ({ type: "string", description, enum: [...values] });
const yes = (description: string): Property => ({ type: "boolean", description });

/** Longer than anything a page's fields are for, and short enough to be shown whole. */
const MOST_TEXT = 1500;
const EMPTY = "none";
const words = (name: string) => name.replaceAll("_", " ");
const stored = (day: string) => `${day}T00:00:00.000Z`;

/** What the AI gave, which can be anything. */
class Given {
  constructor(
    private readonly args: Record<string, unknown>,
    private readonly properties: Record<string, Property>,
  ) {
    const unknown = Object.keys(args).find((name) => !(name in properties));
    if (unknown) throw new Error(`There is no “${words(unknown)}” to give here.`);
  }

  text(name: string): string | undefined {
    const value = this.args[name];
    if (value === undefined || value === null) return undefined;
    if (typeof value !== "string") throw new Error(`Give “${words(name)}” as text.`);
    const trimmed = value.trim();
    if (trimmed.length > MOST_TEXT) throw new Error(`“${words(name)}” is too long: up to ${MOST_TEXT} letters.`);
    const property = this.properties[name];
    if (trimmed && "enum" in property && property.enum && !property.enum.includes(trimmed))
      throw new Error(`“${words(name)}” is one of these: ${property.enum.join(", ")}.`);
    return trimmed || undefined;
  }

  needed(name: string, missing: string): string {
    const value = this.text(name);
    if (!value) throw new Error(missing);
    return value;
  }

  /** A text, or null when it is to be cleared. */
  orNone(name: string): string | null | undefined {
    const value = this.text(name);
    return value?.toLowerCase() === EMPTY ? null : value;
  }

  /** A day as the records keep it, or null when it is to be cleared. */
  day(name: string): string | null | undefined {
    const value = this.orNone(name);
    if (!value) return value;
    const time = /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(stored(value)) : Number.NaN;
    if (Number.isNaN(time) || new Date(time).toISOString() !== stored(value))
      throw new Error(`“${value}” isn't a day. Give it as year-month-day, like 2027-01-08.`);
    return stored(value);
  }

  yes(name: string): boolean | undefined {
    const value = this.args[name];
    if (value === undefined || value === null) return undefined;
    if (typeof value !== "boolean") throw new Error(`Give “${words(name)}” as true or false.`);
    return value;
  }

  has(...names: string[]): boolean {
    return names.some((name) => (typeof this.args[name] === "boolean" ? true : this.text(name) !== undefined));
  }
}

// ---- What a change is made of -----------------------------------------------------

const noun = (type: string) => (NOUNS as Partial<Record<string, string>>)[type] ?? "record";
const withArticle = (type: string) => (/^[aeiou]/.test(noun(type)) ? `an ${noun(type)}` : `a ${noun(type)}`);
const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
const isKind = (type: string): type is Kind => type in NOUNS;
const isOf = <K extends Kind>(draft: Draft<Kind>, type: K): draft is Draft<K> & Draft<Kind> => draft.type === type;

/** The records a change adds or updates, in the order it does so. */
class Work {
  readonly added: { as: string; name: string; draft: Draft<Kind> }[] = [];
  readonly changed: { item: Item; draft: Draft<Kind> }[] = [];

  /** See `Names.dayOnly`. */
  dayOnly?: string;

  constructor(readonly space: Space) {}

  add<K extends Kind>(as: string, type: K, name: string): Draft<K> {
    if (!this.space.isOpen(type)) throw new Error(`This bot isn't let into this kind of record: ${noun(type)}.`);
    const draft = new Draft(type, emptyOf(type), this.space.now);
    this.added.push({ as, name, draft });
    return draft;
  }

  change(id: string, types: readonly Kind[]): Draft<Kind> {
    const item = this.space.record(id);
    const type = item.documentType;
    if (!isKind(type) || !types.includes(type))
      throw new Error(`“${brief(titleOf(item))}” isn't ${types.map(withArticle).join(" or ")}. This is only for those.`);
    const known = this.changed.find((one) => one.item.id === id);
    if (known) return known.draft;
    const draft = new Draft<Kind>(type, globalOf(type, item), this.space.now);
    this.changed.push({ item, draft });
    return draft;
  }

  get names(): Names {
    const people = (id: string) => {
      const added = this.added.find(({ as }) => draftId(as) === id)?.draft;
      const draft = added ?? this.changed.find(({ item }) => item.id === id)?.draft;
      const state = draft?.state ?? (this.space.records.find((one) => one.id === id)?.state as { global: unknown } | undefined)?.global;
      return (state as Partial<States["powerbd/contact"]> | undefined)?.people ?? [];
    };
    return {
      person: this.space.personName,
      dayOnly: this.dayOnly,
      title: (id) => {
        const added = this.added.find(({ as }) => draftId(as) === id);
        if (added) return `${added.name} (new)`;
        const item = this.space.records.find((one) => one.id === id);
        return item ? titleOf(item) : "one that this bot can't see";
      },
      personAt: (contactId, personId) => people(contactId).find(({ id }) => id === personId)?.name ?? "a person this bot can't see",
    };
  }

  /**
   * `main` is what it is about; the lines of any other record say which one they are of.
   * `overdue` is open too, but comes with time alone, so only the answer says it:
   * a card that says something else when somebody clicks isn't carried out.
   */
  plan(change: string, title: string, main: Kind, open: readonly string[] = [], overdue: readonly string[] = []): Plan {
    const lines = [...this.added, ...this.changed].flatMap(({ draft }) => {
      const isNew = this.added.some((one) => one.draft === draft);
      const own = difference(draft.type, isNew ? null : draft.before, draft.state, this.names);
      return draft.type === main ? own : own.map((line) => ({ ...line, label: `${capital(noun(draft.type))}: ${line.label.toLowerCase()}` }));
    });
    const changed = this.changed.filter(({ draft }) => draft.actions.length > 0);
    if (lines.length === 0) throw new Error("Nothing would change: it says so already.");
    if ([...this.added, ...changed].some(({ draft }) => draft.actions.some(isSigned)))
      lines.push({ label: "Written by", after: "The text ends with the bot's name, who asked for it and who agreed." });
    if (open.length > 0) lines.push({ label: "Still open after this", after: `${open.join("; ")}.` });
    const still = [...open, ...overdue].join("; ");
    const steps: Step[] = [
      ...this.added.map(({ as, name, draft }) => ({ act: "add" as const, as, type: draft.type, name, actions: draft.actions })),
      ...changed.map(({ item, draft }) => ({
        act: "change" as const,
        id: item.id,
        type: draft.type,
        revision: revisionOf(item),
        actions: draft.actions,
      })),
    ];
    return {
      title: short(title),
      lines,
      touches: [...(this.added.length > 0 ? [this.space.driveId] : []), ...changed.map(({ item }) => item.id)],
      basis: basisOf(changed.map(({ item }) => item)),
      todo: { change, at: this.space.now, steps, ...(still && { open: `${still}.` }) },
    };
  }
}

/** The records' revisions. The space's own isn't part of it: whatever anybody adds there would undo each open proposal. */
const basisOf = (items: readonly Item[]) => items.map((item) => `${item.id}@${revisionOf(item)}`).join(" ") || "new";
const short = (title: string) => (title.length > 120 ? `${title.slice(0, 118)}…”` : title);

const SHARED = "People outside the team see this record by a link. They see this change at once.";

// ---- Parts that several kinds share ---------------------------------------------------

type Related = Draft<"powerbd/lead"> | Draft<"powerbd/opportunity">;
const RELATED: readonly Kind[] = ["powerbd/lead", "powerbd/opportunity"];

/** Next steps and talks belong on what is still open, as in the app's "Log what happened". */
function related(draft: Draft<Kind>, what: string): Related {
  if (!isOf(draft, "powerbd/lead") && !isOf(draft, "powerbd/opportunity"))
    throw new Error(`${capital(withArticle(draft.type))} has no ${what}. Leads and funding opportunities do.`);
  const { status, name } = draft.state;
  if (status === "WON" || status === "LOST" || isClosed(status)) throw new Error(`“${brief(name ?? "It")}” is closed, so it gets no new ${what}.`);
  return draft;
}

function addNextStep(draft: Related, given: Given, { member }: Space): void {
  const step = given.text("next_step");
  if (!step) {
    if (given.has("next_step_due", "next_step_owner")) throw new Error("Say what the next step is.");
    return;
  }
  const doer = given.orNone("next_step_owner");
  draft.do("ADD_NEXT_STEP", {
    id: fresh("step"),
    text: step,
    owner: doer ? member(doer) : doer === null ? null : (draft.state.owner ?? null),
    dueDate: given.day("next_step_due") ?? null,
  });
}
/** What a card and an answer say that a record lacks: the pages leave it blank, and the Overview calls it slipping. */
const without = (what: string, ...lacks: (string | false)[]) => {
  const missing = lacks.filter(Boolean);
  return missing.length > 0 ? [`${what} has no ${missing.join(", no ")}`] : [];
};
const lacksNextStep = ({ state }: Related) => state.nextSteps.every(({ doneAt }) => doneAt);

const NEXT_STEP = {
  next_step: text("A next step to add: what has to be done, as somebody said it."),
  next_step_due: text("The day the next step is due, like 2027-01-08."),
  next_step_owner: text("Who does the next step: the name of somebody on the team. Without it, whoever owns the record."),
};

/** An organisation by its id or name; one with a new name is added along with it. */
function organisationFor(work: Work, idOrName: string): { id: string; draft: Draft<"powerbd/contact"> | null } {
  const { space } = work;
  const byId = space.records.find(({ id }) => id === idOrName);
  if (byId) {
    if (byId.documentType !== "powerbd/contact") throw new Error(`“${titleOf(byId)}” isn't an organisation.`);
    return { id: byId.id, draft: null };
  }
  if (/^d\d+$|^[\w-]{30,}$/.test(idOrName)) throw new Error("That isn't an organisation that this bot can read.");
  if (!space.isOpen("powerbd/contact")) throw new Error("This bot isn't let into organisations, so it can't name one or add one.");
  const named = organisationsNamed(space, idOrName);
  if (named.length > 1) throw new Error(`There is more than one organisation called “${idOrName}”. Say which one by its id.`);
  if (named.length === 1) return { id: named[0].id, draft: null };
  const draft = work.add("organisation", "powerbd/contact", idOrName);
  draft.do("SET_PROFILE", { name: idOrName });
  return { id: fresh("organisation"), draft };
}
const organisationsNamed = (space: Space, name: string) =>
  space.records.filter(
    (item) => item.documentType === "powerbd/contact" && titleOf(item).toLowerCase() === name.trim().toLowerCase(),
  );

const PERSON = {
  person_name: text("A person at the organisation to add."),
  person_role: text("What this person does there."),
  person_email: text("This person's email address."),
  person_phone: text("This person's phone number."),
};
function addPerson(draft: Draft<"powerbd/contact">, given: Given): void {
  const name = given.text("person_name");
  if (!name) {
    if (given.has("person_role", "person_email", "person_phone")) throw new Error("Say the person's name.");
    return;
  }
  if (personNamed(draft, name)) throw new Error(`${name} is already one of the people at “${draft.state.name}”.`);
  draft.do("ADD_PERSON", {
    id: fresh("person"),
    name,
    role: given.text("person_role"),
    email: given.text("person_email"),
    phone: given.text("person_phone"),
  });
}
const personNamed = ({ state }: Draft<"powerbd/contact">, name: string | undefined) =>
  state.people.find((person) => person.name.toLowerCase() === name?.toLowerCase());

/** Moves a lead or a funding opportunity by the rules of the app's boards. */
function move(draft: Related, status: string, reason: string | undefined): void {
  const terms = draft.type === "powerbd/lead" ? VOCABULARY.leadStatus : VOCABULARY.opportunityStatus;
  if (!terms.some(({ value }) => value === status))
    throw new Error(`${capital(withArticle(draft.type))} has no such status. It has: ${terms.map(({ label }) => label).join(", ")}.`);
  const outcome: MoveOutcome =
    draft.type === "powerbd/lead"
      ? leadStatusMove(leadMoveCard(draft.state), status as States["powerbd/lead"]["status"])
      : opportunityStatusMove(
          opportunityMoveCard(draft.state),
          status as States["powerbd/opportunity"]["status"],
        );
  if (outcome.kind === "stay") return;
  if (outcome.kind === "refused" || outcome.kind === "decision") throw new Error(`${outcome.why}.`);
  if (outcome.kind === "choose") throw new Error("This has to be chosen on the record's page.");
  const { option } = outcome;
  if (option.reason && !reason) throw new Error(option.ask ?? "Say why.");
  if (option.act === "PARK_LEAD") draft.do("PARK_LEAD", { reason, parkedAt: NOW });
  else if (option.act === "UNPARK_LEAD") draft.do("UNPARK_LEAD", {});
  else draft.do(draft.type === "powerbd/lead" ? "SET_LEAD_STATUS" : "SET_OPPORTUNITY_STATUS", { status, reason, changedAt: NOW });
}

// ---- The kinds ------------------------------------------------------------------------

interface ChangeKind {
  name: string;
  label: string;
  about: string;
  description: string;
  properties: Record<string, Property>;
  required: string[];
  careful: boolean;
  plan: (given: Given, work: Work, change: string) => Plan;
}

const values = (list: readonly { value: string }[]) => list.map(({ value }) => value);
const NOT_CONFIDENTIAL = "Everybody in the space and every AI can read it, so put nothing confidential in it: people add that on the record themselves.";

const addLead: ChangeKind = {
  name: "add_lead",
  label: "Add a lead",
  about: "Adds a lead with its organisation, a person there, an owner and a next step.",
  description:
    "Add a lead: a customer, partner, exchange or investor that the team talks to or wants to. Look first whether there is one already. A lead is whole with an organisation, an owner and a next step with its day: ask for those that nobody gave, in one go, and leave out what they don't know. Without an owner or a next step it stands among what needs attention. It starts at To contact: if they talked already, note that with note_talk and move it on with update_record once it is there. Outreach messages, angles, a proposal and a person's role in the deal are added on its page.",
  properties: {
    name: text("What the lead is about, such as “Pilot with Kelvar Institute”."),
    kind: oneOf(values(VOCABULARY.relationshipKind).filter((value) => value !== "FUNDING"), "What kind of relationship it is."),
    organisation: text("Who it is with: the id of an organisation, or its name. One that isn't there yet is added."),
    owner: text("Who on the team owns it, by name. Ask; whoever writes to you isn't it by itself."),
    came_from: oneOf(values(VOCABULARY.leadSource), "How it came about, if somebody said so."),
    came_from_detail: text("Which event, person or campaign."),
    expected_close: text("The day we expect to close it, like 2027-03-31."),
    ...PERSON,
    ...NEXT_STEP,
  },
  required: ["name", "kind"],
  careful: false,
  plan: (given, work, change) => {
    const { space } = work;
    const name = given.needed("name", "Say what to call the lead.");
    const kind = given.needed("kind", "Say what kind of relationship it is: sales, partnership, exchange or investor.");
    const idOrName = given.text("organisation");
    if (!idOrName && given.has("person_name")) throw new Error("Say at which organisation this person is.");
    const organisation = idOrName ? organisationFor(work, idOrName) : null;
    let personId: string | undefined;
    if (organisation && given.has(...Object.keys(PERSON))) {
      const contact = organisation.draft ?? (work.change(organisation.id, ["powerbd/contact"]) as Draft<"powerbd/contact">);
      const there = personNamed(contact, given.text("person_name"));
      if (!there || given.has("person_email", "person_phone")) addPerson(contact, given);
      personId = there?.id ?? fresh("person");
    }
    const lead = work.add("lead", "powerbd/lead", name);
    lead.do("SET_LEAD_DETAILS", { name, kind, ...(organisation && { organisationId: organisation.id }) });
    const owner = given.text("owner");
    if (owner) lead.do("SET_OWNER", { owner: space.member(owner) });
    if (given.has("came_from", "came_from_detail"))
      lead.do("SET_LEAD_SOURCE", { source: given.text("came_from"), sourceDetail: given.text("came_from_detail") });
    const close = given.day("expected_close");
    if (close) lead.do("SET_EXPECTED_CLOSE", { expectedCloseDate: close });
    if (organisation && personId)
      lead.do("LINK_CONTACT", { id: fresh("link"), contactId: organisation.id, personId, role: given.text("person_role") });
    addNextStep(lead, given, space);
    const { state } = lead;
    const open = [
      ...without("the lead", !state.organisationId && "organisation", !state.owner && "owner", lacksNextStep(lead) && "next step"),
      ...without("its next step", state.nextSteps.some(({ dueDate }) => !dueDate) && "day by which it is due"),
    ];
    return work.plan(change, `Add the lead “${name}”`, "powerbd/lead", open);
  },
};

const addContact: ChangeKind = {
  name: "add_contact",
  label: "Add an organisation or a person",
  about: "Adds an organisation, or a person to one that is there already.",
  description:
    "Add an organisation with its details and a person there, or add a person to an organisation that is there already. Look first whether it is there, also under another spelling. Take addresses and numbers only as somebody gave them. This doesn't make a lead of it, nor link the person to one: add_lead does both, and for a lead that is there somebody links them on its page. To correct what an organisation says, update the record instead.",
  properties: {
    organisation: text("The name of the new organisation; or, to add a person to one that is there, its id or name."),
    website: text("Of a new organisation: its website."),
    email: text("Of a new organisation: its email address."),
    phone: text("Of a new organisation: its phone number."),
    notes: text(`Of a new organisation: what the team should know about them. ${NOT_CONFIDENTIAL}`),
    ...PERSON,
  },
  required: ["organisation"],
  careful: false,
  plan: (given, work, change) => {
    const idOrName = given.needed("organisation", "Say which organisation.");
    const { id, draft } = organisationFor(work, idOrName);
    const details = ["website", "email", "phone", "notes"].flatMap((field) => {
      const value = given.text(field);
      return value ? [[field, value] as const] : [];
    });
    if (draft) {
      if (details.length > 0) draft.do("SET_PROFILE", Object.fromEntries(details));
      addPerson(draft, given);
      return work.plan(change, `Add the organisation “${idOrName}”`, "powerbd/contact");
    }
    const title = titleOf(work.space.record(id));
    if (details.length > 0 || !given.text("person_name")) throw new Error(`There is an organisation called “${title}” already.`);
    addPerson(work.change(id, ["powerbd/contact"]) as Draft<"powerbd/contact">, given);
    return work.plan(change, `Add ${given.text("person_name")} to “${title}”`, "powerbd/contact");
  },
};

const noteTalk: ChangeKind = {
  name: "note_talk",
  label: "Note a talk or plan a meeting",
  about: "Writes a meeting, call, email or message into a record's history, with a next step if there is one.",
  description:
    "Write down what was talked about with somebody: into the history of an open lead or funding opportunity, with how it went and the next step. Or plan a meeting that is still to come. If the talk was a meeting that the record has as SCHEDULED, give that one as meeting: a second entry would leave it standing as not recorded. Ask who of the team took part and what comes next if nobody said so. Noting a talk doesn't move the lead: propose its new status with update_record afterwards (IN_TOUCH after a first talk, MEETING_SET, MET). Nobody is invited or told by any of this.",
  properties: {
    record: text("The id of the lead or funding opportunity."),
    kind: oneOf(["MEETING", "CALL", "EMAIL", "MESSAGE"], "What it was."),
    summary: text(`What was said and with whom, in a line or two; for a planned meeting, what it is about. ${NOT_CONFIDENTIAL}`),
    meeting: text("The id or the text of a meeting that the record has as SCHEDULED, to say how it went, to move it (planned with a new day and time), or that it was cancelled."),
    cancelled: yes("With meeting: true when it doesn't take place. The summary says why."),
    day: text("The day it was or will be, like 2027-01-08. Give it for today too. Not needed for a planned meeting that took place when it was planned."),
    time: text("The time on that day in the team's time zone, like 14:30. A planned meeting needs it."),
    planned: yes("True for a meeting that is still to come."),
    team: text("Who of the team took part or will: names, with commas between them."),
    outcome: oneOf(values(VOCABULARY.interactionOutcome), "How it went, only if somebody said so."),
    ...NEXT_STEP,
  },
  required: ["record", "kind", "summary"],
  careful: false,
  plan: (given, work, change) => {
    const { space } = work;
    const draft = related(work.change(given.needed("record", "Say on which lead or funding opportunity."), RELATED), "talks");
    const kind = given.needed("kind", "Say what it was: a meeting, a call, an email or a message.");
    const summary = given.needed("summary", "Say what happened, in a line.");
    const planned = given.yes("planned") ?? false;
    const outcome = given.text("outcome");
    if (planned && kind !== "MEETING") throw new Error("Only a meeting can be planned here. For anything else, add a next step.");
    if (planned && outcome) throw new Error("A planned meeting has no outcome yet.");
    const day = given.day("day")?.slice(0, 10);
    const time = given.text("time");
    if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error(`“${time}” isn't a time. Give it like 14:30.`);
    if (planned && !(day && time)) throw new Error("Say on which day and at what time the meeting is.");
    const meeting = given.text("meeting");
    const cancelled = given.yes("cancelled") ?? false;
    if (cancelled && (!meeting || planned || outcome)) throw new Error("Say which planned meeting is cancelled, and nothing about how it went.");
    if (meeting && kind !== "MEETING") throw new Error("Only a meeting is planned, so say MEETING.");
    const scheduled = meeting ? scheduledIn(draft, meeting) : null;
    const now = localTime(space.now, space.zone);
    const was = scheduled?.at ? localTime(scheduled.at, space.zone).day : null;
    // Cancelled, or held on the day it was planned for: it keeps its time, unless somebody says another.
    const keeps = scheduled?.at && (cancelled || (!time && (!day || day === was))) ? scheduled.at : null;
    const on = day ?? was ?? now.day;
    // A day alone: at noon, so that it is that day for everybody who looks at it.
    const at = keeps ?? zonedInstant(on, time ?? (on === now.day ? now.time : "12:00"), space.zone);
    if (!keeps && !time) work.dayOnly = at;
    if (!cancelled && planned !== at > space.now)
      throw new Error(planned ? "That is in the past, so it can't be planned any more." : "That is still to come. Only a meeting can be planned.");
    const team = (given.text("team") ?? "").split(",").flatMap((name) => (name.trim() ? [space.member(name.trim())] : []));
    const id = scheduled?.id ?? fresh("talk");
    if (scheduled)
      draft.do("UPDATE_INTERACTION", {
        id,
        status: cancelled ? "CANCELLED" : planned ? "SCHEDULED" : "HELD",
        at,
        summary: below(scheduled.summary, summary),
        ...(team.length > 0 && { teamMembers: [...new Set(team)] }),
      });
    else
      draft.do("ADD_INTERACTION", {
        id,
        kind,
        status: planned ? "SCHEDULED" : "HELD",
        at,
        timeZone: space.zone,
        summary,
        teamMembers: [...new Set(team)],
      });
    if (outcome) draft.do("SET_INTERACTION_OUTCOME", { id, outcome });
    addNextStep(draft, given, space);
    const title = titleOf(work.changed[0].item);
    const says = scheduled
      ? `${cancelled ? "Cancel" : planned ? "Move" : "Note how it went:"} the meeting for “${title}”`
      : planned
        ? `Plan a meeting for “${title}”`
        : `Note a talk on “${title}”`;
    return work.plan(change, says, draft.type, openAfterTalk(draft, { planned, cancelled, isOther: !scheduled }), notRecorded(draft, space));
  },
};

/** A meeting that the record still has as planned, by its id or its text. */
function scheduledIn({ state }: Related, wanted: string) {
  const all = state.interactions.filter(({ status }) => status === "SCHEDULED");
  const found = all.filter(({ id, summary }) => id === wanted || summary?.trim().toLowerCase() === wanted.toLowerCase());
  if (found.length === 1) return found[0];
  const are = all.map(({ id, summary, at }) => `“${brief(summary ?? "Meeting", 40)}” on ${dayText(at) ?? "an unknown day"} (${id})`).join(", ");
  throw new Error(`${found.length > 1 ? "More than one planned meeting says that. Give its id" : "There is no planned meeting like that"}. ${all.length > 0 ? `Planned are: ${are}.` : "None is planned."}`);
}

/** What a talk leaves to do: the app moves no lead by itself, and tells nobody. */
function openAfterTalk(draft: Related, { planned, cancelled, isOther }: { planned: boolean; cancelled: boolean; isOther: boolean }): string[] {
  const { interactions } = draft.state;
  const status = draft.type === "powerbd/lead" ? draft.state.status : null;
  const behind = planned ? ["TO_CONTACT", "IN_TOUCH"] : cancelled ? ["MEETING_SET"] : ["TO_CONTACT", "MEETING_SET"];
  return [
    ...(planned || cancelled ? ["nobody is invited or told by this"] : []),
    ...(isOther && interactions.at(-1)?.teamMembers.length === 0 ? ["it doesn't say who of the team takes part"] : []),
    ...(status && behind.includes(status) ? [`the lead still stands at “${VOCABULARY.leadStatus.find(({ value }) => value === status)?.label}”`] : []),
    ...(lacksNextStep(draft) ? ["there is no next step"] : []),
  ];
}

/** Planned meetings that are over, and of which nobody has said how they went. */
function notRecorded({ state }: Related, { now }: Space): string[] {
  const past = state.interactions.filter(({ status, at }) => status === "SCHEDULED" && at && at < now);
  const more = past.length - 1;
  return past.slice(0, 1).map(({ summary, at }) =>
    `the meeting “${brief(summary ?? "")}” of ${dayText(at)}${more > 0 ? ` and ${more} more` : ""} still ${more > 0 ? "stand" : "stands"} as planned, not as held`,
  );
}

/** The moves that can be taken back. All others are in LEAD_ENDS and CALL_ENDS, for which somebody always has to click. */
const LEAD_MOVES = ["TO_CONTACT", "IN_TOUCH", "MEETING_SET", "MET", "PROPOSAL", "PARKED"];
const CALL_MOVES = ["WATCHING", "TO_EVALUATE", "DECIDING"];

const updateRecord: ChangeKind = {
  name: "update_record",
  label: "Update a record",
  about: "Changes the status, owner, next steps, days or notes of a lead, a funding opportunity, an organisation or a decision.",
  description:
    "Change what an open record says: give the record's id and only what is to be different. Read the record first. Days, owners and reasons come from people or a record: ask, don't guess. When you park a lead, ask when to look at it again and add that as next_step with its day, or nobody is reminded. When a step is done, ask for the next one. Its name, its confidential items and what is already in its history can't be changed here.",
  properties: {
    record: text("The id of the lead, funding opportunity, organisation or decision."),
    status: oneOf(
      [...LEAD_MOVES, ...CALL_MOVES],
      `Of a lead: ${LEAD_MOVES.join(", ")}. Of a funding opportunity before the go decision: ${CALL_MOVES.join(", ")}. A lead past TO_CONTACT needs an owner and an organisation.`,
    ),
    reason: text("Why it is parked. Needed for PARKED."),
    owner: text("Who on the team owns it, by name; “none” for nobody."),
    organisation: text("Of a lead: who it is with, by the organisation's id or name."),
    expected_close: text("Of a lead: the day we expect to close it, like 2027-03-31; “none” to clear it."),
    decide_by: text("Of a funding opportunity or a decision: the day by which it must be decided; “none” to clear it."),
    step: text("Of a lead or funding opportunity: the id or the text of a next step that is there already, to change it or to mark it done."),
    step_done: yes("True marks the step as done."),
    next_step: text("What has to be done. Together with step it is that step's new text; alone it adds a next step."),
    next_step_due: text("The day the step is due, like 2027-01-08; “none” to clear it."),
    next_step_owner: text("Who does the step, by name; “none” for nobody. A new step gets the record's owner without it."),
    website: text("Of an organisation: its website; “none” to clear it."),
    email: text("Of an organisation: its email address; “none” to clear it."),
    phone: text("Of an organisation: its phone number; “none” to clear it."),
    archived: yes("Of an organisation: true puts it into the archive, false brings it back."),
    add_note: text(`Of an organisation or a decision: a text that is added at the end of its notes or context. ${NOT_CONFIDENTIAL}`),
  },
  required: ["record"],
  careful: false,
  plan: (given, work, change) => {
    const { space } = work;
    const draft = work.change(given.needed("record", "Say which record."), Object.keys(NOUNS) as Kind[]);
    const only = (fields: string[], ...types: Kind[]) => {
      const wrong = types.includes(draft.type) ? undefined : fields.find((field) => given.has(field));
      if (wrong) throw new Error(`${capital(withArticle(draft.type))} has no “${words(wrong)}”.`);
      return types.includes(draft.type) && given.has(...fields);
    };
    if (isOf(draft, "powerbd/decision") && draft.state.status !== "OPEN") throw new Error("This decision isn't open any more, so it stays as it is.");

    if (only(["organisation"], "powerbd/lead")) {
      const { id } = organisationFor(work, given.needed("organisation", "Say which organisation."));
      draft.do("SET_LEAD_DETAILS", { organisationId: id });
    }
    if (only(["owner"], "powerbd/lead", "powerbd/opportunity", "powerbd/decision")) {
      const name = given.orNone("owner");
      draft.do(draft.type === "powerbd/decision" ? "SET_DECISION_OWNER" : "SET_OWNER", { owner: name ? space.member(name) : null });
    }
    if (only(["expected_close"], "powerbd/lead")) draft.do("SET_EXPECTED_CLOSE", { expectedCloseDate: given.day("expected_close") });
    if (only(["decide_by"], "powerbd/opportunity", "powerbd/decision")) draft.do("SET_DECIDE_BY", { decideBy: given.day("decide_by") });
    if (only(["status"], ...RELATED)) move(draft as Related, given.needed("status", "Say which status."), given.text("reason"));
    else if (given.has("reason")) throw new Error("A reason goes with a status. Say which status.");

    if (only(["step", "step_done", "next_step", "next_step_due", "next_step_owner"], ...RELATED)) {
      const steps = related(draft, "next steps");
      if (given.has("step", "step_done")) changeStep(steps, given, space);
      else addNextStep(steps, given, space);
    }

    const profile = ["website", "email", "phone"].filter((field) => only([field], "powerbd/contact"));
    if (profile.length > 0) draft.do("SET_PROFILE", Object.fromEntries(profile.map((field) => [field, given.orNone(field)])));
    if (only(["archived"], "powerbd/contact") && isOf(draft, "powerbd/contact")) {
      const archived = given.yes("archived") ?? false;
      if (archived !== (draft.state.status === "ARCHIVED")) draft.do("ARCHIVE_CONTACT", { archived });
    }
    if (only(["add_note"], "powerbd/contact", "powerbd/decision")) {
      const added = given.needed("add_note", "Say what to add.");
      if (isOf(draft, "powerbd/contact")) draft.do("SET_PROFILE", { notes: below(draft.state.notes, added) });
      else if (isOf(draft, "powerbd/decision")) {
        const { question, context } = draft.state;
        draft.do("SET_QUESTION", { question: question ?? "", context: below(context, added) });
      }
    }
    return work.plan(change, `Update the ${noun(draft.type)} “${titleOf(work.changed[0].item)}”`, draft.type);
  },
};
const below = (old: string | null | undefined, added: string) => (old?.trim() ? `${old}\n\n${added}` : added);

/** Changes a step that is there, or marks it done. */
function changeStep(draft: Related, given: Given, { member }: Space): void {
  const wanted = given.needed("step", "Say which next step.");
  const open = draft.state.nextSteps.filter((step) => !step.doneAt);
  const found = open.filter((step) => step.id === wanted || step.text.trim().toLowerCase() === wanted.toLowerCase());
  if (found.length !== 1)
    throw new Error(
      `${found.length > 1 ? "More than one open next step says that" : "There is no open next step like that"}. ${open.length > 0 ? `Open are: ${open.map((step) => `“${brief(step.text, 40)}”`).join(", ")}.` : "None is open."}`,
    );
  const [{ id }] = found;
  if (given.has("next_step", "next_step_due", "next_step_owner")) {
    const doer = given.orNone("next_step_owner");
    draft.do("UPDATE_NEXT_STEP", {
      id,
      text: given.text("next_step"),
      owner: doer ? member(doer) : doer,
      dueDate: given.day("next_step_due"),
    });
  }
  if (given.yes("step_done")) draft.do("COMPLETE_NEXT_STEP", { id, doneAt: NOW });
}

const addDecision: ChangeKind = {
  name: "add_decision",
  label: "Put up a question for decision",
  about: "Adds an open company decision. Only people answer it, in Power BD.",
  description:
    "Add a question that the company has to decide, for a person to answer in Power BD. If a lead waits on it, give the lead's id, and it is linked there; that a funding opportunity waits on it, people say on its page. Ask who sees to it and by when: without a day nothing ever says that it is overdue. This never gives the answer, and nobody is told that the question is there.",
  properties: {
    question: text("What has to be decided, as a question."),
    context: text(`What one needs to know to decide it. ${NOT_CONFIDENTIAL}`),
    owner: text("Who on the team sees to it that it is decided, by name."),
    decide_by: text("The day by which it must be decided, like 2027-01-08."),
    lead: text("The id of the lead that waits on it."),
  },
  required: ["question"],
  careful: false,
  plan: (given, work, change) => {
    const question = given.needed("question", "Say what has to be decided.");
    const draft = work.add("decision", "powerbd/decision", question);
    draft.do("SET_QUESTION", { question, context: given.text("context") });
    const owner = given.text("owner");
    if (owner) draft.do("SET_DECISION_OWNER", { owner: work.space.member(owner) });
    const day = given.day("decide_by");
    if (day) draft.do("SET_DECIDE_BY", { decideBy: day });
    const lead = given.text("lead");
    if (lead)
      work
        .change(lead, ["powerbd/lead"])
        .do("ADD_REFERENCE", { id: fresh("reference"), kind: "DECISION", documentId: fresh("decision"), title: question });
    const open = without("the question", !owner && "owner", !day && "day by which it must be decided");
    return work.plan(change, `Put up for decision: “${question}”`, "powerbd/decision", open);
  },
};

const LEAD_ENDS = ["WON", "LOST"];
const CALL_ENDS = ["PREPARING", "SUBMITTED", "NEXT_STAGE", "AWARDED", "REJECTED", "WITHDRAWN"];

const finalStep: ChangeKind = {
  name: "close_record",
  label: "Close a record or take a final step",
  about: "Marks a lead won or lost, moves a funding opportunity on after the go decision, or withdraws a decision. It can't be taken back.",
  description:
    "Take a step that can't be taken back: close a lead as won or lost, move a funding opportunity on after the go decision or close it, or withdraw an open decision. Only when somebody asks for it. Go or no-go itself, and marking a submission, is for people in Power BD; SUBMITTED works only once somebody marked it. Ask for the reason, don't make one up.",
  properties: {
    record: text("The id of the lead, funding opportunity or decision."),
    status: oneOf(
      [...LEAD_ENDS, ...CALL_ENDS],
      `Of a lead: ${LEAD_ENDS.join(", ")}. Of a funding opportunity: ${CALL_ENDS.join(", ")}. Of a decision: WITHDRAWN.`,
    ),
    reason: text("Why. Needed for LOST, REJECTED and WITHDRAWN."),
  },
  required: ["record", "status"],
  careful: true,
  plan: (given, work, change) => {
    const draft = work.change(given.needed("record", "Say which record."), [...RELATED, "powerbd/decision"]);
    const status = given.needed("status", "Say which status.");
    const reason = given.text("reason");
    const { item } = work.changed[0];
    if (isOf(draft, "powerbd/decision")) {
      if (status !== "WITHDRAWN") throw new Error("A decision can only be withdrawn here. People answer it in Power BD.");
      if (!reason) throw new Error("Why is it withdrawn?");
      draft.do("WITHDRAW_DECISION", { reason });
    } else move(draft as Related, status, reason);
    const terms = [...VOCABULARY.leadStatus, ...VOCABULARY.opportunityStatus];
    const label = terms.find(({ value }) => value === status)?.label.toLowerCase() ?? status;
    const plan = work.plan(change, `Mark “${titleOf(item)}” as ${label}`, draft.type);
    plan.lines.push({ label: "Please note", after: "This can't be taken back. Nothing is deleted: the record keeps its history." });
    if (isShared(work.space, item.id)) plan.lines.push({ label: "Shared by link", after: SHARED });
    return plan;
  },
};

const count = (n: number, one: string, many = `${one}s`) => (n > 0 ? [`${n} ${n === 1 ? one : many}`] : []);

const deleteRecord: ChangeKind = {
  name: "delete_record",
  label: "Delete a record",
  about: "Deletes a lead, a funding opportunity, an organisation, a decision, a market or a proposal that was never sent, for good.",
  description:
    "Delete a record with its history, for everyone. Only when somebody asks for exactly that. Never the settings, the playbook, the investor list, a proposal once it was sent, or a record that others link to: close, park, withdraw or archive it instead, which keeps its history.",
  properties: { record: text("The id of the record.") },
  required: ["record"],
  careful: true,
  plan: (given, { space }, change) => {
    const item = space.record(given.needed("record", "Say which record."));
    const refusal = deleteRefusal(space, item.id);
    if (refusal) throw new Error(refusal);
    const { confirm } = deleteWords(item.documentType, { may: true });
    const what = DELETED[item.documentType] ?? "record";
    const { nextSteps, interactions, messages, people, confidentialItems } = (
      item.state as { global: Partial<Record<string, unknown[]>> }
    ).global;
    const goes = [
      ...count(nextSteps?.length ?? 0, "next step"),
      ...count(interactions?.length ?? 0, "entry in its history", "entries in its history"),
      ...count(messages?.length ?? 0, "message"),
      ...count(people?.length ?? 0, "person", "people"),
    ];
    const confidential = confidentialItems?.length ?? 0;
    return {
      title: short(`Delete the ${what} “${titleOf(item)}”`),
      lines: [
        { label: capital(what), after: titleOf(item) },
        ...(goes.length > 0 ? [{ label: "Deleted with it", after: goes.join(", ") }] : []),
        ...(confidential > 0
          ? [
              {
                label: "Confidential",
                after: `${count(confidential, "confidential item").join("")} would be deleted with it. No bot can read what is confidential, so look at the record before you agree.`,
              },
            ]
          : []),
        { label: "Please note", after: confirm },
      ],
      touches: [item.id, space.driveId],
      basis: basisOf([item]),
      todo: { change, at: space.now, steps: [{ act: "delete", id: item.id, revision: revisionOf(item) }] },
    };
  },
};
const DELETED: Record<string, string> = { ...NOUNS, "powerbd/proposal": "proposal", "powerbd/market": "market" };

const KINDS: readonly ChangeKind[] = [addLead, addContact, noteTalk, updateRecord, addDecision, finalStep, deleteRecord];

export const CHANGES = KINDS.map(({ name, label, about, description, properties, required, careful, plan }) => ({
  name,
  label,
  about,
  description,
  parameters: { type: "object", properties, required, additionalProperties: false },
  careful,
  plan: async (args: Record<string, unknown>, ctx: AssistantContext): Promise<Plan> => {
    const given = new Given(args, properties);
    const space = await spaceOf(ctx);
    const made = plan(given, new Work(space), name);
    if (!careful) keepInside(space, made.todo.steps);
    return made;
  },
  run: async (todo: unknown, ctx: ChangeContext) => {
    const planned = todo as Todo;
    // One kind's switch never lets another kind's change through.
    if (planned.change !== name) throw new Error("This was planned as another kind of change.");
    return carryOut(planned, careful, ctx);
  },
}));
