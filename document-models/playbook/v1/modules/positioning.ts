/**
 * The Playbook positioning operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddPositioningInput,
  ApprovePositioningInput,
  LinkPositioningComparableInput,
  LinkPositioningProofInput,
  playbookModel,
  RetirePositioningInput,
  UnlinkPositioningComparableInput,
  UnlinkPositioningProofInput,
  UpdatePositioningInput,
} from "../definition.js";
import type { PlaybookState } from "../schema.js";
import {
  PositioningNotFoundError,
  PositioningRetiredError,
} from "../errors.js";

/** The positioning with this id, if it can still change. */
function openPositioning(state: PlaybookState, id: string) {
  const positioning = state.positioning.find((item) => item.id === id);
  if (!positioning)
    throw new PositioningNotFoundError(`Positioning ${id} not found`);
  if (positioning.status === "RETIRED")
    throw new PositioningRetiredError(
      `Positioning ${id} is retired and cannot change`,
    );
  return positioning;
}

export const playbookPositioning = playbookModel.module("positioning", {
  description:
    "What we say about ourselves, who approved it and what supports it",
  operations: (scopes) => ({
    addPositioning: scopes.global({
      description: "Write new positioning, which starts as a draft",
      input: AddPositioningInput,
      errors: {
        DuplicatePositioningIdError: {
          code: "DUPLICATE_POSITIONING_ID",
          description: "Positioning with this id already exists",
        },
      },
      reduce(
        state,
        _input,
        { action, errors: { DuplicatePositioningIdError } },
      ) {
        const { id, title, text } = action.input;
        if (state.positioning.some((item) => item.id === id))
          throw new DuplicatePositioningIdError(
            `Positioning ${id} already exists`,
          );
        state.positioning.push({
          id,
          title,
          text,
          status: "DRAFT",
          approvedBy: null,
          approvedAt: null,
          comparables: [],
          proofCaseIds: [],
        });
      },
    }),
    updatePositioning: scopes.global({
      description:
        "Change the title or the text; approved positioning returns to draft and loses its approval",
      input: UpdatePositioningInput,
      errors: {
        PositioningNotFoundError: {
          code: "POSITIONING_NOT_FOUND",
          description: "No positioning has this id",
        },
        PositioningRetiredError: {
          code: "POSITIONING_RETIRED",
          description: "Retired positioning is final",
        },
      },
      reduce(state, _input, { action }) {
        const { id, title, text } = action.input;
        const positioning = openPositioning(state, id);
        if (title != null) positioning.title = title;
        if (text != null) positioning.text = text;
        if (positioning.status === "APPROVED") {
          positioning.status = "DRAFT";
          positioning.approvedBy = null;
          positioning.approvedAt = null;
        }
      },
    }),
    approvePositioning: scopes.global({
      description:
        "A person approves a draft, so that outreach may be drafted from it",
      input: ApprovePositioningInput,
      errors: {
        PositioningNotFoundError: {
          code: "POSITIONING_NOT_FOUND",
          description: "No positioning has this id",
        },
        PositioningNotDraftError: {
          code: "POSITIONING_NOT_DRAFT",
          description: "Only a draft can be approved",
        },
      },
      reduce(state, _input, { action, errors: { PositioningNotDraftError } }) {
        const { id, approvedBy, approvedAt } = action.input;
        const positioning = state.positioning.find((item) => item.id === id);
        if (!positioning)
          throw new PositioningNotFoundError(`Positioning ${id} not found`);
        if (positioning.status !== "DRAFT")
          throw new PositioningNotDraftError("Only a draft can be approved");
        positioning.status = "APPROVED";
        positioning.approvedBy = approvedBy;
        positioning.approvedAt = approvedAt;
      },
    }),
    retirePositioning: scopes.global({
      description: "Retire positioning that no longer holds, for good",
      input: RetirePositioningInput,
      errors: {
        PositioningNotFoundError: {
          code: "POSITIONING_NOT_FOUND",
          description: "No positioning has this id",
        },
        PositioningRetiredError: {
          code: "POSITIONING_RETIRED",
          description: "Retired positioning is final",
        },
      },
      reduce(state, _input, { action }) {
        openPositioning(state, action.input.id).status = "RETIRED";
      },
    }),
    linkPositioningComparable: scopes.global({
      description:
        "Point positioning at a comparable, a vault note, that supports it",
      input: LinkPositioningComparableInput,
      errors: {
        PositioningNotFoundError: {
          code: "POSITIONING_NOT_FOUND",
          description: "No positioning has this id",
        },
        PositioningRetiredError: {
          code: "POSITIONING_RETIRED",
          description: "Retired positioning is final",
        },
        ComparableAlreadyLinkedError: {
          code: "COMPARABLE_ALREADY_LINKED",
          description: "The positioning already links to this comparable",
        },
      },
      reduce(
        state,
        _input,
        { action, errors: { ComparableAlreadyLinkedError } },
      ) {
        const { positioningId, comparableId, title } = action.input;
        const positioning = openPositioning(state, positioningId);
        if (positioning.comparables.some((item) => item.id === comparableId))
          throw new ComparableAlreadyLinkedError(
            `This note is already linked to positioning "${positioning.title}".`,
          );
        positioning.comparables.push({ id: comparableId, title });
      },
    }),
    unlinkPositioningComparable: scopes.global({
      description: "Take a comparable off positioning",
      input: UnlinkPositioningComparableInput,
      errors: {
        PositioningNotFoundError: {
          code: "POSITIONING_NOT_FOUND",
          description: "No positioning has this id",
        },
        PositioningRetiredError: {
          code: "POSITIONING_RETIRED",
          description: "Retired positioning is final",
        },
        ComparableNotLinkedError: {
          code: "COMPARABLE_NOT_LINKED",
          description: "The positioning does not link to this comparable",
        },
      },
      reduce(state, _input, { action, errors: { ComparableNotLinkedError } }) {
        const { positioningId, comparableId } = action.input;
        const positioning = openPositioning(state, positioningId);
        const index = positioning.comparables.findIndex(
          (item) => item.id === comparableId,
        );
        if (index === -1)
          throw new ComparableNotLinkedError(
            `This note is not linked to positioning "${positioning.title}".`,
          );
        positioning.comparables.splice(index, 1);
      },
    }),
    linkPositioningProof: scopes.global({
      description:
        "Point positioning at a proof case of this playbook that supports it",
      input: LinkPositioningProofInput,
      errors: {
        PositioningNotFoundError: {
          code: "POSITIONING_NOT_FOUND",
          description: "No positioning has this id",
        },
        PositioningRetiredError: {
          code: "POSITIONING_RETIRED",
          description: "Retired positioning is final",
        },
        ProofCaseNotFoundError: {
          code: "PROOF_CASE_NOT_FOUND",
          description: "No proof case has this id",
        },
        ProofCaseAlreadyLinkedError: {
          code: "PROOF_CASE_ALREADY_LINKED",
          description: "The positioning already links to this proof case",
        },
      },
      reduce(
        state,
        _input,
        {
          action,
          errors: { ProofCaseAlreadyLinkedError, ProofCaseNotFoundError },
        },
      ) {
        const { positioningId, proofCaseId } = action.input;
        const positioning = openPositioning(state, positioningId);
        if (!state.proofCases.some((item) => item.id === proofCaseId))
          throw new ProofCaseNotFoundError(
            `Proof case ${proofCaseId} not found`,
          );
        if (positioning.proofCaseIds.includes(proofCaseId))
          throw new ProofCaseAlreadyLinkedError(
            `Proof case "${state.proofCases.find((item) => item.id === proofCaseId)?.title}" is already linked to positioning "${positioning.title}".`,
          );
        positioning.proofCaseIds.push(proofCaseId);
      },
    }),
    unlinkPositioningProof: scopes.global({
      description: "Take a proof case off positioning",
      input: UnlinkPositioningProofInput,
      errors: {
        PositioningNotFoundError: {
          code: "POSITIONING_NOT_FOUND",
          description: "No positioning has this id",
        },
        PositioningRetiredError: {
          code: "POSITIONING_RETIRED",
          description: "Retired positioning is final",
        },
        ProofCaseNotLinkedError: {
          code: "PROOF_CASE_NOT_LINKED",
          description: "The positioning does not link to this proof case",
        },
      },
      reduce(state, _input, { action, errors: { ProofCaseNotLinkedError } }) {
        const { positioningId, proofCaseId } = action.input;
        const positioning = openPositioning(state, positioningId);
        const index = positioning.proofCaseIds.indexOf(proofCaseId);
        if (index === -1)
          throw new ProofCaseNotLinkedError(
            `That proof case is not linked to positioning "${positioning.title}".`,
          );
        positioning.proofCaseIds.splice(index, 1);
      },
    }),
  }),
});
