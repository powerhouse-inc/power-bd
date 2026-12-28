import type { ProposalState, SectionKind } from "document-models/proposal";
import {
  checkProposal,
  type CheckFinding,
  type CheckInput,
} from "./proposal-check.js";

type MissingCode =
  | "DETAIL_MISSING"
  | "PACKAGE_MISSING"
  | "OPTION_MISSING"
  | "SECTION_MISSING";

export type MissingPart = Omit<CheckFinding, "code"> & { code: MissingCode };

/**
 * What the client would look for in vain. The document is made of its sections:
 * packages, prices or clauses that no section shows are not in it, however
 * complete the tabs are.
 */
export function missingParts(p: ProposalState): MissingPart[] {
  const found: MissingPart[] = [];
  const add = (code: MissingCode, field: string, sentence: string) =>
    found.push({ code, concerns: { field }, sentence });

  if (!p.title?.trim())
    add("DETAIL_MISSING", "title", "Give the proposal a title.");
  if (!p.recipient)
    add("DETAIL_MISSING", "recipient", "Choose who the proposal is for.");
  if (!p.contractingEntity)
    add(
      "DETAIL_MISSING",
      "contractingEntity",
      "Choose our contracting entity: who signs for us.",
    );
  if (!p.currency) add("DETAIL_MISSING", "currency", "Set the currency.");
  if (!p.validUntil)
    add("DETAIL_MISSING", "validUntil", "Set until when the offer is valid.");
  if (p.packages.length === 0)
    add(
      "PACKAGE_MISSING",
      "packages",
      "Add a package: the proposal offers nothing yet.",
    );
  if (!p.options.some((o) => o.packageIds.length > 0))
    add(
      "OPTION_MISSING",
      "options",
      "Add an option with a package: the client has nothing to choose yet.",
    );

  const shown = new Set(p.sections.map((s) => s.kind));
  const section = (
    needed: boolean,
    kind: SectionKind,
    name: string,
    unseen: string,
  ) => {
    if (needed && !shown.has(kind))
      add(
        "SECTION_MISSING",
        "sections",
        `Add the section "${name}": the client can't see ${unseen}.`,
      );
  };
  section(
    p.actors.length > 0 || p.useCases.length > 0,
    "SCOPE",
    "Scope",
    "the actors and use cases",
  );
  section(
    p.boundaries.some(
      (b) =>
        !b.packageId && !(b.kind === "CLIENT_INPUT" && shown.has("SCHEDULE")),
    ),
    "ASSUMPTIONS",
    "Assumptions and exclusions",
    "the assumptions and exclusions",
  );
  section(
    p.packages.length > 0,
    "DELIVERABLES",
    "Deliverables",
    "the packages and what is delivered",
  );
  section(
    p.options.length > 0 || p.paymentSteps.length > 0,
    "PRICING",
    "Pricing",
    "the prices and the payment steps",
  );
  section(
    p.bindingOnSignature,
    "ACCEPTANCE",
    "Acceptance",
    "where to choose an option and sign",
  );
  section(p.clauses.length > 0, "TERMS", "Terms", "the clauses");
  section(p.annexes.length > 0, "ANNEXES", "Annexes", "the annexes");
  return found;
}

/**
 * All there is to fix before a client may see the proposal. One that is sent
 * or answered is the record of what was offered: nothing is missing in it.
 */
export function proposalFindings(
  input: CheckInput,
): (CheckFinding | MissingPart)[] {
  const { proposal } = input;
  const unsent = proposal.status === "DRAFT" || proposal.status === "APPROVED";
  return [...(unsent ? missingParts(proposal) : []), ...checkProposal(input)];
}
