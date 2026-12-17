/**
 * The Lead status operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  leadModel,
  ParkLeadInput,
  SetLeadStatusInput,
  UnparkLeadInput,
} from "../definition.js";
import {
  InvestorLeadLimitError,
  LeadAlreadyParkedError,
  LeadClosedError,
  LeadNotParkedError,
  LeadParkedError,
  LostReasonRequiredError,
  OrganisationRequiredError,
  OwnerRequiredError,
  ParkLeadRequiredError,
  ParkReasonRequiredError,
} from "../errors.js";

export const leadStatus = leadModel.module("status", {
  description:
    "How far the relationship has got: the open statuses, won, lost and parked",
  operations: (scopes) => ({
    setLeadStatus: scopes.global({
      description:
        "Move the lead between the open statuses by hand, or close it as won or lost",
      input: SetLeadStatusInput,
      errors: [
        LeadClosedError,
        LeadParkedError,
        ParkLeadRequiredError,
        OwnerRequiredError,
        OrganisationRequiredError,
        InvestorLeadLimitError.describe(
          "An investor lead goes no further than met",
        ),
        LostReasonRequiredError,
      ],
      reduce(state, _input, { action }) {
        const { status, reason, changedAt } = action.input;
        if (state.status === "WON" || state.status === "LOST")
          throw new LeadClosedError("A won or lost lead is final");
        if (state.status === "PARKED")
          throw new LeadParkedError(
            "A parked lead is unparked before its status changes",
          );
        if (status === "PARKED")
          throw new ParkLeadRequiredError(
            "A lead is parked with PARK_LEAD, which takes the reason",
          );
        if (status !== "TO_CONTACT" && state.owner === null)
          throw new OwnerRequiredError("A lead past to contact needs an owner");
        if (status !== "TO_CONTACT" && state.organisationId === null)
          throw new OrganisationRequiredError(
            "A lead past to contact needs an organisation",
          );
        if (
          state.kind === "INVESTOR" &&
          (status === "PROPOSAL" || status === "WON")
        )
          throw new InvestorLeadLimitError(
            "An investor lead goes no further than met",
          );
        let statusReason: string | null = null;
        if (status === "LOST") {
          if (reason == null || reason.trim() === "")
            throw new LostReasonRequiredError("A lost lead needs a reason");
          statusReason = reason;
        }
        state.status = status;
        state.statusReason = statusReason;
        if (status === "WON" || status === "LOST") state.closedAt = changedAt;
      },
    }),
    parkLead: scopes.global({
      description:
        "Park an open lead with a reason, keeping the status it was at",
      input: ParkLeadInput,
      errors: [
        LeadClosedError,
        LeadAlreadyParkedError,
        OwnerRequiredError,
        OrganisationRequiredError,
        ParkReasonRequiredError,
      ],
      reduce(state, _input, { action }) {
        const { reason } = action.input;
        if (state.status === "WON" || state.status === "LOST")
          throw new LeadClosedError("A won or lost lead is final");
        if (state.status === "PARKED")
          throw new LeadAlreadyParkedError("The lead is already parked");
        if (state.owner === null)
          throw new OwnerRequiredError("A lead past to contact needs an owner");
        if (state.organisationId === null)
          throw new OrganisationRequiredError(
            "A lead past to contact needs an organisation",
          );
        if (reason.trim() === "")
          throw new ParkReasonRequiredError("Parking a lead needs a reason");
        state.parkedFrom = state.status;
        state.status = "PARKED";
        state.statusReason = reason;
      },
    }),
    unparkLead: scopes.global({
      description: "Return a parked lead to the status it was parked from",
      input: UnparkLeadInput,
      errors: [LeadNotParkedError],
      reduce(state, _input) {
        const from = state.parkedFrom;
        if (state.status !== "PARKED" || from == null)
          throw new LeadNotParkedError("Only a parked lead can be unparked");
        state.status = from;
        state.parkedFrom = null;
        state.statusReason = null;
      },
    }),
  }),
});
