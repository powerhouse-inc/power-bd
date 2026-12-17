/**
 * The operation errors of version 1 of powerbd/proposal.
 * Each operation lists the errors it throws.
 */
import { ph } from "document-model";

export const ProposalNotDraftError = ph.error("ProposalNotDraftError", {
  code: "PROPOSAL_NOT_DRAFT",
  description: "Only a draft proposal can be edited",
});

export const CurrencyLockedError = ph.error("CurrencyLockedError", {
  code: "CURRENCY_LOCKED",
  description: "The currency cannot change while an amount exists",
});

export const LeadRequiredError = ph.error("LeadRequiredError", {
  code: "LEAD_REQUIRED",
  description: "Approval needs a lead",
});

export const ContractingEntityRequiredError = ph.error(
  "ContractingEntityRequiredError",
  {
    code: "CONTRACTING_ENTITY_REQUIRED",
    description: "Approval needs a contracting entity",
  },
);

export const CurrencyRequiredError = ph.error("CurrencyRequiredError", {
  code: "CURRENCY_REQUIRED",
  description: "Approval needs a currency",
});

export const ValidUntilRequiredError = ph.error("ValidUntilRequiredError", {
  code: "VALID_UNTIL_REQUIRED",
  description: "Approval needs a valid-until date",
});

export const ApprovalOptionRequiredError = ph.error(
  "ApprovalOptionRequiredError",
  {
    code: "APPROVAL_OPTION_REQUIRED",
    description: "Approval needs an option with at least one package",
  },
);

export const ProposalNotApprovedError = ph.error("ProposalNotApprovedError", {
  code: "PROPOSAL_NOT_APPROVED",
});

export const FileNameRequiredError = ph.error("FileNameRequiredError", {
  code: "FILE_NAME_REQUIRED",
  description: "A file needs a name",
});

export const FileTypeRequiredError = ph.error("FileTypeRequiredError", {
  code: "FILE_TYPE_REQUIRED",
  description: "A file needs a type",
});

export const SentCopyNotAllowedError = ph.error("SentCopyNotAllowedError", {
  code: "SENT_COPY_NOT_ALLOWED",
  description:
    "The copy that was sent can change only while the proposal is sent, accepted or declined",
});

export const AnswerAlreadyRecordedError = ph.error(
  "AnswerAlreadyRecordedError",
  {
    code: "ANSWER_ALREADY_RECORDED",
    description: "The client's answer is recorded once",
  },
);

export const ProposalNotSentError = ph.error("ProposalNotSentError", {
  code: "PROPOSAL_NOT_SENT",
  description: "An answer is recorded on a sent proposal",
});

export const DeclineReasonRequiredError = ph.error(
  "DeclineReasonRequiredError",
  {
    code: "DECLINE_REASON_REQUIRED",
    description: "A declined proposal needs a reason",
  },
);

export const ChosenOptionNotFoundError = ph.error("ChosenOptionNotFoundError", {
  code: "CHOSEN_OPTION_NOT_FOUND",
  description: "An accepted answer needs an option that exists",
});

export const SignedCopyNotAllowedError = ph.error("SignedCopyNotAllowedError", {
  code: "SIGNED_COPY_NOT_ALLOWED",
  description: "The signed copy can change only while the proposal is accepted",
});

export const ProposalFinalError = ph.error("ProposalFinalError", {
  code: "PROPOSAL_FINAL",
  description:
    "An accepted, declined, withdrawn or superseded proposal cannot be withdrawn",
});

export const WithdrawReasonRequiredError = ph.error(
  "WithdrawReasonRequiredError",
  {
    code: "WITHDRAW_REASON_REQUIRED",
    description: "Withdrawing a proposal needs a reason",
  },
);

export const ProposalNotSupersedableError = ph.error(
  "ProposalNotSupersedableError",
  {
    code: "PROPOSAL_NOT_SUPERSEDABLE",
    description: "Only a sent or declined proposal can be superseded",
  },
);

