/**
 * The Proposal references operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddReferenceInput,
  proposalModel,
  RemoveReferenceInput,
} from "../definition.js";
import {
  DuplicateReferenceError,
  DuplicateReferenceIdError,
  ProposalNotDraftError,
  ReferenceNotFoundError,
} from "../errors.js";

export const proposalReferences = proposalModel.module("references", {
  description:
    "Vault notes, sources and other BD records linked to the proposal",
  operations: (scopes) => ({
    addReference: scopes.global({
      description:
        "Link a vault note, a source or another BD record, with its kind and its title",
      input: AddReferenceInput,
      errors: [
        ProposalNotDraftError,
        DuplicateReferenceIdError,
        DuplicateReferenceError,
      ],
      reduce(state, _input, { action }) {
        const { id, kind, documentId, title } = action.input;
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        if (state.references.some((reference) => reference.id === id))
          throw new DuplicateReferenceIdError(`Reference ${id} already exists`);
        {
          const existing = state.references.find(
            (reference) =>
              reference.documentId === documentId && reference.kind === kind,
          );
          if (existing)
            throw new DuplicateReferenceError(
              `"${existing.title}" is already linked.`,
            );
        }
        state.references.push({ id, kind, documentId, title });
      },
    }),
    removeReference: scopes.global({
      description: "Remove a link",
      input: RemoveReferenceInput,
      errors: [ProposalNotDraftError, ReferenceNotFoundError],
      reduce(state, _input, { action }) {
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        const index = state.references.findIndex(
          (reference) => reference.id === action.input.id,
        );
        if (index === -1)
          throw new ReferenceNotFoundError(
            `Reference ${action.input.id} not found`,
          );
        state.references.splice(index, 1);
      },
    }),
  }),
});
