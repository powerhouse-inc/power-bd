/**
 * The Opportunity details operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  opportunityModel,
  SetFitInput,
  SetOpportunityDetailsInput,
  SetOwnerInput,
} from "../definition.js";
import {
  AmountNeedsCurrencyError,
  InvalidFundingRateError,
  OwnerRequiredError,
} from "../errors.js";

export const opportunityDetails = opportunityModel.module("details", {
  description: "What the funder offers, what we think of it and who owns it",
  operations: (scopes) => ({
    setOpportunityDetails: scopes.global({
      description:
        "Set the opportunity's name, funder, programme, round, instrument, amount with its currency, funding rate, where to apply and whether it is rolling; a field left out is unchanged",
      input: SetOpportunityDetailsInput,
      errors: [AmountNeedsCurrencyError, InvalidFundingRateError],
      reduce(state, _input, { action }) {
        const { input } = action;
        const amount = input.amount === undefined ? state.amount : input.amount;
        const currency =
          input.currency === undefined ? state.currency : input.currency;
        if (amount != null && currency == null)
          throw new AmountNeedsCurrencyError("An amount needs a currency");
        if (
          input.fundingRate != null &&
          (input.fundingRate < 0 || input.fundingRate > 100)
        )
          throw new InvalidFundingRateError(
            "The funding rate is a percentage between 0 and 100",
          );

        if (input.name !== undefined) state.name = input.name;
        if (input.funderId !== undefined) state.funderId = input.funderId;
        if (input.programme !== undefined) state.programme = input.programme;
        if (input.roundLabel !== undefined) state.roundLabel = input.roundLabel;
        if (input.roundOpenedAt !== undefined)
          state.roundOpenedAt = input.roundOpenedAt;
        if (input.instrument !== undefined) state.instrument = input.instrument;
        if (input.amount !== undefined) state.amount = input.amount;
        if (input.currency !== undefined) state.currency = input.currency;
        if (input.fundingRate !== undefined)
          state.fundingRate = input.fundingRate;
        if (input.whereToApply !== undefined)
          state.whereToApply = input.whereToApply;
        if (input.rolling != null) state.rolling = input.rolling;
      },
    }),
    setOwner: scopes.global({
      description:
        "Set the team member who owns the opportunity, or clear the owner",
      input: SetOwnerInput,
      errors: [OwnerRequiredError],
      reduce(state, _input, { action }) {
        const { owner } = action.input;
        if (
          owner == null &&
          state.status !== "WATCHING" &&
          state.status !== "TO_EVALUATE"
        )
          throw new OwnerRequiredError(
            "An opportunity past to evaluate needs an owner",
          );
        state.owner = owner ?? null;
      },
    }),
    setFit: scopes.global({
      description:
        "Record our fit and the vault note that holds the reasoning; a field left out is unchanged",
      input: SetFitInput,
      reduce(state, _input, { action }) {
        const { input } = action;
        if (input.fit !== undefined) state.fit = input.fit;
        if (input.reasoning !== undefined) state.fitReasoning = input.reasoning;
      },
    }),
  }),
});
