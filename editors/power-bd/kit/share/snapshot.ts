import type { ContactState } from "document-models/contact";
import type { DecisionState } from "document-models/decision";
import type { InvestorListState } from "document-models/investor-list";
import type { LeadState } from "document-models/lead";
import type { MarketState } from "document-models/market";
import type { OpportunityState } from "document-models/opportunity";
import type { PlaybookState } from "document-models/playbook";
import type { ProposalState } from "document-models/proposal";
import { VOCABULARY } from "../../../../design-system/vocabulary.js";
import { formatMoney } from "../format/index.js";
import { CONDITION_KINDS, conditionSummary, STEP_KINDS } from "../funding/index.js";
import { somLabel, totalTiles } from "../market/index.js";
import type { DocBlock } from "../proposal-render/blocks.js";
import { proposalBlocks } from "../proposal-render/proposal-render.js";
import { SHAREABLE } from "./share.js";

/**
 * What a shared page shows of one record: everything the record holds, as its
 * own page shows it, the history, the linked notes' titles and the
 * confidential items included. A person who shares is told so first. Names
 * come from records of the same space; what other records say about this one
 * is not part of it.
 */
export type SharedRecord = {
  /** "Funding opportunity", "Proposal", … */
  kind: string;
  title: string;
  status: string | null;
  blocks: DocBlock[];
};

/** Another record of the same space, read for a name. */
export type Peer = { documentType: string; state: unknown };

export type Lookups = {
  /** The records `neededRecords` asked for, by id. */
  records: ReadonlyMap<string, Peer>;
  team: readonly { address: string; name: string }[];
  /** The team's time zone, for dates. */
  zone: string;
};

type Term = { value: string; label: string };
const label = (list: readonly Term[], value: string | null | undefined) => list.find((t) => t.value === value)?.label ?? null;
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const dayFmt = (iso: string, zone: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: zone }).format(new Date(iso));
const instant = (iso: string, zone: string) =>
  `${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone }).format(new Date(iso))} ${zone}`;
const heading = (text: string, level: 2 | 3 = 2): DocBlock => ({ kind: "heading", level, text });
const para = (text: string): DocBlock => ({ kind: "paragraph", text });
const list = (items: readonly string[]): DocBlock => ({ kind: "list", items: items.map((text) => [{ text }]) });
const fields = (rows: [string, string | null | undefined][]): DocBlock => ({
  kind: "fields",
  rows: rows.filter((r): r is [string, string] => Boolean(r[1]?.trim())).map(([l, value]) => ({ label: l, value })),
});
const table = (header: string[], rows: string[][], opt: { numeric?: number[]; codes?: number[] } = {}): DocBlock => ({
  kind: "table",
  header,
  rows: rows.map((cells) => ({ cells })),
  numeric: opt.numeric ?? [],
  codes: opt.codes,
});
/** A section only when it has something in it. */
const section = (title: string, ...blocks: (DocBlock | null)[]): DocBlock[] => {
  const kept = blocks.filter((b): b is DocBlock => b !== null);
  return kept.length > 0 ? [heading(title), ...kept] : [];
};

const REFERENCE_KINDS: Record<string, string> = {
  RESEARCH: "Research",
  NOTE: "Note",
  SOURCE: "Source",
  COMPARABLE: "Comparable",
  OPPORTUNITY: "Funding opportunity",
  LEAD: "Lead",
  DECISION: "Decision",
  OTHER: "Other",
};

type ContactLike = { name?: string | null; people?: { id: string; name: string }[] };
const contactOf = (l: Lookups, id: string | null | undefined): ContactLike | null => {
  const peer = id ? l.records.get(id) : undefined;
  return peer?.documentType === "powerbd/contact" ? (peer.state as ContactLike) : null;
};
const orgName = (l: Lookups, id: string | null | undefined): string | null => contactOf(l, id)?.name?.trim() || null;
const member = (l: Lookups, address: string | null | undefined): string | null =>
  address ? (l.team.find((m) => m.address.toLowerCase() === address.toLowerCase())?.name ?? `${address.slice(0, 6)}…${address.slice(-4)}`) : null;
