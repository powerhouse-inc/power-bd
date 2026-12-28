import { describe, expect, it } from "vitest";
import type { ProposalState, SectionKind } from "document-models/proposal";
import { emptyProposal, workedExample } from "../proposal-totals/fixtures.js";
import { missingParts, proposalFindings } from "./missing-parts.js";

const section = (kind: SectionKind) => ({
  id: kind,
  kind,
  title: null,
  body: null,
  positioningId: null,
});

/** A proposal whose document shows all it holds. */
function complete(overrides: Partial<ProposalState> = {}): ProposalState {
  return {
    ...workedExample(),
    title: "Quillfeather rollout",
    recipient: { contactId: "c1", personId: "x1" },
    contractingEntity: { id: "n1", title: "Our company" },
    validUntil: "2027-01-31",
    sections: [section("DELIVERABLES"), section("PRICING")],
    ...overrides,
  };
}

const missing = (overrides: Partial<ProposalState>) =>
  missingParts(complete(overrides)).map((f) => f.concerns);

const findings = (proposal: ProposalState) =>
  proposalFindings({
    proposal,
    playbook: { positioning: [], neverClaims: [] },
    confidentialItems: [],
    decisions: [],
    today: "2026-12-28",
  });

describe("missingParts", () => {
  it("finds nothing in a complete proposal", () => {
    expect(missingParts(complete())).toEqual([]);
  });

  it("names every part an empty proposal lacks", () => {
    expect(
      missingParts(emptyProposal({ currency: null })).map((f) => f.concerns),
    ).toEqual([
      { field: "title" },
      { field: "recipient" },
      { field: "contractingEntity" },
      { field: "currency" },
      { field: "validUntil" },
      { field: "packages" },
      { field: "options" },
    ]);
  });

  it("wants packages, prices and payment steps to be in the document", () => {
    const found = missingParts(complete({ sections: [] }));
    expect(found.map((f) => f.code)).toEqual([
      "SECTION_MISSING",
      "SECTION_MISSING",
    ]);
    expect(found[0].sentence).toContain('"Deliverables"');
    expect(found[1].sentence).toContain('"Pricing"');
  });

  it("wants an option with a package, as approval does", () => {
    expect(
      missing({
        options: [{ id: "o", label: "A", packageIds: [], adjustments: [] }],
      }),
    ).toEqual([{ field: "options" }]);
  });

  it("wants a section for whatever else is written", () => {
    const written: Partial<ProposalState> = {
      bindingOnSignature: true,
      actors: [{ id: "a", code: "A", name: "Clerk", description: null }],
      clauses: [{ id: "c", kind: "OTHER", title: "Other", body: null }],
      annexes: [
        {
          id: "x",
          kind: "OTHER",
          title: "Form",
          body: null,
          partOfAgreement: false,
        },
      ],
      boundaries: [
        {
          id: "b",
          kind: "EXCLUSION",
          packageId: null,
          text: "No hosting",
          value: null,
        },
      ],
    };
    expect(missing(written)).toHaveLength(5);
    expect(
      missing({
        ...written,
        sections: (
          [
            "SCOPE",
            "ASSUMPTIONS",
            "DELIVERABLES",
            "PRICING",
            "ACCEPTANCE",
            "TERMS",
            "ANNEXES",
          ] as const
        ).map(section),
      }),
    ).toEqual([]);
  });

  it("knows that a package's own boundary and a client input show elsewhere", () => {
    const boundary = { id: "b", text: "Access", value: null };
    expect(
      missing({
        boundaries: [{ ...boundary, kind: "EXCLUSION", packageId: "p1" }],
      }),
    ).toEqual([]);
    expect(
      missing({
        boundaries: [{ ...boundary, kind: "CLIENT_INPUT", packageId: null }],
        sections: [
          section("DELIVERABLES"),
          section("PRICING"),
          section("SCHEDULE"),
        ],
      }),
    ).toEqual([]);
  });
});

describe("proposalFindings", () => {
  it("holds up a draft and warns about an approved one", () => {
    const draft = emptyProposal();
    expect(findings(draft).length).toBeGreaterThan(5);
    expect(findings({ ...draft, status: "APPROVED" }).length).toBe(
      findings(draft).length,
    );
  });

  it("leaves a proposal alone that was sent or answered", () => {
    for (const status of ["SENT", "ACCEPTED", "DECLINED"] as const)
      expect(
        findings({ ...complete({ sections: [], recipient: null }), status }),
      ).toEqual(findings({ ...complete(), status }));
  });
});
