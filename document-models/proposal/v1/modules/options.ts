/**
 * The Proposal options operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddAdjustmentInput,
  AddOptionInput,
  proposalModel,
  RemoveAdjustmentInput,
  RemoveOptionInput,
  UpdateOptionInput,
} from "../definition.js";
import {
  CurrencyNotSetError,
  AmountCurrencyMismatchError,
  AdjustmentNotFoundError,
  DuplicateAdjustmentIdError,
  DuplicateOptionIdError,
  DuplicateOptionPackageError,
  OptionNotFoundError,
  ProposalNotDraftError,
  UnknownOptionPackageError,
} from "../errors.js";
import { checkAmountCurrency } from "../reducers/shared.js";

function checkPackages(known: { id: string }[], packageIds: string[]) {
  packageIds.forEach((id, index) => {
    if (!known.some((p) => p.id === id))
      throw new UnknownOptionPackageError(`Package ${id} not found`);
    if (packageIds.indexOf(id) !== index)
      throw new DuplicateOptionPackageError(
        `Package ${id} is named twice in the option`,
      );
  });
}

export const proposalOptions = proposalModel.module("options", {
  description: "The choices the client is offered, and their adjustments",
  operations: (scopes) => ({
    addOption: scopes.global({
      description: "Add an option naming the packages it contains",
      input: AddOptionInput,
      errors: [
        ProposalNotDraftError,
        DuplicateOptionIdError,
        UnknownOptionPackageError,
        DuplicateOptionPackageError,
      ],
      reduce(state, _input, { action }) {
        const { id, label, packageIds } = action.input;
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        if (state.options.some((o) => o.id === id))
          throw new DuplicateOptionIdError(`Option ${id} already exists`);
        checkPackages(state.packages, packageIds);
        state.options.push({ id, label, packageIds, adjustments: [] });
      },
    }),
    updateOption: scopes.global({
      description:
        "Change an option's label or packages; a field left out is unchanged",
      input: UpdateOptionInput,
      errors: [
        ProposalNotDraftError,
        OptionNotFoundError,
        UnknownOptionPackageError,
        DuplicateOptionPackageError,
      ],
      reduce(state, _input, { action }) {
        const { id, label, packageIds } = action.input;
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        const option = state.options.find((o) => o.id === id);
        if (!option) throw new OptionNotFoundError(`Option ${id} not found`);
        if (packageIds != null) checkPackages(state.packages, packageIds);
        if (label != null) option.label = label;
        if (packageIds != null) option.packageIds = packageIds;
      },
    }),
    removeOption: scopes.global({
      description: "Remove an option",
      input: RemoveOptionInput,
      errors: [ProposalNotDraftError, OptionNotFoundError],
      reduce(state, _input, { action }) {
        const { id } = action.input;
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        const index = state.options.findIndex((o) => o.id === id);
        if (index === -1)
          throw new OptionNotFoundError(`Option ${id} not found`);
        state.options.splice(index, 1);
      },
    }),
    addAdjustment: scopes.global({
      description:
        "Add an adjustment to an option; a negative amount is a discount",
      input: AddAdjustmentInput,
      errors: [
        ProposalNotDraftError,
        OptionNotFoundError,
        DuplicateAdjustmentIdError,
        CurrencyNotSetError,
        AmountCurrencyMismatchError,
      ],
      reduce(state, _input, { action }) {
        const { optionId, id, label, amount, currency, condition } =
          action.input;
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        const option = state.options.find((o) => o.id === optionId);
        if (!option)
          throw new OptionNotFoundError(`Option ${optionId} not found`);
        if (state.options.some((o) => o.adjustments.some((a) => a.id === id)))
          throw new DuplicateAdjustmentIdError(
            `Adjustment ${id} already exists`,
          );
        checkAmountCurrency(state, [amount], currency);
        option.adjustments.push({
          id,
          label,
          amount,
          condition: condition ?? null,
        });
      },
    }),
    removeAdjustment: scopes.global({
      description: "Remove an adjustment from an option",
      input: RemoveAdjustmentInput,
      errors: [
        ProposalNotDraftError,
        OptionNotFoundError,
        AdjustmentNotFoundError,
      ],
      reduce(state, _input, { action }) {
        const { optionId, id } = action.input;
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        const option = state.options.find((o) => o.id === optionId);
        if (!option)
          throw new OptionNotFoundError(`Option ${optionId} not found`);
        const index = option.adjustments.findIndex((a) => a.id === id);
        if (index === -1)
          throw new AdjustmentNotFoundError(
            `Adjustment ${id} not found in option ${optionId}`,
          );
        option.adjustments.splice(index, 1);
      },
    }),
  }),
});
