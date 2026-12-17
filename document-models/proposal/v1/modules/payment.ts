/**
 * The Proposal payment operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddPaymentStepInput,
  proposalModel,
  RemovePaymentStepInput,
  UpdatePaymentStepInput,
} from "../definition.js";
import {
  DuplicatePaymentStepIdError,
  InvalidPercentageError,
  PaymentDateRequiredError,
  PaymentStepNotFoundError,
  ProposalNotDraftError,
} from "../errors.js";

function checkStep(percentage: number, trigger: string, date: string | null) {
  if (percentage < 0 || percentage > 100)
    throw new InvalidPercentageError("A percentage is between 0 and 100");
  if (trigger === "ON_DATE" && date == null)
    throw new PaymentDateRequiredError("A step paid on a date needs the date");
}

export const proposalPayment = proposalModel.module("payment", {
  description: "When the client pays, in percentages",
  operations: (scopes) => ({
    addPaymentStep: scopes.global({
      description: "Add a payment step",
      input: AddPaymentStepInput,
      errors: [
        ProposalNotDraftError,
        DuplicatePaymentStepIdError,
        InvalidPercentageError,
        PaymentDateRequiredError,
      ],
      reduce(state, _input, { action }) {
        const { id, label, trigger, percentage, date } = action.input;
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        if (state.paymentSteps.some((s) => s.id === id))
          throw new DuplicatePaymentStepIdError(
            `Payment step ${id} already exists`,
          );
        checkStep(percentage, trigger, date ?? null);
        state.paymentSteps.push({
          id,
          label,
          trigger,
          percentage,
          date: trigger === "ON_DATE" ? date! : null,
        });
      },
    }),
    updatePaymentStep: scopes.global({
      description: "Change a payment step; a field left out is unchanged",
      input: UpdatePaymentStepInput,
      errors: [
        ProposalNotDraftError,
        PaymentStepNotFoundError,
        InvalidPercentageError,
        PaymentDateRequiredError,
      ],
      reduce(state, _input, { action }) {
        const input = action.input;
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        const step = state.paymentSteps.find((s) => s.id === input.id);
        if (!step)
          throw new PaymentStepNotFoundError(
            `Payment step ${input.id} not found`,
          );
        const trigger = input.trigger ?? step.trigger;
        const percentage = input.percentage ?? step.percentage;
        const date =
          (input.date !== undefined ? input.date : step.date) ?? null;
        checkStep(percentage, trigger, date);
        step.label = input.label ?? step.label;
        step.trigger = trigger;
        step.percentage = percentage;
        step.date = trigger === "ON_DATE" ? date : null;
      },
    }),
    removePaymentStep: scopes.global({
      description: "Remove a payment step",
      input: RemovePaymentStepInput,
      errors: [ProposalNotDraftError, PaymentStepNotFoundError],
      reduce(state, _input, { action }) {
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        const index = state.paymentSteps.findIndex(
          (s) => s.id === action.input.id,
        );
        if (index === -1)
          throw new PaymentStepNotFoundError(
            `Payment step ${action.input.id} not found`,
          );
        state.paymentSteps.splice(index, 1);
      },
    }),
  }),
});
