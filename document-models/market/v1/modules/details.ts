/**
 * The Market details operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import { marketModel, SetMarketDetailsInput } from "../definition.js";
import { FiguresApprovedError, InvalidHorizonError } from "../errors.js";

export const marketDetails = marketModel.module("details", {
  operations: (scopes) => ({
    setMarketDetails: scopes.global({
      description:
        "Name and describe the market, and set its currency and horizon; a field left out stays as it is",
      input: SetMarketDetailsInput,
      errors: [InvalidHorizonError, FiguresApprovedError],
      reduce(state, _input, { action }) {
        const { name, description, geography, currency, horizonYears } =
          action.input;
        if (horizonYears != null && horizonYears < 1)
          throw new InvalidHorizonError("The horizon is at least one year");
        const changesFigures =
          (currency !== undefined && currency !== state.currency) ||
          (horizonYears !== undefined && horizonYears !== state.horizonYears);
        if (changesFigures && state.sizeStatus === "APPROVED")
          throw new FiguresApprovedError("Reopen the figures to change them");
        if (name !== undefined) state.name = name ?? null;
        if (description !== undefined) state.description = description ?? null;
        if (geography !== undefined) state.geography = geography ?? null;
        if (currency !== undefined) state.currency = currency ?? null;
        if (horizonYears !== undefined)
          state.horizonYears = horizonYears ?? null;
      },
    }),
  }),
});
