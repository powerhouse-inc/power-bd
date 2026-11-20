import type { LeadState } from "document-models/lead";
import { VOCABULARY } from "../../../../design-system/vocabulary.js";
import { today } from "../overview/time.js";
import type { DocBlock } from "../proposal-render/blocks.js";
import {
  bySource,
  funnel,
  funnelNote,
  lostReasons,
  outcomes,
  parkedReasons,
  percent,
  PERIODS,
  periodStart,
  quietLeads,
  reportTiles,
  splitBy,
  type Period,
  type ReasonGroup,
  type ReportLead,
  type SplitRow,
} from "../reports/index.js";
import type { SharedRecord } from "./snapshot.js";

/**
 * The Reports place is not a record: it is worked out from the space's leads.
 * A link to it names the drive itself, with this in place of a document type.
 */
export const REPORTS_TYPE = "powerbd/reports";

/** `?period=` on a shared report: the three periods the Reports place offers; anything else is this quarter. */
export const sharedPeriod = (asked: string | null | undefined): Period =>
  PERIODS.find((p) => p.value === asked)?.value ?? "quarter";

/** A lead as the reports read it, from its record. */
export function reportLead(doc: {
  header: { id: string; createdAtUtcIso?: string | null; lastModifiedAtUtcIso?: string | null };
  state: { global?: unknown };
}): ReportLead {
  const s = (doc.state.global ?? {}) as Partial<LeadState>;
  const created = doc.header.createdAtUtcIso ?? doc.header.lastModifiedAtUtcIso ?? new Date(0).toISOString();
  return {
    id: doc.header.id,
    name: s.name || "Untitled lead",
    kind: s.kind ?? null,
    owner: s.owner ?? null,
    status: s.status ?? "TO_CONTACT",
    parkedFrom: s.parkedFrom ?? null,
    statusReason: s.statusReason ?? null,
    closedAt: s.closedAt ?? null,
    createdAt: created,
    changedAt: doc.header.lastModifiedAtUtcIso ?? created,
    source: s.source ?? null,
  };
}

const heading = (text: string, level: 2 | 3 = 2): DocBlock => ({ kind: "heading", level, text });
const para = (text: string): DocBlock => ({ kind: "paragraph", text });
const statusLabel = (status: string) => VOCABULARY.leadStatus.find((t) => t.value === status)?.label ?? status;
const table = (header: string[], rows: string[][], numeric: number[]): DocBlock => ({ kind: "table", header, rows: rows.map((cells) => ({ cells })), numeric });

const split = (first: string, rows: readonly SplitRow[], name: (key: string) => string): DocBlock =>
  table(
    [first, "Added", "Open now", "Won", "Lost", "Win rate"],
    rows.map((r) => [name(r.key), String(r.entered), String(r.open), String(r.won), String(r.lost), r.winRate === null ? "" : percent(r.winRate)]),
    [1, 2, 3, 4, 5],
  );

/** Each reason with how many leads gave it and which; under a theme, each lead's own words too. */
const reasons = (groups: readonly ReasonGroup[]): DocBlock => ({
  kind: "list",
  items: groups.map((g) => [
    { text: `${g.label} (${g.reasons.length}): ${g.reasons.map((r) => (g.theme ? `${r.leadName}, "${r.text}"` : r.leadName)).join("; ")}` },
  ]),
});

/** The Reports place as a page, for one period: what the place shows, in the same order. */
export function sharedReport(input: {
  leads: readonly ReportLead[];
  team: readonly { address: string; name: string }[];
  zone: string;
  now: string;
  period: Period;
}): SharedRecord {
  const { leads, zone, period } = input;
  const day = today(input.now, zone);
  const start = periodStart(period, day);
  const periodLabel = PERIODS.find((p) => p.value === period)?.label ?? "";
  const f = funnel(leads, start, zone);
  const o = outcomes(leads, start, zone);
  const lost = lostReasons(leads, start, zone);
  const parked = parkedReasons(leads);
  const quiet = quietLeads(leads, day, zone);
  const quietCount = quiet.reduce((n, s) => n + s.leads.length, 0);
  const owner = (address: string) =>
    address ? (input.team.find((m) => m.address.toLowerCase() === address.toLowerCase())?.name ?? `${address.slice(0, 6)}…${address.slice(-4)}`) : "No owner";
  const note = funnelNote(f);

  const blocks: DocBlock[] = [
    {
      kind: "fields",
      rows: reportTiles(o, f.entered, quietCount, periodLabel.toLowerCase()).map((t) => ({ label: t.label, value: `${t.value ?? "—"} (${t.sub})` })),
    },
    heading("How far leads get"),
    table(
      ["Stage", "Leads that got this far", "Went on from the stage before"],
      f.steps.map((s) => [statusLabel(s.status), String(s.reached), s.fromPrevious === null ? "" : percent(s.fromPrevious)]),
      [1, 2],
    ),
    ...(note ? [para(note)] : []),
    ...(f.unknown > 0 ? [para(`${f.unknown} ${f.unknown === 1 ? "lead is" : "leads are"} not in the steps: a lost lead's stage is not recorded.`)] : []),
    heading("Where leads go quiet"),
    quiet.length === 0
      ? para("Every open lead has changed in the last 30 days.")
      : { kind: "list", items: quiet.flatMap((s) => s.leads.map((l) => [{ text: `${l.name} (${statusLabel(s.status)}): no change for ${l.days} days` }])) },
    heading("Why leads are lost"),
    lost.length === 0 ? para(`No lead was lost ${period === "all" ? "so far" : periodLabel.toLowerCase()}.`) : reasons(lost),
    heading("Parked now", 3),
    parked.length === 0 ? para("No lead is parked.") : reasons(parked),
    heading("Breakdown"),
    heading("By owner", 3),
    split("Owner", splitBy(leads, (l) => l.owner ?? "", start, zone), owner),
    heading("By kind", 3),
    split("Kind", splitBy(leads, (l) => l.kind ?? "", start, zone), (k) => VOCABULARY.relationshipKind.find((t) => t.value === k)?.label ?? "Kind not set"),
    heading("By where they came from", 3),
    split("Came from", bySource(leads, start, zone), (k) => VOCABULARY.leadSource.find((t) => t.value === k)?.label ?? "Not recorded"),
  ];
  return { kind: "Report", title: "Reports", status: periodLabel, blocks };
}