/** "Nia Okoro (Larkspur Commons)" for a person at an organisation; the organisation alone when no person is named. */
const personAt = (l: Lookups, contactId: string, personId: string | null | undefined): string => {
  const contact = contactOf(l, contactId);
  const org = contact?.name?.trim() || "An organisation";
  const name = contact?.people?.find((p) => p.id === personId)?.name;
  return name ? `${name} (${org})` : org;
};
const question = (l: Lookups, id: string | null | undefined): string => {
  const peer = id ? l.records.get(id) : undefined;
  return (peer?.documentType === "powerbd/decision" ? (peer.state as DecisionState).question?.trim() : null) || "A company decision";
};

/* ---- Parts several kinds share ------------------------------------------------ */

/** What a lead and a funding opportunity both keep about a relationship. */
type Relationship = {
  nextSteps: readonly { text: string; owner?: string | null; dueDate?: string | null; doneAt?: string | null }[];
  interactions: readonly {
    at?: string | null;
    timeZone?: string | null;
    kind: string;
    status: string;
    outcome?: string | null;
    summary?: string | null;
    people: readonly { contactId: string; personId: string }[];
    teamMembers: readonly string[];
    notesSource?: { title: string } | null;
  }[];
  contactLinks: readonly { contactId: string; personId?: string | null; role?: string | null }[];
  references: readonly { title: string; kind: string }[];
  confidentialItems: readonly { text: string; subjectContactId?: string | null; addedBy: string; addedAt: string }[];
};

function nextSteps(s: Relationship, l: Lookups): DocBlock[] {
  return section(
    "Next steps",
    s.nextSteps.length === 0
      ? null
      : list(
          s.nextSteps.map((n) =>
            [
              n.text,
              member(l, n.owner),
              n.dueDate ? `by ${dayFmt(n.dueDate, "UTC")}` : null,
              n.doneAt ? `done ${dayFmt(n.doneAt, l.zone)}` : null,
            ]
              .filter(Boolean)
              .join(" · "),
          ),
        ),
  );
}

function history(s: Relationship, l: Lookups): DocBlock[] {
  return section(
    "History",
    s.interactions.length === 0
      ? null
      : table(
          ["When", "What", "With", "Summary"],
          [...s.interactions]
            .sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""))
            .map((i) => [
              i.at ? instant(i.at, i.timeZone || l.zone) : "No time set",
              [label(VOCABULARY.interactionKind, i.kind) ?? "Other", label(VOCABULARY.interactionStatus, i.status), label(VOCABULARY.interactionOutcome, i.outcome)]
                .filter(Boolean)
                .join(", "),
              [...i.people.map((p) => personAt(l, p.contactId, p.personId)), ...i.teamMembers.map((a) => member(l, a) ?? "")].filter(Boolean).join("; "),
              [i.summary, i.notesSource ? `Notes: ${i.notesSource.title}` : null].filter(Boolean).join(" "),
            ]),
        ),
  );
}

function people(s: Relationship, l: Lookups): DocBlock[] {
  return section(
    "People",
    s.contactLinks.length === 0 ? null : table(["Who", "Role"], s.contactLinks.map((c) => [personAt(l, c.contactId, c.personId), c.role ?? ""])),
  );
}

const linkedNotes = (references: Relationship["references"]): DocBlock[] =>
  section("Linked notes", references.length === 0 ? null : list(references.map((r) => `${r.title} (${REFERENCE_KINDS[r.kind] ?? "Other"})`)));

