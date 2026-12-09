/**
 * The Decision details operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  decisionModel,
  SetDecideByInput,
  SetDecisionOwnerInput,
  SetQuestionInput,
} from "../definition.js";

export const decisionDetails = decisionModel.module("details", {
  description: "The question, who owns it and the day it is needed by",
  operations: (scopes) => ({
    setQuestion: scopes.global({
      description:
        "Set the question. The context changes only when it is given, and null clears it",
      input: SetQuestionInput,
      reduce(state, _input, { action }) {
        const { question, context } = action.input;
        state.question = question;
        if (context !== undefined) state.context = context;
      },
    }),
    setDecisionOwner: scopes.global({
      description:
        "Give the decision to a team member. Null leaves it without an owner",
      input: SetDecisionOwnerInput,
      reduce(state, _input, { action }) {
        const { owner } = action.input;
        if (owner !== undefined) state.owner = owner;
      },
    }),
    setDecideBy: scopes.global({
      description: "Set the day the decision is needed by. Null removes it",
      input: SetDecideByInput,
      reduce(state, _input, { action }) {
        const { decideBy } = action.input;
        if (decideBy !== undefined) state.decideBy = decideBy;
      },
    }),
  }),
});
