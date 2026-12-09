/**
 * The Decision status operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AnswerDecisionInput,
  decisionModel,
  ReopenDecisionInput,
  WithdrawDecisionInput,
} from "../definition.js";

export const decisionStatus = decisionModel.module("status", {
  description: "Answering, reopening and withdrawing the decision",
  operations: (scopes) => ({
    answerDecision: scopes.global({
      description:
        "Record the answer a person gave, with who gave it and when. People-only: an agent never answers a decision",
      input: AnswerDecisionInput,
      errors: {
        DecisionNotOpenError: {
          code: "DECISION_NOT_OPEN",
          description: "Only an open decision can be answered",
        },
        AnswerRequiredError: {
          code: "ANSWER_REQUIRED",
          description: "The answer needs text",
        },
      },
      reduce(
        state,
        _input,
        { action, errors: { AnswerRequiredError, DecisionNotOpenError } },
      ) {
        const { answer, answeredBy, answeredAt } = action.input;
        if (state.status !== "OPEN")
          throw new DecisionNotOpenError(
            "Only an open decision can be answered",
          );
        if (answer.trim() === "")
          throw new AnswerRequiredError("The answer needs text");
        state.status = "ANSWERED";
        state.answer = answer;
        state.answeredBy = answeredBy;
        state.answeredAt = answeredAt;
      },
    }),
    reopenDecision: scopes.global({
      description:
        "Open an answered decision again. The answer leaves the state and stays in the signed history",
      input: ReopenDecisionInput,
      errors: {
        DecisionNotAnsweredError: {
          code: "DECISION_NOT_ANSWERED",
          description: "Only an answered decision can be reopened",
        },
      },
      reduce(state, _input, { action, errors: { DecisionNotAnsweredError } }) {
        if (state.status !== "ANSWERED")
          throw new DecisionNotAnsweredError(
            "Only an answered decision can be reopened",
          );
        state.status = "OPEN";
        state.answer = null;
        state.answeredBy = null;
        state.answeredAt = null;
        state.reason = action.input.reason ?? null;
      },
    }),
    withdrawDecision: scopes.global({
      description:
        "Withdraw an open decision that is no longer needed. Withdrawal is final",
      input: WithdrawDecisionInput,
      errors: {
        DecisionNotOpenError: {
          code: "DECISION_NOT_OPEN",
          description: "Only an open decision can be withdrawn",
        },
      },
      reduce(state, _input, { action, errors: { DecisionNotOpenError } }) {
        if (state.status !== "OPEN")
          throw new DecisionNotOpenError(
            "Only an open decision can be withdrawn",
          );
        state.status = "WITHDRAWN";
        state.reason = action.input.reason ?? null;
      },
    }),
  }),
});
