/**
 * The Market approval operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  ApproveSizeInput,
  marketModel,
  ReopenSizeInput,
} from "../definition.js";
import {
  NothingCountedError,
  SizeNotApprovedError,
  SizeNotDraftError,
  SourceMissingError,
} from "../errors.js";

export const marketApproval = marketModel.module("approval", {
  operations: (scopes) => ({
    approveSize: scopes.global({
      description: "A person approves the figures for use outside the team",
      input: ApproveSizeInput,
      errors: [SizeNotDraftError, NothingCountedError, SourceMissingError],
      reduce(state, _input, { action }) {
        const { approvedBy, approvedAt } = action.input;
        if (state.sizeStatus !== "DRAFT")
          throw new SizeNotDraftError("Only draft figures can be approved");
        const counted = state.segments.filter(
          (s) => s.accounts != null && s.annualValue != null,
        );
        if (counted.length === 0)
          throw new NothingCountedError(
            "Count at least one segment before approving",
          );
        const missing = counted.find(
          (s) => !s.accountsSource || !s.annualValueSource,
        );
        if (missing)
          throw new SourceMissingError(
            `Add the sources for ${missing.name} before approving`,
          );
        state.sizeStatus = "APPROVED";
        state.sizeApprovedBy = approvedBy;
        state.sizeApprovedAt = approvedAt;
      },
    }),
    reopenSize: scopes.global({
      description:
        "Reopen approved figures to change them; they need approving again",
      input: ReopenSizeInput,
      errors: [SizeNotApprovedError],
      reduce(state, _input) {
        if (state.sizeStatus !== "APPROVED")
          throw new SizeNotApprovedError(
            "Only approved figures can be reopened",
          );
        state.sizeStatus = "DRAFT";
        state.sizeApprovedBy = null;
        state.sizeApprovedAt = null;
      },
    }),
  }),
});