function confidential(s: Relationship, l: Lookups): DocBlock[] {
  return section(
    "Confidential",
    s.confidentialItems.length === 0
      ? null
      : list(
          s.confidentialItems.map((c) =>
            [c.text, c.subjectContactId ? `about ${orgName(l, c.subjectContactId) ?? "an organisation"}` : null, `added by ${member(l, c.addedBy)} on ${dayFmt(c.addedAt, l.zone)}`]
              .filter(Boolean)
              .join(" · "),
          ),
        ),
  );
}

const relationshipIds = (s: Relationship): (string | null | undefined)[] => [
  ...s.contactLinks.map((c) => c.contactId),
  ...s.interactions.flatMap((i) => i.people.map((p) => p.contactId)),
  ...s.confidentialItems.map((c) => c.subjectContactId),
];

/** The other records a page needs a name from; asked again once those are read, for the ones they point at. */
export function neededRecords(documentType: string, state: unknown, known: ReadonlyMap<string, Peer> = new Map()): string[] {
  const ids: (string | null | undefined)[] = [];
  if (documentType === "powerbd/opportunity") {
    const s = state as OpportunityState;
    ids.push(s.funderId, s.coordinatorId, s.blocked?.decisionId, ...s.partners.map((p) => p.organisationId), ...s.conditions.flatMap((c) => c.decisionIds), ...relationshipIds(s));
  } else if (documentType === "powerbd/lead") {
    const s = state as LeadState;
    ids.push(s.organisationId, ...s.messages.map((m) => m.recipient?.contactId), ...relationshipIds(s));
  } else if (documentType === "powerbd/proposal") {
    const s = state as ProposalState;
    ids.push(s.leadId, s.recipient?.contactId);
    const lead = s.leadId ? known.get(s.leadId) : undefined;
    if (lead?.documentType === "powerbd/lead") ids.push((lead.state as { organisationId?: string | null }).organisationId);
  } else if (documentType === "powerbd/market") {
    const s = state as MarketState;
    ids.push(...s.players.map((p) => p.organisationId), ...s.segments.flatMap((g) => g.organisationIds));
  }
  return [...new Set(ids.filter((id): id is string => Boolean(id)))];
}

/* ---- One page per kind ---------------------------------------------------------- */

