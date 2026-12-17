/**
 * The operation errors of version 1 of powerbd/lead.
 * Each operation lists the errors it throws.
 */
import { ph } from "document-model";

export const OrganisationRequiredError = ph.error("OrganisationRequiredError", {
  code: "ORGANISATION_REQUIRED",
  description: "A lead past to contact needs an organisation",
});

export const InvestorLeadLimitError = ph.error("InvestorLeadLimitError", {
  code: "INVESTOR_LEAD_LIMIT",
});

export const OwnerRequiredError = ph.error("OwnerRequiredError", {
  code: "OWNER_REQUIRED",
  description: "A lead past to contact needs an owner",
});

export const LeadClosedError = ph.error("LeadClosedError", {
  code: "LEAD_CLOSED",
  description: "A won or lost lead is final",
});

export const LeadParkedError = ph.error("LeadParkedError", {
  code: "LEAD_PARKED",
  description: "A parked lead is unparked before its status changes",
});

export const ParkLeadRequiredError = ph.error("ParkLeadRequiredError", {
  code: "PARK_LEAD_REQUIRED",
  description:
    "Parked is reached only through PARK_LEAD, which takes the reason",
});

export const LostReasonRequiredError = ph.error("LostReasonRequiredError", {
  code: "LOST_REASON_REQUIRED",
  description: "A lost lead needs a reason",
});

export const LeadAlreadyParkedError = ph.error("LeadAlreadyParkedError", {
  code: "LEAD_ALREADY_PARKED",
  description: "The lead is already parked",
});

export const ParkReasonRequiredError = ph.error("ParkReasonRequiredError", {
  code: "PARK_REASON_REQUIRED",
  description: "Parking a lead needs a reason",
});

export const LeadNotParkedError = ph.error("LeadNotParkedError", {
  code: "LEAD_NOT_PARKED",
  description: "Only a parked lead can be unparked",
});

export const DuplicateAngleIdError = ph.error("DuplicateAngleIdError", {
  code: "DUPLICATE_ANGLE_ID",
  description: "An angle with this id already exists",
});

export const AngleNotFoundError = ph.error("AngleNotFoundError", {
  code: "ANGLE_NOT_FOUND",
});

export const DuplicateMessageIdError = ph.error("DuplicateMessageIdError", {
  code: "DUPLICATE_MESSAGE_ID",
  description: "A message with this id already exists",
});

export const MessageNotFoundError = ph.error("MessageNotFoundError", {
  code: "MESSAGE_NOT_FOUND",
  description: "No message has this id",
});

export const MessageNotDraftError = ph.error("MessageNotDraftError", {
  code: "MESSAGE_NOT_DRAFT",
  description: "Only a draft can be updated or approved",
});

export const MessageNotApprovedError = ph.error("MessageNotApprovedError", {
  code: "MESSAGE_NOT_APPROVED",
  description: "Only an approved message can be reopened or marked sent",
});

export const MessageFinalError = ph.error("MessageFinalError", {
  code: "MESSAGE_FINAL",
  description: "A sent or discarded message is final",
});

export const DuplicateNextStepIdError = ph.error("DuplicateNextStepIdError", {
  code: "DUPLICATE_NEXT_STEP_ID",
  description: "A next step with this id already exists",
});

export const NextStepNotFoundError = ph.error("NextStepNotFoundError", {
  code: "NEXT_STEP_NOT_FOUND",
  description: "No next step has this id",
});

export const NextStepAlreadyDoneError = ph.error("NextStepAlreadyDoneError", {
  code: "NEXT_STEP_ALREADY_DONE",
  description: "The next step is already done",
});

export const NextStepNotDoneError = ph.error("NextStepNotDoneError", {
  code: "NEXT_STEP_NOT_DONE",
  description: "The next step is not done",
});

export const DuplicateInteractionIdError = ph.error(
  "DuplicateInteractionIdError",
  {
    code: "DUPLICATE_INTERACTION_ID",
    description: "An interaction with this id already exists",
  },
);

export const MeetingNeedsTimeError = ph.error("MeetingNeedsTimeError", {
  code: "MEETING_NEEDS_TIME",
  description: "A scheduled or held meeting needs an instant and a time zone",
});

export const InvalidTimeZoneError = ph.error("InvalidTimeZoneError", {
  code: "INVALID_TIME_ZONE",
  description: "The time zone is not a well-formed IANA name",
});

export const InteractionNotFoundError = ph.error("InteractionNotFoundError", {
  code: "INTERACTION_NOT_FOUND",
  description: "No interaction has this id",
});

export const DuplicateContactLinkIdError = ph.error(
  "DuplicateContactLinkIdError",
  {
    code: "DUPLICATE_CONTACT_LINK_ID",
    description: "A contact link with this id already exists",
  },
);

export const ContactLinkNotFoundError = ph.error("ContactLinkNotFoundError", {
  code: "CONTACT_LINK_NOT_FOUND",
  description: "No contact link has this id",
});

export const DuplicateReferenceIdError = ph.error("DuplicateReferenceIdError", {
  code: "DUPLICATE_REFERENCE_ID",
  description: "A reference with this id already exists",
});

export const DuplicateReferenceError = ph.error("DuplicateReferenceError", {
  code: "DUPLICATE_REFERENCE",
  description: "The same document is already referenced with the same kind",
});

export const ReferenceNotFoundError = ph.error("ReferenceNotFoundError", {
  code: "REFERENCE_NOT_FOUND",
  description: "No reference has this id",
});

export const DuplicateConfidentialItemIdError = ph.error(
  "DuplicateConfidentialItemIdError",
  {
    code: "DUPLICATE_CONFIDENTIAL_ITEM_ID",
    description: "A confidential item with this id already exists",
  },
);

export const ConfidentialItemNotFoundError = ph.error(
  "ConfidentialItemNotFoundError",
  {
    code: "CONFIDENTIAL_ITEM_NOT_FOUND",
    description: "No confidential item has this id",
  },
);

export const InteractionNotHeldError = ph.error("InteractionNotHeldError", {
  code: "INTERACTION_NOT_HELD",
  description: "The interaction has not been held",
});
