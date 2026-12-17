/**
 * The Opportunity conditions operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddConditionInput,
  MarkConditionInput,
  opportunityModel,
  RemoveConditionInput,
  UpdateConditionInput,
} from "../definition.js";
import {
  CheckedDateRequiredError,
  ConditionNotFoundError,
  DuplicateConditionIdError,
  SourceRequiredError,
} from "../errors.js";

export const opportunityConditions = opportunityModel.module("conditions", {
  description:
    "What the funder requires of an applicant, and whether we meet it",
  operations: (scopes) => ({
    addCondition: scopes.global({
      description:
        "Add a condition, with the decisions it waits on and the company-fact notes it relies on",
      input: AddConditionInput,
      errors: [
        DuplicateConditionIdError,
        SourceRequiredError.describe("A condition needs a source"),
        CheckedDateRequiredError.describe(
          "A condition needs the date it was checked",
        ),
      ],
      reduce(state, _input, { action }) {
        const { input } = action;
        if (state.conditions.some((c) => c.id === input.id))
          throw new DuplicateConditionIdError(
            `Condition ${input.id} already exists`,
          );
        if (!input.source?.trim())
          throw new SourceRequiredError("A condition needs a source");
        if (!input.checkedAt)
          throw new CheckedDateRequiredError(
            "A condition needs the date it was checked",
          );

        state.conditions.push({
          id: input.id,
          kind: input.kind,
          text: input.text,
          state: input.state ?? "UNKNOWN",
          decisionIds: input.decisionIds ?? [],
          factNotes: input.factNotes ?? [],
          source: input.source,
          checkedAt: input.checkedAt,
        });
      },
    }),
    updateCondition: scopes.global({
      description:
        "Change a condition; a field left out is unchanged, and a list given replaces the list",
      input: UpdateConditionInput,
      errors: [
        ConditionNotFoundError,
        SourceRequiredError.describe("A condition needs a source"),
        CheckedDateRequiredError.describe(
          "A condition needs the date it was checked",
        ),
      ],
      reduce(state, _input, { action }) {
        const { input } = action;
        const condition = state.conditions.find((c) => c.id === input.id);
        if (!condition)
          throw new ConditionNotFoundError(`Condition ${input.id} not found`);
        if (input.source != null && !input.source.trim())
          throw new SourceRequiredError("A condition needs a source");

        if (input.kind != null) condition.kind = input.kind;
        if (input.text != null) condition.text = input.text;
        if (input.decisionIds != null)
          condition.decisionIds = input.decisionIds;
        if (input.factNotes != null) condition.factNotes = input.factNotes;
        if (input.source != null) condition.source = input.source;
        if (input.checkedAt != null) condition.checkedAt = input.checkedAt;
      },
    }),
    removeCondition: scopes.global({
      description: "Remove a condition",
      input: RemoveConditionInput,
      errors: [ConditionNotFoundError],
      reduce(state, _input, { action }) {
        const index = state.conditions.findIndex(
          (c) => c.id === action.input.id,
        );
        if (index === -1)
          throw new ConditionNotFoundError(
            `Condition ${action.input.id} not found`,
          );
        state.conditions.splice(index, 1);
      },
    }),
    markCondition: scopes.global({
      description:
        "Record whether a condition is met, and when that was checked",
      input: MarkConditionInput,
      errors: [ConditionNotFoundError],
      reduce(state, _input, { action }) {
        const { id, state: next, checkedAt } = action.input;
        const condition = state.conditions.find((c) => c.id === id);
        if (!condition)
          throw new ConditionNotFoundError(`Condition ${id} not found`);
        condition.state = next;
        condition.checkedAt = checkedAt;
      },
    }),
  }),
});