function opportunity(s: OpportunityState, l: Lookups): SharedRecord {
  const blocks: DocBlock[] = [
    fields([
      ["Funder", orgName(l, s.funderId)],
      ["Programme", s.programme?.title],
      ["Round", s.roundLabel],
      ["Round opened", s.roundOpenedAt ? dayFmt(s.roundOpenedAt, l.zone) : null],
      ["Amount", s.amount == null ? null : formatMoney(s.amount, s.currency)],
      ["Instrument", label(VOCABULARY.instrument, s.instrument)],
      ["Funding rate", s.fundingRate == null ? null : `${s.fundingRate}%`],
      ["Deadline", s.rolling ? "Rolling: applications are taken at any time" : null],
      ["Where to apply", s.whereToApply],
      ["Fit", label(VOCABULARY.fit, s.fit)],
      ["Fit reasoning", s.fitReasoning?.title],
      ["Owner", member(l, s.owner)],
      ["Decide by", s.decideBy ? dayFmt(s.decideBy, "UTC") : null],
      ["Expected opening", s.expectedOpening ? dayFmt(s.expectedOpening, "UTC") : null],
      ["Why it stands as it does", s.statusReason],
      ["Blocked", s.blocked ? [s.blocked.text, s.blocked.decisionId ? `Waits on: ${question(l, s.blocked.decisionId)}` : null].filter(Boolean).join(" ") || "Yes" : null],
    ]),
  ];
  if (s.goNoGoDecisions.length > 0)
    blocks.push(
      heading("Go or no-go"),
      list(
        s.goNoGoDecisions.map((g) =>
          [
            g.decision === "GO" ? "Go" : "No-go",
            g.reason,
            `decided by ${member(l, g.decidedBy)} on ${dayFmt(g.decidedAt, l.zone)}`,
            g.attemptsLeft == null ? null : `${g.attemptsLeft} attempts left then`,
          ]
            .filter(Boolean)
            .join(" · "),
        ),
      ),
    );
  if (s.conditions.length > 0) {
    const sum = conditionSummary(s.conditions);
    blocks.push(
      heading("Can we apply?"),
      para(`${sum.met} of ${sum.total} conditions met.`),
      table(
        ["Condition", "State", "Relies on", "Where it says so", "Checked"],
        s.conditions.map((c) => [
          `${c.text} (${CONDITION_KINDS.find(([v]) => v === c.kind)?.[1] ?? "Other"})`,
          label(VOCABULARY.conditionState, c.state) ?? "Unknown",
          [...c.decisionIds.map((id) => question(l, id)), ...c.factNotes.map((n) => n.title)].join("; "),
          c.source,
          dayFmt(c.checkedAt, l.zone),
        ]),
        { codes: [4] },
      ),
    );
  }
  const stepLabel = (id: string | null | undefined) => s.steps.find((st) => st.id === id)?.label ?? "";
  if (s.steps.length > 0)
    blocks.push(
      heading("By when?"),
      table(
        ["Step", "Our time", "The funder's time", "Where it says so"],
        [...s.steps]
          .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
          .map((st) => [
            `${st.label} (${STEP_KINDS.find(([v]) => v === st.kind)?.[1] ?? "Other"})${st.targeted ? ". We aim for this." : ""}`,
            instant(st.at, l.zone),
            st.timeZone === l.zone ? "Same time" : instant(st.at, st.timeZone),
            st.source,
          ]),
      ),
    );
  if (s.attemptLimit || s.applyingEntity)
    blocks.push(
      heading("Attempts"),
      fields([
        ["Limit", s.attemptLimit ? `At most ${s.attemptLimit.max} ${s.attemptLimit.max === 1 ? "application" : "applications"}` : null],
        ["A withdrawn application", s.attemptLimit ? (s.attemptLimit.withdrawnCounts ? "Counts as an attempt" : "Does not count") : null],
        ["Where it says so", s.attemptLimit?.source],
        ["Applying entity", s.applyingEntity?.title],
      ]),
    );
  if (s.submissions.length > 0)
    blocks.push(
      heading("Submissions"),
      table(
        ["Step", "Submitted", "By", "Where", "Result"],
        s.submissions.map((sub) => [
          stepLabel(sub.stepId) || "Submission",
          dayFmt(sub.submittedAt, l.zone),
          member(l, sub.submittedBy) ?? "",
          sub.where ?? "",
          sub.outcome
            ? [
                label(VOCABULARY.submissionResult, sub.outcome.result),
                sub.outcome.amount == null ? null : formatMoney(sub.outcome.amount, sub.outcome.currency),
                sub.outcome.text,
                `received ${dayFmt(sub.outcome.receivedAt, l.zone)}`,
              ]
                .filter(Boolean)
                .join(" · ")
            : "No result yet",
        ]),
      ),
    );
  const coordinator = orgName(l, s.coordinatorId);
  if (coordinator || s.partners.length > 0)
    blocks.push(
      heading("Consortium"),
      table(
        ["Organisation", "Role", "Country", "Status"],
        [
          ...(coordinator ? [[coordinator, "Coordinator", "", ""]] : []),
          ...s.partners.map((p) => [orgName(l, p.organisationId) ?? "An organisation", p.role ?? "", p.country ?? "", label(VOCABULARY.partnerStatus, p.status) ?? ""]),
        ],
      ),
    );
  blocks.push(...nextSteps(s, l), ...history(s, l), ...people(s, l), ...linkedNotes(s.references), ...confidential(s, l));
  return {
    kind: capital(SHAREABLE["powerbd/opportunity"]),
    title: s.name?.trim() || "Untitled funding opportunity",
    status: label(VOCABULARY.opportunityStatus, s.status),
    blocks,
  };
}

