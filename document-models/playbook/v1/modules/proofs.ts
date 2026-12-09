/**
 * The Playbook proofs operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddProofCaseInput,
  AddProofEvidenceInput,
  LinkProofComparableInput,
  playbookModel,
  RemoveProofCaseInput,
  RemoveProofEvidenceInput,
  UnlinkProofComparableInput,
  UpdateProofCaseInput,
} from "../definition.js";
import type { PlaybookState } from "../schema.js";
import { ProofCaseNotFoundError } from "../errors.js";

function findProofCase(state: PlaybookState, id: string) {
  const proofCase = state.proofCases.find((candidate) => candidate.id === id);
  if (!proofCase)
    throw new ProofCaseNotFoundError(`Proof case ${id} not found`);
  return proofCase;
}

export const playbookProofs = playbookModel.module("proofs", {
  description:
    "The proof cases that back what we say, with their evidence in the vault",
  operations: (scopes) => ({
    addProofCase: scopes.global({
      description: "Add a proof case, saying whether it may be named publicly",
      input: AddProofCaseInput,
      errors: {
        DuplicateProofCaseIdError: {
          code: "DUPLICATE_PROOF_CASE_ID",
          description: "A proof case with this id already exists",
        },
      },
      reduce(state, _input, { action, errors: { DuplicateProofCaseIdError } }) {
        const { id, title, summary, mayBeNamedPublicly } = action.input;
        if (state.proofCases.some((proofCase) => proofCase.id === id))
          throw new DuplicateProofCaseIdError(
            `Proof case ${id} already exists`,
          );
        state.proofCases.push({
          id,
          title,
          summary: summary ?? null,
          evidence: [],
          mayBeNamedPublicly,
          comparables: [],
        });
      },
    }),
    updateProofCase: scopes.global({
      description:
        "Change a proof case's title or summary, or whether it may be named publicly",
      input: UpdateProofCaseInput,
      errors: {
        ProofCaseNotFoundError: {
          code: "PROOF_CASE_NOT_FOUND",
          description: "No proof case has this id",
        },
      },
      reduce(state, _input, { action }) {
        const { id, title, summary, mayBeNamedPublicly } = action.input;
        const proofCase = state.proofCases.find(
          (candidate) => candidate.id === id,
        );
        if (!proofCase)
          throw new ProofCaseNotFoundError(`Proof case ${id} not found`);
        if (title != null) proofCase.title = title;
        if (summary !== undefined) proofCase.summary = summary;
        if (mayBeNamedPublicly != null)
          proofCase.mayBeNamedPublicly = mayBeNamedPublicly;
      },
    }),
    removeProofCase: scopes.global({
      description: "Remove a proof case, and unlink it from all positioning",
      input: RemoveProofCaseInput,
      errors: {
        ProofCaseNotFoundError: {
          code: "PROOF_CASE_NOT_FOUND",
          description: "No proof case has this id",
        },
      },
      reduce(state, _input, { action }) {
        const proofCase = findProofCase(state, action.input.id);
        state.proofCases.splice(state.proofCases.indexOf(proofCase), 1);
        for (const positioning of state.positioning)
          positioning.proofCaseIds = positioning.proofCaseIds.filter(
            (proofCaseId) => proofCaseId !== action.input.id,
          );
      },
    }),
    addProofEvidence: scopes.global({
      description: "Point a proof case at a vault note or source that backs it",
      input: AddProofEvidenceInput,
      errors: {
        ProofCaseNotFoundError: {
          code: "PROOF_CASE_NOT_FOUND",
          description: "No proof case has this id",
        },
        DuplicateEvidenceIdError: {
          code: "DUPLICATE_EVIDENCE_ID",
          description: "The proof case already has this evidence",
        },
      },
      reduce(state, _input, { action, errors: { DuplicateEvidenceIdError } }) {
        const { proofCaseId, evidenceId, title } = action.input;
        const proofCase = findProofCase(state, proofCaseId);
        if (proofCase.evidence.some((evidence) => evidence.id === evidenceId))
          throw new DuplicateEvidenceIdError(
            `Evidence ${evidenceId} already exists`,
          );
        proofCase.evidence.push({ id: evidenceId, title });
      },
    }),
    removeProofEvidence: scopes.global({
      description: "Take evidence off a proof case",
      input: RemoveProofEvidenceInput,
      errors: {
        ProofCaseNotFoundError: {
          code: "PROOF_CASE_NOT_FOUND",
          description: "No proof case has this id",
        },
        EvidenceNotFoundError: {
          code: "EVIDENCE_NOT_FOUND",
          description: "The proof case has no evidence with this id",
        },
      },
      reduce(state, _input, { action, errors: { EvidenceNotFoundError } }) {
        const { proofCaseId, evidenceId } = action.input;
        const proofCase = findProofCase(state, proofCaseId);
        const index = proofCase.evidence.findIndex(
          (evidence) => evidence.id === evidenceId,
        );
        if (index === -1)
          throw new EvidenceNotFoundError(`Evidence ${evidenceId} not found`);
        proofCase.evidence.splice(index, 1);
      },
    }),
    linkProofComparable: scopes.global({
      description:
        "Point a proof case at a comparable, a vault note, that supports it",
      input: LinkProofComparableInput,
      errors: {
        ProofCaseNotFoundError: {
          code: "PROOF_CASE_NOT_FOUND",
          description: "No proof case has this id",
        },
        ComparableAlreadyLinkedError: {
          code: "COMPARABLE_ALREADY_LINKED",
          description: "The proof case already links to this comparable",
        },
      },
      reduce(
        state,
        _input,
        { action, errors: { ComparableAlreadyLinkedError } },
      ) {
        const { proofCaseId, comparableId, title } = action.input;
        const proofCase = findProofCase(state, proofCaseId);
        if (
          proofCase.comparables.some(
            (comparable) => comparable.id === comparableId,
          )
        )
          throw new ComparableAlreadyLinkedError(
            `This note is already linked to proof case "${proofCase.title}".`,
          );
        proofCase.comparables.push({ id: comparableId, title });
      },
    }),
    unlinkProofComparable: scopes.global({
      description: "Take a comparable off a proof case",
      input: UnlinkProofComparableInput,
      errors: {
        ProofCaseNotFoundError: {
          code: "PROOF_CASE_NOT_FOUND",
          description: "No proof case has this id",
        },
        ComparableNotLinkedError: {
          code: "COMPARABLE_NOT_LINKED",
          description: "The proof case does not link to this comparable",
        },
      },
      reduce(state, _input, { action, errors: { ComparableNotLinkedError } }) {
        const { proofCaseId, comparableId } = action.input;
        const proofCase = findProofCase(state, proofCaseId);
        const index = proofCase.comparables.findIndex(
          (comparable) => comparable.id === comparableId,
        );
        if (index === -1)
          throw new ComparableNotLinkedError(
            `This note is not linked to proof case "${proofCase.title}".`,
          );
        proofCase.comparables.splice(index, 1);
      },
    }),
  }),
});
