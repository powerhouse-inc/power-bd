/**
 * What a record says, line by line, in the words of its page. A change is shown
 * as the difference between what a record says now and what it says with the
 * change made, so nothing can happen that isn't shown.
 */
import type { ContactState } from "document-models/contact";
import type { DecisionState } from "document-models/decision";
import type { LeadState } from "document-models/lead";
import type { OpportunityState } from "document-models/opportunity";
import { VOCABULARY } from "../../design-system/vocabulary.js";
import { localTime } from "../../editors/power-bd/kit/overview/time.js";

/** The kinds of records that can be added or updated. Proposals, markets, the playbook and the investor list are left to their pages. */
export interface States {
  "powerbd/lead": LeadState;
  "powerbd/opportunity": OpportunityState;
  "powerbd/contact": ContactState;
  "powerbd/decision": DecisionState;
}
export type Kind = keyof States;

export interface Line {
  label: string;
  before?: string;
  after: string;
}

/** Names for what a record holds as ids and addresses. */
export interface Names {
  person: (address: string) => string;
  /** Another record's title; it says so when the bot may not read that one. */
  title: (id: string) => string;
  /** A person at an organisation. */
  personAt: (contactId: string, personId: string) => string;
  /**
   * The moment of a talk of which only the day was said. The card shows just
   * the day: the minute would be another one when somebody clicks, and a card
   * that says something else by then isn't carried out.
   */
  dayOnly?: string;
}

interface Fact {
  /** What stays the same when the text changes. */
  key: string;
  label: string;
  text: string | null;
}

/** The most that the card takes for one line. */
const MOST_LINE = 2000;

type Relationship = Pick<LeadState, "nextSteps" | "references"> & {
  interactions: OpportunityState["interactions"];
  contactLinks: OpportunityState["contactLinks"];
};

const word = (list: readonly { value: string; label: string }[], value: string | null | undefined) =>
  value ? (list.find((term) => term.value === value)?.label ?? value) : null;
const joined = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(" · ");

/** "Fri 8 Jan 2027" for a stored day. */
export const dayText = (value: string | null | undefined): string | null =>
  value
    ? new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
        .format(new Date(value))
        .replace(",", "")
    : null;

const dayIn = (value: string, timeZone: string) => dayText(localTime(value, timeZone).day);
const timeText = (value: string, timeZone: string) =>
  `${new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  })
    .format(new Date(value))
    .replace(",", "")} (${timeZone})`;

const status = (label: string | null, reason: string | null | undefined) => (label && reason ? `${label}: ${reason}` : label);

function relationship(state: Relationship, names: Names): Fact[] {
  return [
    ...state.nextSteps.map((step) => ({
      key: step.id,
      label: "Next step",
      text: joined(
        step.text,
        step.owner ? names.person(step.owner) : "nobody yet",
        step.dueDate ? `due ${dayText(step.dueDate)}` : "no due day",
        step.doneAt && "done",
      ),
    })),
    ...state.interactions.map((entry) => ({
      key: entry.id,
      label: "History",
      text: joined(
        word(VOCABULARY.interactionKind, entry.kind),
        word(VOCABULARY.interactionStatus, entry.status),
        entry.at && (entry.at === names.dayOnly ? dayIn : timeText)(entry.at, entry.timeZone ?? "UTC"),
        entry.teamMembers.length > 0 && `with ${entry.teamMembers.map(names.person).join(", ")}`,
        word(VOCABULARY.interactionOutcome, entry.outcome),
        entry.summary,
      ),
    })),
    ...state.contactLinks.map((link) => ({
      key: link.id,
      label: "People",
      text: joined(link.personId ? names.personAt(link.contactId, link.personId) : names.title(link.contactId), link.role),
    })),
    ...state.references.map((reference) => ({
      key: reference.id,
      label: reference.kind === "DECISION" ? "Waits on the decision" : "Linked",
      text: reference.title,
    })),
  ];
}

const owner = (address: string | null | undefined, names: Names): Fact => ({
  key: "owner",
  label: "Owner",
  text: address ? names.person(address) : null,
});
const fact = (label: string, text: string | null | undefined): Fact => ({ key: label, label, text: text || null });

const FACTS: { [K in Kind]: (state: States[K], names: Names) => Fact[] } = {
  "powerbd/lead": (lead, names) => [
    fact("Name", lead.name),
    fact("Kind", word(VOCABULARY.relationshipKind, lead.kind)),
    fact("Organisation", lead.organisationId && names.title(lead.organisationId)),
    owner(lead.owner, names),
    fact("Status", status(word(VOCABULARY.leadStatus, lead.status), lead.statusReason)),
    fact("Came from", joined(word(VOCABULARY.leadSource, lead.source), lead.sourceDetail)),
    fact("Expected close", dayText(lead.expectedCloseDate)),
    ...relationship(lead, names),
  ],
  "powerbd/opportunity": (call, names) => [
    fact("Name", call.name),
    fact("Funder", call.funderId && names.title(call.funderId)),
    owner(call.owner, names),
    fact("Status", status(word(VOCABULARY.opportunityStatus, call.status), call.statusReason)),
    fact("Decide by", dayText(call.decideBy)),
    ...relationship(call, names),
  ],
  "powerbd/contact": (contact) => [
    fact("Name", contact.name),
    fact("Status", contact.status === "ARCHIVED" ? "Archived" : "Active"),
    fact("Website", contact.website),
    fact("Email", contact.email),
    fact("Phone", contact.phone),
    fact("Notes", contact.notes),
    ...contact.people.map((person) => ({
      key: person.id,
      label: "People",
      text: joined(person.name, person.role, person.email, person.phone),
    })),
  ],
  "powerbd/decision": (decision, names) => [
    fact("Question", decision.question),
    fact("Status", status(word(VOCABULARY.decisionStatus, decision.status), decision.reason)),
    owner(decision.owner, names),
    fact("Decide by", dayText(decision.decideBy)),
    fact("Context", decision.context),
  ],
};

/** A name inside a sentence: an answer has 500 letters, a refusal 300, and what matters often comes after the name. */
export const brief = (name: string, most = 60) => (name.length > most ? `${name.slice(0, most - 1).trimEnd()}…` : name);
const cut = (text: string) => (text.length > MOST_LINE ? `${text.slice(0, MOST_LINE - 1)}…` : text);

/** What is different, before and after. A new record has no before. */
export function difference<K extends Kind>(type: K, before: States[K] | null, after: States[K], names: Names): Line[] {
  const was = new Map(before ? FACTS[type](before, names).map(({ key, text }) => [key, text]) : []);
  return FACTS[type](after, names).flatMap(({ key, label, text }): Line[] => {
    const old = was.get(key) ?? null;
    if (old === text) return [];
    // A long text that something is added to: only what is new, or it wouldn't fit.
    if (old && text?.startsWith(`${old}\n`)) return [{ label: `${label}, added at the end`, after: cut(text.slice(old.length).trim()) }];
    return [{ label, ...(old !== null && { before: cut(old) }), after: cut(text ?? "None") }];
  });
}
