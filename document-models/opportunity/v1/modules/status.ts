/**
 * The Opportunity status operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  ClearBlockedInput,
  DecideGoNoGoInput,
  opportunityModel,
  SetBlockedInput,
  SetDecideByInput,
  SetExpectedOpeningInput,
  SetOpportunityStatusInput,
} from "../definition.js";
import type { OpportunityStatusOperations } from "../names.js";
import {
  BlockerRequiredError,
  ClosingReasonRequiredError,
  DeciderRequiredError,
  DecisionReasonRequiredError,
  GoNoGoDecisionRequiredError,
  GoNoGoNotAllowedError,
  InvalidStatusMoveError,
  NotBlockedError,
  NotPreparingError,
  OpportunityClosedError,
  OwnerRequiredError,
  SubmissionRequiredError,
} from "../errors.js";

type Status = Parameters<
  OpportunityStatusOperations["setOpportunityStatusOperation"]
>[0]["status"];

const CLOSED: Status[] = ["AWARDED", "REJECTED", "WITHDRAWN", "NO_GO"];

/** The moves by hand. Preparing for the first time and no-go are not here: only the decision reaches them. */
const MOVES: Partial<Record<Status, Status[]>> = {
  WATCHING: ["TO_EVALUATE"],
  TO_EVALUATE: ["WATCHING", "DECIDING"],
  DECIDING: ["TO_EVALUATE", "WATCHING"],
  PREPARING: ["SUBMITTED", "WITHDRAWN"],
  SUBMITTED: ["NEXT_STAGE", "AWARDED", "REJECTED", "WITHDRAWN"],
  NEXT_STAGE: ["NEXT_STAGE", "PREPARING", "AWARDED", "REJECTED", "WITHDRAWN"],
};

const NEEDS_OWNER = "An opportunity past to evaluate needs an owner";

export const opportunityStatus = opportunityModel.module("status", {
  description:
    "How far the opportunity has got: its status, the go-or-no-go decision, the blocked flag, and the decide-by and expected-opening dates",
  operations: (scopes) => ({
    setOpportunityStatus: scopes.global({
      description:
        "Move the opportunity by hand, along the moves the status rules allow",
      input: SetOpportunityStatusInput,
      errors: [
        OpportunityClosedError,
        GoNoGoDecisionRequiredError,
        InvalidStatusMoveError,
        OwnerRequiredError,
        ClosingReasonRequiredError,
        SubmissionRequiredError,
      ],
      reduce(state, _input, { action }) {
        const { status, reason, changedAt } = action.input;
        const from = state.status;
        if (CLOSED.includes(from))
          throw new OpportunityClosedError("A closed opportunity is final");
        if (
          status === "NO_GO" ||
          (status === "PREPARING" &&
            (from === "TO_EVALUATE" || from === "DECIDING"))
        )
          throw new GoNoGoDecisionRequiredError(
            "Preparing for the first time and no-go are reached only through the go-or-no-go decision",
          );
        if (!MOVES[from]?.includes(status))
          throw new InvalidStatusMoveError(
            `An opportunity cannot move from ${from} to ${status}`,
          );
        if (status !== "WATCHING" && status !== "TO_EVALUATE" && !state.owner)
          throw new OwnerRequiredError(NEEDS_OWNER);
        if (
          from === "PREPARING" &&
          status === "SUBMITTED" &&
          !state.submissions.some((s) => !s.outcome)
        )
          throw new SubmissionRequiredError(
            "Submitting needs a submission that has no outcome yet",
          );
        const closing = status === "REJECTED" || status === "WITHDRAWN";
        if (closing && !reason?.trim())
          throw new ClosingReasonRequiredError(
            "A rejected or withdrawn opportunity needs a reason",
          );

        const closes = closing || status === "AWARDED";
        state.status = status;
        state.statusReason = closes ? (reason ?? null) : null;
        state.closedAt = closes ? changedAt : null;
        if (from === "PREPARING") state.blocked = null;
      },
    }),
    decideGoNoGo: scopes.global({
      description:
        "Record the go-or-no-go decision: go starts preparing, no-go closes the opportunity. People-only: an agent never decides go or no-go",
      input: DecideGoNoGoInput,
      errors: [
        GoNoGoNotAllowedError,
        OwnerRequiredError,
        DeciderRequiredError,
        DecisionReasonRequiredError,
      ],
      reduce(state, _input, { action }) {
        const { id, decision, decidedBy, reason, attemptsLeft, decidedAt } =
          action.input;
        if (state.status !== "TO_EVALUATE" && state.status !== "DECIDING")
          throw new GoNoGoNotAllowedError(
            "Go or no-go is decided while the opportunity is to evaluate or deciding",
          );
        if (!state.owner) throw new OwnerRequiredError(NEEDS_OWNER);
        if (!decidedBy)
          throw new DeciderRequiredError(
            "The go-or-no-go decision needs a decider",
          );
        if (!reason.trim())
          throw new DecisionReasonRequiredError(
            "The go-or-no-go decision needs a reason",
          );

        state.goNoGoDecisions.push({
          id,
          decision,
          decidedBy,
          reason,
          attemptsLeft: attemptsLeft ?? null,
          decidedAt,
        });
        if (decision === "GO") {
          state.status = "PREPARING";
        } else {
          state.status = "NO_GO";
          state.statusReason = reason;
          state.closedAt = decidedAt;
        }
      },
    }),
    setBlocked: scopes.global({
      description:
        "Flag a preparing opportunity as blocked, naming a company decision, a short text or both",
      input: SetBlockedInput,
      errors: [NotPreparingError, BlockerRequiredError],
      reduce(state, _input, { action }) {
        const { decisionId, text } = action.input;
        if (state.status !== "PREPARING")
          throw new NotPreparingError(
            "An opportunity can be blocked only while preparing",
          );
        if (!decisionId && !text?.trim())
          throw new BlockerRequiredError(
            "Blocked must name a decision or a text",
          );
        state.blocked = { decisionId: decisionId ?? null, text: text ?? null };
      },
    }),
    clearBlocked: scopes.global({
      description: "Lift the block. The status stays where it was",
      input: ClearBlockedInput,
      errors: [NotBlockedError],
      reduce(state, _input) {
        if (!state.blocked)
          throw new NotBlockedError("The opportunity is not blocked");
        state.blocked = null;
      },
    }),
    setDecideBy: scopes.global({
      description:
        "Set the day by which go or no-go must be decided. Null removes it",
      input: SetDecideByInput,
      reduce(state, _input, { action }) {
        state.decideBy = action.input.decideBy ?? null;
      },
    }),
    setExpectedOpening: scopes.global({
      description:
        "Set the day the next round is expected to open, for a watched opportunity. Null removes it",
      input: SetExpectedOpeningInput,
      reduce(state, _input, { action }) {
        state.expectedOpening = action.input.expectedOpening ?? null;
      },
    }),
  }),
});