function lead(s: LeadState, l: Lookups): SharedRecord {
  const blocks: DocBlock[] = [
    fields([
      ["Kind", label(VOCABULARY.relationshipKind, s.kind)],
      ["Organisation", orgName(l, s.organisationId)],
      ["Owner", member(l, s.owner)],
      ["Came from", [label(VOCABULARY.leadSource, s.source), s.sourceDetail].filter(Boolean).join(": ")],
      ["Expected close", s.expectedCloseDate ? dayFmt(s.expectedCloseDate, "UTC") : null],
      ["Closed", s.closedAt ? dayFmt(s.closedAt, l.zone) : null],
      ["Why it stands as it does", s.statusReason],
    ]),
    ...section("Angles", s.angles.length === 0 ? null : list(s.angles.map((a) => `${a.summary} (${label(VOCABULARY.fit, a.fit) ?? "Not judged"})`))),
  ];
  if (s.messages.length > 0) {
    blocks.push(heading("Outreach"));
    for (const m of s.messages) {
      const to = m.recipient ? personAt(l, m.recipient.contactId, m.recipient.personId) : "Nobody yet";
      const channel = m.channel === "LINKEDIN" ? "LinkedIn" : m.channel === "EMAIL" ? "Email" : "Other";
      blocks.push(
        heading(m.subject?.trim() || `Message to ${to}`, 3),
        para(`To ${to} · ${channel} · ${label(VOCABULARY.messageStatus, m.status) ?? m.status}`),
        para(m.body),
        para(
          [
            `Drafted by ${member(l, m.draftedBy)} on ${dayFmt(m.draftedAt, l.zone)}`,
            m.approvedAt ? `approved by ${member(l, m.approvedBy) ?? "someone"} on ${dayFmt(m.approvedAt, l.zone)}` : null,
            m.sentAt ? `sent by ${member(l, m.sentBy) ?? "someone"} on ${dayFmt(m.sentAt, l.zone)}` : null,
          ]
            .filter(Boolean)
            .join(", ") + ".",
        ),
      );
    }
  }
  blocks.push(...nextSteps(s, l), ...history(s, l), ...people(s, l), ...linkedNotes(s.references), ...confidential(s, l));
  return {
    kind: capital(SHAREABLE["powerbd/lead"]),
    title: s.name?.trim() || "Untitled lead",
    status: label(VOCABULARY.leadStatus, s.status),
    blocks,
  };
}

function organisation(s: ContactState): SharedRecord {
  const a = s.address;
  return {
    kind: capital(SHAREABLE["powerbd/contact"]),
    title: s.name?.trim() || "Untitled organisation",
    status: s.status === "ARCHIVED" ? "Archived" : null,
    blocks: [
      fields([
        ["Website", s.website],
        ["Email", s.email],
        ["Phone", s.phone],
        ["Country", a.country],
        ["Address", [a.street, [a.postalCode, a.city].filter(Boolean).join(" ")].filter(Boolean).join(", ")],
        ["Registration number", s.registrationNumber],
        ["VAT number", s.vatId],
        ["Tags", s.tags.join(", ")],
        ["Notes", s.notes],
      ]),
      ...section(
        "People",
        s.people.length === 0 ? null : table(["Name", "Role", "Email", "Phone"], s.people.map((p) => [p.name, p.role ?? "", p.email ?? "", p.phone ?? ""])),
      ),
    ],
  };
}

/** Where a number comes from: its title, and its web address when it has one. */
const sourceText = (source: { url?: string | null; title: string } | null | undefined): string =>
  !source ? "" : source.url ? (source.title && source.title !== source.url ? `${source.title}: ${source.url}` : source.url) : source.title;

