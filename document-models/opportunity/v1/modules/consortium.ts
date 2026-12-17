/**
 * The Opportunity consortium operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddPartnerInput,
  opportunityModel,
  RemovePartnerInput,
  SetCoordinatorInput,
  UpdatePartnerInput,
} from "../definition.js";
import { DuplicatePartnerIdError, PartnerNotFoundError } from "../errors.js";

export const opportunityConsortium = opportunityModel.module("consortium", {
  description: "The coordinator and the partners of a consortium call",
  operations: (scopes) => ({
    setCoordinator: scopes.global({
      description:
        "Set the organisation that coordinates the consortium, or clear it",
      input: SetCoordinatorInput,
      reduce(state, _input, { action }) {
        state.coordinatorId = action.input.coordinatorId ?? null;
      },
    }),
    addPartner: scopes.global({
      description:
        "Add a partner organisation with its role, country, status and partnership lead",
      input: AddPartnerInput,
      errors: [DuplicatePartnerIdError],
      reduce(state, _input, { action }) {
        const { input } = action;
        if (state.partners.some((p) => p.id === input.id))
          throw new DuplicatePartnerIdError(
            `Partner ${input.id} already exists`,
          );
        state.partners.push({
          id: input.id,
          organisationId: input.organisationId,
          role: input.role ?? null,
          country: input.country ?? null,
          status: input.status ?? "ASKED",
          leadId: input.leadId ?? null,
        });
      },
    }),
    updatePartner: scopes.global({
      description:
        "Change a partner; a field left out is unchanged, and null clears an optional field",
      input: UpdatePartnerInput,
      errors: [PartnerNotFoundError],
      reduce(state, _input, { action }) {
        const { input } = action;
        const partner = state.partners.find((p) => p.id === input.id);
        if (!partner)
          throw new PartnerNotFoundError(`Partner ${input.id} not found`);
        if (input.organisationId != null)
          partner.organisationId = input.organisationId;
        if (input.role !== undefined) partner.role = input.role;
        if (input.country !== undefined) partner.country = input.country;
        if (input.status != null) partner.status = input.status;
        if (input.leadId !== undefined) partner.leadId = input.leadId;
      },
    }),
    removePartner: scopes.global({
      description: "Remove a partner from the consortium",
      input: RemovePartnerInput,
      errors: [PartnerNotFoundError],
      reduce(state, _input, { action }) {
        const index = state.partners.findIndex((p) => p.id === action.input.id);
        if (index === -1)
          throw new PartnerNotFoundError(
            `Partner ${action.input.id} not found`,
          );
        state.partners.splice(index, 1);
      },
    }),
  }),
});
