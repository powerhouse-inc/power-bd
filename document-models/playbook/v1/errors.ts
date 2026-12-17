/**
 * The operation errors of version 1 of powerbd/playbook.
 * Each operation lists the errors it throws.
 */
import { ph } from "document-model";

export const PositioningNotFoundError = ph.error("PositioningNotFoundError", {
  code: "POSITIONING_NOT_FOUND",
  description: "No positioning has this id",
});

export const PositioningRetiredError = ph.error("PositioningRetiredError", {
  code: "POSITIONING_RETIRED",
  description: "Retired positioning is final",
});

export const ProofCaseNotFoundError = ph.error("ProofCaseNotFoundError", {
  code: "PROOF_CASE_NOT_FOUND",
  description: "No proof case has this id",
});

export const DuplicateNeverClaimIdError = ph.error(
  "DuplicateNeverClaimIdError",
  {
    code: "DUPLICATE_NEVER_CLAIM_ID",
    description: "A never-claim item with this id already exists",
  },
);

export const NeverClaimNotFoundError = ph.error("NeverClaimNotFoundError", {
  code: "NEVER_CLAIM_NOT_FOUND",
  description: "No never-claim item has this id",
});

export const DuplicatePositioningIdError = ph.error(
  "DuplicatePositioningIdError",
  {
    code: "DUPLICATE_POSITIONING_ID",
    description: "Positioning with this id already exists",
  },
);

export const PositioningNotDraftError = ph.error("PositioningNotDraftError", {
  code: "POSITIONING_NOT_DRAFT",
  description: "Only a draft can be approved",
});

export const ComparableAlreadyLinkedError = ph.error(
  "ComparableAlreadyLinkedError",
  { code: "COMPARABLE_ALREADY_LINKED" },
);

export const ComparableNotLinkedError = ph.error("ComparableNotLinkedError", {
  code: "COMPARABLE_NOT_LINKED",
});

export const ProofCaseAlreadyLinkedError = ph.error(
  "ProofCaseAlreadyLinkedError",
  {
    code: "PROOF_CASE_ALREADY_LINKED",
    description: "The positioning already links to this proof case",
  },
);

export const ProofCaseNotLinkedError = ph.error("ProofCaseNotLinkedError", {
  code: "PROOF_CASE_NOT_LINKED",
  description: "The positioning does not link to this proof case",
});

export const DuplicateProofCaseIdError = ph.error("DuplicateProofCaseIdError", {
  code: "DUPLICATE_PROOF_CASE_ID",
  description: "A proof case with this id already exists",
});

export const DuplicateEvidenceIdError = ph.error("DuplicateEvidenceIdError", {
  code: "DUPLICATE_EVIDENCE_ID",
  description: "The proof case already has this evidence",
});

export const EvidenceNotFoundError = ph.error("EvidenceNotFoundError", {
  code: "EVIDENCE_NOT_FOUND",
  description: "The proof case has no evidence with this id",
});
