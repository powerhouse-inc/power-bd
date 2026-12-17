/**
 * The Lead details operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  leadModel,
  SetExpectedCloseInput,
  SetLeadDetailsInput,
  SetLeadSourceInput,
  SetOwnerInput,
} from "../definition.js";
import {
  InvestorLeadLimitError,
  OrganisationRequiredError,
  OwnerRequiredError,
} from "../errors.js";

export const leadDetails = leadModel.module("details", {
  description:
    "Who the lead is with, what kind of relationship it is and who owns it",
  operations: (scopes) => ({
    setLeadDetails: scopes.global({
      description:
        "Set the lead's name, kind and organisation; a field left out is unchanged",
      input: SetLeadDetailsInput,
      errors: [
        OrganisationRequiredError,
        InvestorLeadLimitError.describe(
          "An investor lead goes no further than met, so a lead at proposal or won cannot become one",
        ),
      ],
      reduce(state, _input, { action }) {
        const { name, kind, organisationId } = action.input;
        if (organisationId === null && state.status !== "TO_CONTACT")
          throw new OrganisationRequiredError(
            "A lead past to contact needs an organisation",
          );
        const reached =
          state.status === "PARKED" ? state.parkedFrom : state.status;
        if (
          kind === "INVESTOR" &&
          (reached === "PROPOSAL" || reached === "WON")
        )
          throw new InvestorLeadLimitError(
            "An investor lead goes no further than met",
          );
        if (name !== undefined) state.name = name;
        if (kind !== undefined) state.kind = kind;
        if (organisationId !== undefined) state.organisationId = organisationId;
      },
    }),
    setOwner: scopes.global({
      description: "Set the team member who owns the lead, or clear the owner",
      input: SetOwnerInput,
      errors: [OwnerRequiredError],
      reduce(state, _input, { action }) {
        const owner = action.input.owner ?? null;
        if (owner === null && state.status !== "TO_CONTACT")
          throw new OwnerRequiredError("A lead past to contact needs an owner");
        state.owner = owner;
      },
    }),
    setLeadSource: scopes.global({
      description:
        "Say where the lead came from: the channel, and the event, person or campaign; a field left out stays as it is",
      input: SetLeadSourceInput,
      reduce(state, _input, { action }) {
        const { source, sourceDetail } = action.input;
        if (source !== undefined) state.source = source ?? null;
        if (sourceDetail !== undefined)
          state.sourceDetail = sourceDetail?.trim() || null;
      },
    }),
    setExpectedClose: scopes.global({
      description: "Set the day we expect to close the lead; null clears it",
      input: SetExpectedCloseInput,
      reduce(state, _input, { action }) {
        state.expectedCloseDate = action.input.expectedCloseDate ?? null;
      },
    }),
  }),
});