function market(s: MarketState, l: Lookups): SharedRecord {
  const currency = s.currency ?? "EUR";
  const blocks: DocBlock[] = [
    fields([
      ["Where", s.geography],
      ["Who buys", s.description],
      ["Figures", s.sizeStatus === "APPROVED" ? "Approved by the team" : "A draft: not yet approved by the team"],
      ["Approved", s.sizeApprovedAt ? `${dayFmt(s.sizeApprovedAt, l.zone)}${s.sizeApprovedBy ? ` by ${member(l, s.sizeApprovedBy)}` : ""}` : null],
    ]),
    heading("Size"),
    table(["Market", "Per year", "What it rests on"], totalTiles(s).map((t) => [t.key === "som" ? somLabel(s.horizonYears) : t.label, t.value, t.sub]), { numeric: [1] }),
  ];
  if (s.segments.length > 0)
    blocks.push(
      heading("Segments"),
      table(
        ["Segment", "Organisations", "Source", "Worth per year, each", "Source", "We can serve it", "We aim to win"],
        s.segments.map((g) => [
          [g.name, g.description, g.organisationIds.length > 0 ? `Named: ${g.organisationIds.map((id) => orgName(l, id) ?? "An organisation").join(", ")}` : null].filter(Boolean).join(". "),
          g.accounts == null ? "" : String(g.accounts),
          sourceText(g.accountsSource),
          g.annualValue == null ? "" : formatMoney(g.annualValue, currency),
          sourceText(g.annualValueSource),
          g.serviceable ? "Yes" : "Not yet",
          g.targetAccounts == null ? "" : String(g.targetAccounts),
        ]),
        { numeric: [1, 3, 6] },
      ),
    );
  if (s.publishedFigures.length > 0)
    blocks.push(
      heading("Published figures, as a cross-check"),
      table(
        ["What it measures", "Amount", "Year", "Source"],
        s.publishedFigures.map((f) => [f.label, formatMoney(f.amount, f.currency), f.year == null ? "" : String(f.year), sourceText(f.source)]),
        { numeric: [1, 2] },
      ),
    );
  if (s.axes && (s.players.length > 0 || s.us)) {
    const at = (n: number) => `${Math.round(n)} of 100`;
    blocks.push(
      heading("Map"),
      para(`Across: ${s.axes.x.label}, from ${s.axes.x.low} to ${s.axes.x.high}. Up: ${s.axes.y.label}, from ${s.axes.y.low} to ${s.axes.y.high}.`),
      table(
        ["Who", s.axes.x.label, s.axes.y.label, "Why there"],
        [
          ...(s.us ? [["Us", at(s.us.x), at(s.us.y), s.us.note ?? ""]] : []),
          ...s.players.map((p) => [
            orgName(l, p.organisationId) ?? "An organisation",
            at(p.x),
            at(p.y),
            [p.note, p.evidence.length > 0 ? `Evidence: ${p.evidence.map((e) => e.title).join("; ")}` : null].filter(Boolean).join(" "),
          ]),
        ],
        { numeric: [1, 2] },
      ),
    );
  }
  return {
    kind: capital(SHAREABLE["powerbd/market"]),
    title: s.name?.trim() || "Untitled market",
    status: s.sizeStatus === "APPROVED" ? "Figures approved" : "Draft figures",
    blocks,
  };
}

function decision(s: DecisionState, l: Lookups): SharedRecord {
  const blocks: DocBlock[] = [
    fields([
      ["Owner", member(l, s.owner)],
      ["Decide by", s.decideBy ? dayFmt(s.decideBy, "UTC") : null],
    ]),
  ];
  if (s.context?.trim()) blocks.push(heading("Context"), para(s.context));
  if (s.status === "ANSWERED" && s.answer) {
    blocks.push(heading("Answer"), para(s.answer));
    if (s.answeredAt) blocks.push(para(`Answered ${s.answeredBy ? `by ${member(l, s.answeredBy)} ` : ""}on ${dayFmt(s.answeredAt, l.zone)}.`));
  }
  if (s.status === "WITHDRAWN") blocks.push(heading("Answer"), para(`Withdrawn${s.reason ? `: ${s.reason}` : "."}`));
  blocks.push(...linkedNotes(s.references));
  return {
    kind: capital(SHAREABLE["powerbd/decision"]),
    title: s.question?.trim() || "Untitled decision",
    status: label(VOCABULARY.decisionStatus, s.status),
    blocks,
  };
}

