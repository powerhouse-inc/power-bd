/**
 * The Opportunity limits operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  ClearAttemptLimitInput,
  opportunityModel,
  SetApplyingEntityInput,
  SetAttemptLimitInput,
} from "../definition.js";
import {
  CheckedDateRequiredError,
  InvalidAttemptLimitError,
  SourceRequiredError,
} from "../errors.js";

export const opportunityLimits = opportunityModel.module("limits", {
  description: "The call's cap on attempts, and the entity that applies",
  operations: (scopes) => ({
    setAttemptLimit: scopes.global({
      description:
        "Set the maximum number of attempts, whether a withdrawn submission counts, and where the limit comes from",
      input: SetAttemptLimitInput,
      errors: [
        InvalidAttemptLimitError,
        SourceRequiredError.describe("An attempt limit needs a source"),
        CheckedDateRequiredError.describe(
          "An attempt limit needs the date it was checked",
        ),
      ],
      reduce(state, _input, { action }) {
        const { max, withdrawnCounts, source, checkedAt } = action.input;
        if (max < 1)
          throw new InvalidAttemptLimitError("The limit must be at least 1");
        if (!source?.trim())
          throw new SourceRequiredError("An attempt limit needs a source");
        if (!checkedAt)
          throw new CheckedDateRequiredError(
            "An attempt limit needs the date it was checked",
          );
        state.attemptLimit = { max, withdrawnCounts, source, checkedAt };
      },
    }),
    clearAttemptLimit: scopes.global({
      description: "Record that the call has no limit",
      input: ClearAttemptLimitInput,
      reduce(state, _input) {
        state.attemptLimit = null;
      },
    }),
    setApplyingEntity: scopes.global({
      description:
        "Set the company-fact note that names the applying entity, or clear it",
      input: SetApplyingEntityInput,
      reduce(state, _input, { action }) {
        state.applyingEntity = action.input.entity ?? null;
      },
    }),
  }),
});
