/**
 * The Opportunity dates operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddStepInput,
  opportunityModel,
  RemoveStepInput,
  TargetCutOffInput,
  UpdateStepInput,
} from "../definition.js";
import {
  CheckedDateRequiredError,
  DuplicateStepIdError,
  InvalidTimeZoneError,
  NotACutOffError,
  SourceRequiredError,
  StepInUseError,
  StepNotFoundError,
} from "../errors.js";

/**
 * UTC, or an IANA name of two or three parts. The name is checked for its form
 * only: runtimes carry different time-zone data, and a reducer must give the
 * same result wherever it replays.
 */
const TIME_ZONE_NAME =
  /^(?:UTC|[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+){1,2})$/;

function checkTimeZone(timeZone: string) {
  if (!TIME_ZONE_NAME.test(timeZone))
    throw new InvalidTimeZoneError(
      `"${timeZone}" is not a time zone name such as Europe/Zurich`,
    );
}

export const opportunityDates = opportunityModel.module("dates", {
  description:
    "The dated steps of the call: letters of intent, cut-offs, stages, interviews and the expected result",
  operations: (scopes) => ({
    addStep: scopes.global({
      description:
        "Add a dated step, in the funder's time zone, with where the date comes from and when it was last checked",
      input: AddStepInput,
      errors: [
        DuplicateStepIdError,
        InvalidTimeZoneError.describe(
          "The time zone is not an IANA name such as Europe/Zurich",
        ),
        SourceRequiredError.describe("A step needs a source"),
        CheckedDateRequiredError.describe(
          "A step needs the date it was checked",
        ),
      ],
      reduce(state, _input, { action }) {
        const { input } = action;
        if (state.steps.some((step) => step.id === input.id))
          throw new DuplicateStepIdError(`Step ${input.id} already exists`);
        checkTimeZone(input.timeZone);
        if (!input.source?.trim())
          throw new SourceRequiredError("A step needs a source");
        if (!input.checkedAt)
          throw new CheckedDateRequiredError(
            "A step needs the date it was checked",
          );

        state.steps.push({
          id: input.id,
          kind: input.kind,
          label: input.label,
          at: input.at,
          timeZone: input.timeZone,
          targeted: false,
          source: input.source,
          checkedAt: input.checkedAt,
        });
      },
    }),
    updateStep: scopes.global({
      description:
        "Change a step; a field left out is unchanged. A step that stops being a cut-off stops being targeted",
      input: UpdateStepInput,
      errors: [
        StepNotFoundError,
        InvalidTimeZoneError.describe(
          "The time zone is not an IANA name such as Europe/Zurich",
        ),
        SourceRequiredError.describe("A step needs a source"),
        CheckedDateRequiredError.describe(
          "A step needs the date it was checked",
        ),
      ],
      reduce(state, _input, { action }) {
        const { input } = action;
        const step = state.steps.find((s) => s.id === input.id);
        if (!step) throw new StepNotFoundError(`Step ${input.id} not found`);
        if (input.timeZone != null) checkTimeZone(input.timeZone);
        if (input.source != null && !input.source.trim())
          throw new SourceRequiredError("A step needs a source");

        if (input.kind != null) {
          step.kind = input.kind;
          if (input.kind !== "CUT_OFF") step.targeted = false;
        }
        if (input.label != null) step.label = input.label;
        if (input.at != null) step.at = input.at;
        if (input.timeZone != null) step.timeZone = input.timeZone;
        if (input.source != null) step.source = input.source;
        if (input.checkedAt != null) step.checkedAt = input.checkedAt;
      },
    }),
    removeStep: scopes.global({
      description: "Remove a step that no submission names",
      input: RemoveStepInput,
      errors: [StepNotFoundError, StepInUseError],
      reduce(state, _input, { action }) {
        const index = state.steps.findIndex((s) => s.id === action.input.id);
        if (index === -1)
          throw new StepNotFoundError(`Step ${action.input.id} not found`);
        if (state.submissions.some((s) => s.stepId === action.input.id))
          throw new StepInUseError(
            `Step ${action.input.id} is named by a submission and cannot be removed`,
          );
        state.steps.splice(index, 1);
      },
    }),
    targetCutOff: scopes.global({
      description:
        "Mark a cut-off as the one we aim for; any other target is cleared",
      input: TargetCutOffInput,
      errors: [StepNotFoundError, NotACutOffError],
      reduce(state, _input, { action }) {
        const step = state.steps.find((s) => s.id === action.input.id);
        if (!step)
          throw new StepNotFoundError(`Step ${action.input.id} not found`);
        if (step.kind !== "CUT_OFF")
          throw new NotACutOffError("Only a cut-off can be targeted");
        for (const other of state.steps) other.targeted = other.id === step.id;
      },
    }),
  }),
});