export const ReplacementRequiredError = ph.error("ReplacementRequiredError", {
  code: "REPLACEMENT_REQUIRED",
  description: "Superseding a proposal needs the proposal that replaces it",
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

export const DuplicatePackageIdError = ph.error("DuplicatePackageIdError", {
  code: "DUPLICATE_PACKAGE_ID",
  description: "A package with this id already exists",
});

export const DuplicatePackageCodeError = ph.error("DuplicatePackageCodeError", {
  code: "DUPLICATE_PACKAGE_CODE",
  description: "A package with this code already exists",
});

export const UnknownRequiredPackageError = ph.error(
  "UnknownRequiredPackageError",
  {
    code: "UNKNOWN_REQUIRED_PACKAGE",
    description: "A required package does not exist",
  },
);

export const PackageRequiresItselfError = ph.error(
  "PackageRequiresItselfError",
  {
    code: "PACKAGE_REQUIRES_ITSELF",
    description: "A package cannot require itself",
  },
);

export const CurrencyNotSetError = ph.error("CurrencyNotSetError", {
  code: "CURRENCY_NOT_SET",
  description: "An amount needs the proposal's currency to be set first",
});

export const AmountCurrencyMismatchError = ph.error(
  "AmountCurrencyMismatchError",
  {
    code: "AMOUNT_CURRENCY_MISMATCH",
    description: "An amount is in the proposal's currency",
  },
);

export const PackagePricedTwiceError = ph.error("PackagePricedTwiceError", {
  code: "PACKAGE_PRICED_TWICE",
  description: "A package with its own price has no fixed-price deliverable",
});

export const PackageNotFoundError = ph.error("PackageNotFoundError", {
  code: "PACKAGE_NOT_FOUND",
  description: "No package has this id",
});

export const PackageInUseError = ph.error("PackageInUseError", {
  code: "PACKAGE_IN_USE",
  description:
    "A deliverable, an option or another package points at this package",
});

export const PackageOrderMismatchError = ph.error("PackageOrderMismatchError", {
  code: "PACKAGE_ORDER_MISMATCH",
  description: "The new order must list every package exactly once",
});

export const DuplicateDeliverableIdError = ph.error(
  "DuplicateDeliverableIdError",
  {
    code: "DUPLICATE_DELIVERABLE_ID",
    description: "A deliverable with this id already exists",
  },
);

export const DuplicateDeliverableCodeError = ph.error(
  "DuplicateDeliverableCodeError",
  {
    code: "DUPLICATE_DELIVERABLE_CODE",
    description: "A deliverable with this code already exists",
  },
);

export const DeliverableNotFoundError = ph.error("DeliverableNotFoundError", {
  code: "DELIVERABLE_NOT_FOUND",
  description: "No deliverable has this id",
});

export const AmountRequiredError = ph.error("AmountRequiredError", {
  code: "AMOUNT_REQUIRED",
  description: "A fixed, recurring or rate price needs an amount",
});

export const IncludedHasNoAmountError = ph.error("IncludedHasNoAmountError", {
  code: "INCLUDED_HAS_NO_AMOUNT",
  description: "An included deliverable has no amount",
});

export const PeriodRequiredError = ph.error("PeriodRequiredError", {
  code: "PERIOD_REQUIRED",
  description: "A recurring price needs a period",
});

export const UnitRequiredError = ph.error("UnitRequiredError", {
  code: "UNIT_REQUIRED",
  description: "A rate needs a unit",
});

export const UpperAmountBelowAmountError = ph.error(
  "UpperAmountBelowAmountError",
  {
    code: "UPPER_AMOUNT_BELOW_AMOUNT",
    description: "The upper amount is not below the amount",
  },
);

export const DeliverableOrderMismatchError = ph.error(
  "DeliverableOrderMismatchError",
  {
    code: "DELIVERABLE_ORDER_MISMATCH",
    description: "The new order must list every deliverable exactly once",
  },
);

export const DuplicateOptionIdError = ph.error("DuplicateOptionIdError", {
  code: "DUPLICATE_OPTION_ID",
  description: "An option with this id already exists",
});

export const UnknownOptionPackageError = ph.error("UnknownOptionPackageError", {
  code: "UNKNOWN_OPTION_PACKAGE",
  description: "An option names a package that does not exist",
});

export const DuplicateOptionPackageError = ph.error(
  "DuplicateOptionPackageError",
  {
    code: "DUPLICATE_OPTION_PACKAGE",
    description: "An option names a package twice",
  },
);

export const OptionNotFoundError = ph.error("OptionNotFoundError", {
  code: "OPTION_NOT_FOUND",
  description: "No option has this id",
});

export const DuplicateAdjustmentIdError = ph.error(
  "DuplicateAdjustmentIdError",
  {
    code: "DUPLICATE_ADJUSTMENT_ID",
    description: "An adjustment with this id already exists",
  },
);

export const AdjustmentNotFoundError = ph.error("AdjustmentNotFoundError", {
  code: "ADJUSTMENT_NOT_FOUND",
  description: "No adjustment of this option has this id",
});

export const DuplicatePaymentStepIdError = ph.error(
  "DuplicatePaymentStepIdError",
  {
    code: "DUPLICATE_PAYMENT_STEP_ID",
    description: "A payment step with this id already exists",
  },
);

export const InvalidPercentageError = ph.error("InvalidPercentageError", {
  code: "INVALID_PERCENTAGE",
  description: "A percentage is between 0 and 100",
});

export const PaymentDateRequiredError = ph.error("PaymentDateRequiredError", {
  code: "PAYMENT_DATE_REQUIRED",
  description: "A step paid on a date needs the date",
});

export const PaymentStepNotFoundError = ph.error("PaymentStepNotFoundError", {
  code: "PAYMENT_STEP_NOT_FOUND",
  description: "No payment step has this id",
});

export const DuplicateActorIdError = ph.error("DuplicateActorIdError", {
  code: "DUPLICATE_ACTOR_ID",
  description: "An actor with this id already exists",
});

export const DuplicateActorCodeError = ph.error("DuplicateActorCodeError", {
  code: "DUPLICATE_ACTOR_CODE",
  description: "Another actor already has this code",
});

export const ActorNotFoundError = ph.error("ActorNotFoundError", {
  code: "ACTOR_NOT_FOUND",
  description: "No actor has this id",
});

export const ActorInUseError = ph.error("ActorInUseError", {
  code: "ACTOR_IN_USE",
  description: "A use case still points at this actor",
});

export const DuplicateUseCaseIdError = ph.error("DuplicateUseCaseIdError", {
  code: "DUPLICATE_USE_CASE_ID",
  description: "A use case with this id already exists",
});

export const DuplicateUseCaseCodeError = ph.error("DuplicateUseCaseCodeError", {
  code: "DUPLICATE_USE_CASE_CODE",
  description: "Another use case already has this code",
});

export const UseCaseNotFoundError = ph.error("UseCaseNotFoundError", {
  code: "USE_CASE_NOT_FOUND",
  description: "No use case has this id",
});

export const DuplicateBoundaryIdError = ph.error("DuplicateBoundaryIdError", {
  code: "DUPLICATE_BOUNDARY_ID",
  description: "A boundary with this id already exists",
});

export const BoundaryNotFoundError = ph.error("BoundaryNotFoundError", {
  code: "BOUNDARY_NOT_FOUND",
  description: "No boundary has this id",
});

export const DuplicateSectionIdError = ph.error("DuplicateSectionIdError", {
  code: "DUPLICATE_SECTION_ID",
  description: "A section with this id already exists",
});

export const SectionKindTakenError = ph.error("SectionKindTakenError", {
  code: "SECTION_KIND_TAKEN",
  description: "A generated section kind appears at most once",
});

export const SectionNotFoundError = ph.error("SectionNotFoundError", {
  code: "SECTION_NOT_FOUND",
  description: "No section has this id",
});

export const SectionOrderMismatchError = ph.error("SectionOrderMismatchError", {
  code: "SECTION_ORDER_MISMATCH",
  description: "The new order must list every section exactly once",
});

export const DuplicateClauseIdError = ph.error("DuplicateClauseIdError", {
  code: "DUPLICATE_CLAUSE_ID",
  description: "A clause with this id already exists",
});

export const ClauseNotFoundError = ph.error("ClauseNotFoundError", {
  code: "CLAUSE_NOT_FOUND",
  description: "No clause has this id",
});

export const ClauseOrderMismatchError = ph.error("ClauseOrderMismatchError", {
  code: "CLAUSE_ORDER_MISMATCH",
  description: "The new order must list every clause exactly once",
});

export const DuplicateAnnexIdError = ph.error("DuplicateAnnexIdError", {
  code: "DUPLICATE_ANNEX_ID",
  description: "An annex with this id already exists",
});

export const AnnexNotFoundError = ph.error("AnnexNotFoundError", {
  code: "ANNEX_NOT_FOUND",
  description: "No annex has this id",
});

export const DuplicateFigureIdError = ph.error("DuplicateFigureIdError", {
  code: "DUPLICATE_FIGURE_ID",
  description: "A figure with this id already exists",
});

export const FigureAnchorNotFoundError = ph.error("FigureAnchorNotFoundError", {
  code: "FIGURE_ANCHOR_NOT_FOUND",
  description: "A figure belongs to a prose section or a use case that exists",
});

export const FigureNotFoundError = ph.error("FigureNotFoundError", {
  code: "FIGURE_NOT_FOUND",
  description: "No figure has this id",
});

export const FigureOrderMismatchError = ph.error("FigureOrderMismatchError", {
  code: "FIGURE_ORDER_MISMATCH",
  description:
    "The new order must list every figure of this section or use case exactly once",
});