function investorList(s: InvestorListState): SharedRecord {
  return {
    kind: capital(SHAREABLE["powerbd/investor-list"]),
    title: "Investor list",
    status: null,
    blocks:
      s.rows.length === 0
        ? [para("No investors on the list yet.")]
        : [
            table(
              ["Investor", "Website", "From the list", "Status", "Thesis note and comparables"],
              s.rows.map((r) => [
                r.name,
                r.website ?? "",
                r.sourceList ?? "",
                [label(VOCABULARY.investorRow, r.state) ?? r.state, r.exclusionReason].filter(Boolean).join(": "),
                [r.thesisNote?.title, ...r.comparables.map((c) => c.title)].filter(Boolean).join("; "),
              ]),
            ),
          ],
  };
}

function playbook(s: PlaybookState, l: Lookups): SharedRecord {
  const titles = (what: string, refs: readonly { title: string }[]) => (refs.length > 0 ? para(`${what}: ${refs.map((r) => r.title).join("; ")}`) : null);
  const blocks: DocBlock[] = [];
  if (s.positioning.length > 0) {
    blocks.push(heading("Positioning"));
    for (const p of s.positioning)
      blocks.push(
        ...[
          heading(`${p.title} (${label(VOCABULARY.positioningStatus, p.status) ?? p.status})`, 3),
          para(p.text),
          p.approvedAt ? para(`Approved${p.approvedBy ? ` by ${member(l, p.approvedBy)}` : ""} on ${dayFmt(p.approvedAt, l.zone)}.`) : null,
          p.proofCaseIds.length > 0
            ? para(`Backed by: ${p.proofCaseIds.map((id) => s.proofCases.find((c) => c.id === id)?.title ?? "a proof case").join("; ")}`)
            : null,
          titles("Comparables", p.comparables),
        ].filter((b): b is DocBlock => b !== null),
      );
  }
  if (s.proofCases.length > 0) {
    blocks.push(heading("Proof cases"));
    for (const c of s.proofCases)
      blocks.push(
        ...[
          heading(c.title, 3),
          para(c.mayBeNamedPublicly ? "May be named publicly." : "Not to be named publicly."),
          c.summary ? para(c.summary) : null,
          titles("Evidence", c.evidence),
          titles("Comparables", c.comparables),
        ].filter((b): b is DocBlock => b !== null),
      );
  }
  if (s.neverClaims.length > 0) {
    blocks.push(heading("Never claim"));
    for (const n of s.neverClaims)
      blocks.push(
        ...[heading(n.claim, 3), n.reason ? para(n.reason) : null, n.phrases.length > 0 ? list(n.phrases.map((p) => `"${p}"`)) : null].filter(
          (b): b is DocBlock => b !== null,
        ),
      );
  }
  return {
    kind: capital(SHAREABLE["powerbd/playbook"]),
    title: "Playbook",
    status: null,
    blocks: blocks.length > 0 ? blocks : [para("The playbook is empty.")],
  };
}

/** The parts of a proposal that its own tabs hold, in the order the document gives them. */
const REST_OF_PROPOSAL = ["SCOPE", "ASSUMPTIONS", "DELIVERABLES", "PRICING", "SCHEDULE", "ACCEPTANCE", "TERMS", "ANNEXES"] as const;

