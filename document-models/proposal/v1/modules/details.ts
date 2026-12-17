/**
 * The Proposal details operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  proposalModel,
  SetProposalDetailsInput,
  SetProposalPartiesInput,
} from "../definition.js";
import { CurrencyLockedError, ProposalNotDraftError } from "../errors.js";

import { hasAmount } from "../reducers/shared.js";

export const proposalDetails = proposalModel.module("details", {
  description: "What the proposal is, and who it is between",
  operations: (scopes) => ({
    setProposalDetails: scopes.global({
      description:
        "Set the title, the code, the currency, the valid-until date, the two flags and the proposal this one revises; a field left out is unchanged",
      input: SetProposalDetailsInput,
      errors: [ProposalNotDraftError, CurrencyLockedError],
      reduce(state, _input, { action }) {
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        const input = action.input;
        if (
          input.currency !== undefined &&
          input.currency !== state.currency &&
          hasAmount(state)
        )
          throw new CurrencyLockedError(
            "The currency cannot change while an amount exists",
          );
        if (input.title !== undefined) state.title = input.title;
        if (input.code !== undefined) state.code = input.code;
        if (input.currency !== undefined) state.currency = input.currency;
        if (input.validUntil !== undefined) state.validUntil = input.validUntil;
        if (input.revisesProposalId !== undefined)
          state.revisesProposalId = input.revisesProposalId;
        if (input.bindingOnSignature != null)
          state.bindingOnSignature = input.bindingOnSignature;
        if (input.processesPersonalData != null)
          state.processesPersonalData = input.processesPersonalData;
      },
    }),
    setProposalParties: scopes.global({
      description:
        "Set the lead, the recipient and our contracting entity; a field left out is unchanged",
      input: SetProposalPartiesInput,
      errors: [ProposalNotDraftError],
      reduce(state, _input, { action }) {
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be edited",
          );
        const input = action.input;
        if (input.leadId !== undefined) state.leadId = input.leadId;
        if (input.recipient !== undefined)
          state.recipient = input.recipient && {
            contactId: input.recipient.contactId,
            personId: input.recipient.personId ?? null,
          };
        if (input.contractingEntity !== undefined)
          state.contractingEntity = input.contractingEntity && {
            id: input.contractingEntity.id,
            title: input.contractingEntity.title,
          };
      },
    }),
  }),
});
