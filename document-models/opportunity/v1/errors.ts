/**
 * The operation errors of version 1 of powerbd/opportunity.
 * Each operation lists the errors it throws.
 */
import { ph } from "document-model";

export const AmountNeedsCurrencyError = ph.error("AmountNeedsCurrencyError", {
  code: "AMOUNT_NEEDS_CURRENCY",
  description: "An amount needs a currency",
});

export const InvalidFundingRateError = ph.error("InvalidFundingRateError", {
  code: "INVALID_FUNDING_RATE",
  description: "The funding rate is a percentage between 0 and 100",
});

export const OwnerRequiredError = ph.error("OwnerRequiredError", {
  code: "OWNER_REQUIRED",
  description: "An opportunity past to evaluate needs an owner",
});

export const OpportunityClosedError = ph.error("OpportunityClosedError", {
  code: "OPPORTUNITY_CLOSED",
  description: "An awarded, rejected, withdrawn or no-go opportunity is final",
});

export const GoNoGoDecisionRequiredError = ph.error(
  "GoNoGoDecisionRequiredError",
  {
    code: "GO_NO_GO_DECISION_REQUIRED",
    description:
      "Preparing for the first time, and no-go, are reached only through the go-or-no-go decision",
  },
);

export const InvalidStatusMoveError = ph.error("InvalidStatusMoveError", {
  code: "INVALID_STATUS_MOVE",
  description: "The status rules do not allow this move",
});

export const ClosingReasonRequiredError = ph.error(
  "ClosingReasonRequiredError",
  {
    code: "CLOSING_REASON_REQUIRED",
    description: "A rejected or withdrawn opportunity needs a reason",
  },
);

export const SubmissionRequiredError = ph.error("SubmissionRequiredError", {
  code: "SUBMISSION_REQUIRED",
  description:
    "Moving from preparing to submitted needs a submission that has no outcome yet",
});

export const GoNoGoNotAllowedError = ph.error("GoNoGoNotAllowedError", {
  code: "GO_NO_GO_NOT_ALLOWED",
  description:
    "Go or no-go is decided while the opportunity is to evaluate or deciding",
});

export const DeciderRequiredError = ph.error("DeciderRequiredError", {
  code: "DECIDER_REQUIRED",
  description: "The go-or-no-go decision needs a decider",
});

export const DecisionReasonRequiredError = ph.error(
  "DecisionReasonRequiredError",
  {
    code: "DECISION_REASON_REQUIRED",
    description: "The go-or-no-go decision needs a reason",
  },
);

export const NotPreparingError = ph.error("NotPreparingError", {
  code: "NOT_PREPARING",
  description: "An opportunity can be blocked only while preparing",
});

export const BlockerRequiredError = ph.error("BlockerRequiredError", {
  code: "BLOCKER_REQUIRED",
  description: "Blocked must name a decision or a text",
});

export const NotBlockedError = ph.error("NotBlockedError", {
  code: "NOT_BLOCKED",
  description: "The opportunity is not blocked",
});

export const DuplicateStepIdError = ph.error("DuplicateStepIdError", {
  code: "DUPLICATE_STEP_ID",
  description: "A step with this id already exists",
});

export const InvalidTimeZoneError = ph.error("InvalidTimeZoneError", {
  code: "INVALID_TIME_ZONE",
});

export const SourceRequiredError = ph.error("SourceRequiredError", {
  code: "SOURCE_REQUIRED",
});

export const CheckedDateRequiredError = ph.error("CheckedDateRequiredError", {
  code: "CHECKED_DATE_REQUIRED",
});

export const StepNotFoundError = ph.error("StepNotFoundError", {
  code: "STEP_NOT_FOUND",
  description: "No step has this id",
});

export const StepInUseError = ph.error("StepInUseError", {
  code: "STEP_IN_USE",
  description: "A step that a submission names cannot be removed",
});

export const NotACutOffError = ph.error("NotACutOffError", {
  code: "NOT_ACUT_OFF",
  description: "Only a cut-off can be targeted",
});

export const DuplicateConditionIdError = ph.error("DuplicateConditionIdError", {
  code: "DUPLICATE_CONDITION_ID",
  description: "A condition with this id already exists",
});

export const ConditionNotFoundError = ph.error("ConditionNotFoundError", {
  code: "CONDITION_NOT_FOUND",
  description: "No condition has this id",
});

export const InvalidAttemptLimitError = ph.error("InvalidAttemptLimitError", {
  code: "INVALID_ATTEMPT_LIMIT",
  description: "The limit must be at least 1",
});

export const DuplicateSubmissionIdError = ph.error(
  "DuplicateSubmissionIdError",
  {
    code: "DUPLICATE_SUBMISSION_ID",
    description: "A submission with this id already exists",
  },
);

export const SubmissionNotFoundError = ph.error("SubmissionNotFoundError", {
  code: "SUBMISSION_NOT_FOUND",
  description: "No submission has this id",
});

export const OutcomeAlreadyRecordedError = ph.error(
  "OutcomeAlreadyRecordedError",
  {
    code: "OUTCOME_ALREADY_RECORDED",
    description: "The outcome of this submission is already recorded",
  },
);

export const DuplicatePartnerIdError = ph.error("DuplicatePartnerIdError", {
  code: "DUPLICATE_PARTNER_ID",
  description: "A partner with this id already exists",
});

export const PartnerNotFoundError = ph.error("PartnerNotFoundError", {
  code: "PARTNER_NOT_FOUND",
  description: "No partner has this id",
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
