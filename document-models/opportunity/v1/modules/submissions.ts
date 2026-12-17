/**
 * The Opportunity submissions operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  MarkSubmissionInput,
  opportunityModel,
  RecordSubmissionOutcomeInput,
} from "../definition.js";
import {
  AmountNeedsCurrencyError,
  DuplicateSubmissionIdError,
  OutcomeAlreadyRecordedError,
  StepNotFoundError,
  SubmissionNotFoundError,
} from "../errors.js";

export const opportunitySubmissions = opportunityModel.module("submissions", {
  description: "What was sent to the funder, and what came back",
  operations: (scopes) => ({
    markSubmission: scopes.global({
      description:
        "Mark a submission as sent. Its fields cannot change afterwards. People-only: an agent never submits",
      input: MarkSubmissionInput,
      errors: [
        DuplicateSubmissionIdError,
        StepNotFoundError.describe(
          "The submission names a step that does not exist",
        ),
      ],
      reduce(state, _input, { action }) {
        const { input } = action;
        if (state.submissions.some((s) => s.id === input.id))
          throw new DuplicateSubmissionIdError(
            `Submission ${input.id} already exists`,
          );
        if (input.stepId && !state.steps.some((s) => s.id === input.stepId))
          throw new StepNotFoundError(`Step ${input.stepId} not found`);

        state.submissions.push({
          id: input.id,
          stepId: input.stepId ?? null,
          submittedAt: input.submittedAt,
          where: input.where ?? null,
          submittedBy: input.submittedBy,
          outcome: null,
        });
      },
    }),
    recordSubmissionOutcome: scopes.global({
      description: "Record the funder's answer to a submission, once",
      input: RecordSubmissionOutcomeInput,
      errors: [
        SubmissionNotFoundError,
        OutcomeAlreadyRecordedError,
        AmountNeedsCurrencyError,
      ],
      reduce(state, _input, { action }) {
        const { input } = action;
        const submission = state.submissions.find((s) => s.id === input.id);
        if (!submission)
          throw new SubmissionNotFoundError(`Submission ${input.id} not found`);
        if (submission.outcome)
          throw new OutcomeAlreadyRecordedError(
            `The outcome of submission ${input.id} is already recorded`,
          );
        if (input.amount != null && input.currency == null)
          throw new AmountNeedsCurrencyError("An amount needs a currency");

        submission.outcome = {
          result: input.result,
          amount: input.amount ?? null,
          currency: input.currency ?? null,
          text: input.text ?? null,
          receivedAt: input.receivedAt,
        };
      },
    }),
  }),
});