/** Drops a heading that nothing follows: a part the proposal holds nothing for. */
function withoutEmptySections(blocks: readonly DocBlock[]): DocBlock[] {
  const kept: DocBlock[] = [];
  for (let i = blocks.length - 1; i >= 0; i--) {
    const b = blocks[i];
    const next = kept[0];
    const empty = b.kind === "heading" && b.level === 2 && (!next || (next.kind === "heading" && next.level === 2));
    if (!empty) kept.unshift(b);
  }
  // The contents list names only the sections that are left.
  const ids = new Set(kept.flatMap((b) => (b.kind === "heading" && b.id ? [b.id] : [])));
  return kept.map((b) => (b.kind === "contents" ? { ...b, items: b.items.filter((i) => ids.has(i.id)) } : b));
}

function proposal(s: ProposalState, l: Lookups): SharedRecord {
  const leadPeer = s.leadId ? l.records.get(s.leadId) : undefined;
  const leadState = leadPeer?.documentType === "powerbd/lead" ? (leadPeer.state as { name?: string | null; organisationId?: string | null }) : undefined;
  const recipient = s.recipient ? contactOf(l, s.recipient.contactId) : null;
  // The client's document shows a part (packages, pricing, schedule, terms…) only where a section asks for it.
  // A shared page shows everything the proposal holds, so the parts no section asks for follow at the end.
  const asked = new Set(s.sections.map((sec) => sec.kind));
  const whole: ProposalState = {
    ...s,
    sections: [
      ...s.sections,
      ...REST_OF_PROPOSAL.filter((kind) => !asked.has(kind)).map((kind) => ({ id: `rest-${kind}`, kind, title: null, body: null, positioningId: null })),
    ],
  };
  const [, ...body] = proposalBlocks(whole, {
    clientName: orgName(l, leadState?.organisationId) ?? leadState?.name ?? "the client",
    recipientName: (recipient?.people?.find((p) => p.id === s.recipient?.personId)?.name ?? recipient?.name?.trim()) || "the recipient",
    contractingEntityTitle: s.contractingEntity?.title ?? "",
  });
  return {
    kind: capital(SHAREABLE["powerbd/proposal"]),
    title: s.title?.trim() || s.code || "Proposal",
    status: label(VOCABULARY.proposalStatus, s.status),
    blocks: [
      fields([
        ["Valid until", s.validUntil ? dayFmt(s.validUntil, "UTC") : null],
        ["Signing", s.bindingOnSignature ? "Signing makes it binding" : "Signing does not make it binding"],
        ["Personal data", s.processesPersonalData ? "Is processed" : "Is not processed"],
        ["Approved", s.approvedAt ? `${dayFmt(s.approvedAt, l.zone)}${s.approvedBy ? ` by ${member(l, s.approvedBy)}` : ""}` : null],
        ["Sent", s.sentAt ? `${dayFmt(s.sentAt, l.zone)}${s.sentBy ? ` by ${member(l, s.sentBy)}` : ""}` : null],
        ["Answered", s.answeredAt ? dayFmt(s.answeredAt, l.zone) : null],
        ["Why it stands as it does", s.reason],
        ["Sent copy", s.sentCopy?.name],
        ["Signed copy", s.signedCopy?.name],
      ]),
      ...withoutEmptySections(body),
      ...linkedNotes(s.references),
    ],
  };
}

/** The page of one record; null for a kind that is never shared (the space's settings, and anything that is not Power BD's). */
export function sharedRecord(documentType: string, state: unknown, lookups: Lookups): SharedRecord | null {
  switch (documentType) {
    case "powerbd/opportunity":
      return opportunity(state as OpportunityState, lookups);
    case "powerbd/lead":
      return lead(state as LeadState, lookups);
    case "powerbd/contact":
      return organisation(state as ContactState);
    case "powerbd/market":
      return market(state as MarketState, lookups);
    case "powerbd/decision":
      return decision(state as DecisionState, lookups);
    case "powerbd/investor-list":
      return investorList(state as InvestorListState);
    case "powerbd/playbook":
      return playbook(state as PlaybookState, lookups);
    case "powerbd/proposal":
      return proposal(state as ProposalState, lookups);
    default:
      return null;
  }
}
