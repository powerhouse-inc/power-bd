/**
 * The Playbook claims operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddNeverClaimInput,
  playbookModel,
  RemoveNeverClaimInput,
  UpdateNeverClaimInput,
} from "../definition.js";

export const playbookClaims = playbookModel.module("claims", {
  description:
    "The never-claim list: what we must not say, why, and the phrases that would say it",
  operations: (scopes) => ({
    addNeverClaim: scopes.global({
      description:
        "Add a claim we must never make, with the phrases that would make it",
      input: AddNeverClaimInput,
      errors: {
        DuplicateNeverClaimIdError: {
          code: "DUPLICATE_NEVER_CLAIM_ID",
          description: "A never-claim item with this id already exists",
        },
      },
      reduce(
        state,
        _input,
        { action, errors: { DuplicateNeverClaimIdError } },
      ) {
        const { id, claim, reason, phrases } = action.input;
        if (state.neverClaims.some((item) => item.id === id))
          throw new DuplicateNeverClaimIdError(
            `Never-claim item ${id} already exists`,
          );
        state.neverClaims.push({ id, claim, reason: reason ?? null, phrases });
      },
    }),
    updateNeverClaim: scopes.global({
      description:
        "Change the claim, the reason or the phrases of a never-claim item",
      input: UpdateNeverClaimInput,
      errors: {
        NeverClaimNotFoundError: {
          code: "NEVER_CLAIM_NOT_FOUND",
          description: "No never-claim item has this id",
        },
      },
      reduce(state, _input, { action, errors: { NeverClaimNotFoundError } }) {
        const { id, claim, reason, phrases } = action.input;
        const item = state.neverClaims.find((candidate) => candidate.id === id);
        if (!item)
          throw new NeverClaimNotFoundError(`Never-claim item ${id} not found`);
        if (claim != null) item.claim = claim;
        if (reason !== undefined) item.reason = reason;
        if (phrases != null) item.phrases = phrases;
      },
    }),
    removeNeverClaim: scopes.global({
      description: "Take a claim off the never-claim list",
      input: RemoveNeverClaimInput,
      errors: {
        NeverClaimNotFoundError: {
          code: "NEVER_CLAIM_NOT_FOUND",
          description: "No never-claim item has this id",
        },
      },
      reduce(state, _input, { action, errors: { NeverClaimNotFoundError } }) {
        const { id } = action.input;
        const index = state.neverClaims.findIndex(
          (candidate) => candidate.id === id,
        );
        if (index === -1)
          throw new NeverClaimNotFoundError(`Never-claim item ${id} not found`);
        state.neverClaims.splice(index, 1);
      },
    }),
  }),
});
