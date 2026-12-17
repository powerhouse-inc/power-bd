/**
 * The operation errors of version 1 of powerbd/market.
 * Each operation lists the errors it throws.
 */
import { ph } from "document-model";

export const InvalidHorizonError = ph.error("InvalidHorizonError", {
  code: "INVALID_HORIZON",
  description: "The horizon is less than one year",
});

export const FiguresApprovedError = ph.error("FiguresApprovedError", {
  code: "FIGURES_APPROVED",
  description: "The figures are approved: reopen them to change them",
});

export const SegmentNameRequiredError = ph.error("SegmentNameRequiredError", {
  code: "SEGMENT_NAME_REQUIRED",
  description: "The segment's name is empty",
});

export const DuplicateSegmentIdError = ph.error("DuplicateSegmentIdError", {
  code: "DUPLICATE_SEGMENT_ID",
  description: "A segment with this id already exists",
});

export const SegmentNotFoundError = ph.error("SegmentNotFoundError", {
  code: "SEGMENT_NOT_FOUND",
  description: "No segment has this id",
});

export const NegativeNumberError = ph.error("NegativeNumberError", {
  code: "NEGATIVE_NUMBER",
  description: "A segment's number is below zero",
});

export const TargetAboveAccountsError = ph.error("TargetAboveAccountsError", {
  code: "TARGET_ABOVE_ACCOUNTS",
  description: "The target is more than the organisations in the segment",
});

export const SourceTitleRequiredError = ph.error("SourceTitleRequiredError", {
  code: "SOURCE_TITLE_REQUIRED",
  description: "A source has no title",
});

export const SourceLinkRequiredError = ph.error("SourceLinkRequiredError", {
  code: "SOURCE_LINK_REQUIRED",
  description: "A source has neither a link nor a vault note",
});

export const OrganisationAlreadyLinkedError = ph.error(
  "OrganisationAlreadyLinkedError",
  {
    code: "ORGANISATION_ALREADY_LINKED",
    description: "The organisation is already in the segment",
  },
);

export const OrganisationNotLinkedError = ph.error(
  "OrganisationNotLinkedError",
  {
    code: "ORGANISATION_NOT_LINKED",
    description: "The organisation is not in the segment",
  },
);

export const FigureLabelRequiredError = ph.error("FigureLabelRequiredError", {
  code: "FIGURE_LABEL_REQUIRED",
  description: "The figure's label is empty",
});

export const NegativeAmountError = ph.error("NegativeAmountError", {
  code: "NEGATIVE_AMOUNT",
  description: "The figure's amount is below zero",
});

export const DuplicateFigureIdError = ph.error("DuplicateFigureIdError", {
  code: "DUPLICATE_FIGURE_ID",
  description: "A figure with this id already exists",
});

export const FigureNotFoundError = ph.error("FigureNotFoundError", {
  code: "FIGURE_NOT_FOUND",
  description: "No published figure has this id",
});

export const AxisTextRequiredError = ph.error("AxisTextRequiredError", {
  code: "AXIS_TEXT_REQUIRED",
  description: "An axis' label or one of its ends is empty",
});

export const AxesRequiredError = ph.error("AxesRequiredError", {
  code: "AXES_REQUIRED",
  description: "The map has no axes yet",
});

export const PositionOutOfRangeError = ph.error("PositionOutOfRangeError", {
  code: "POSITION_OUT_OF_RANGE",
  description: "A position is outside 0 to 100 on an axis",
});

export const OrganisationAlreadyPlacedError = ph.error(
  "OrganisationAlreadyPlacedError",
  {
    code: "ORGANISATION_ALREADY_PLACED",
    description: "The organisation is already on the map",
  },
);

export const DuplicatePlayerIdError = ph.error("DuplicatePlayerIdError", {
  code: "DUPLICATE_PLAYER_ID",
  description: "An organisation on the map already has this id",
});

export const PlayerNotFoundError = ph.error("PlayerNotFoundError", {
  code: "PLAYER_NOT_FOUND",
  description: "No organisation on the map has this id",
});

export const EvidenceAlreadyLinkedError = ph.error(
  "EvidenceAlreadyLinkedError",
  {
    code: "EVIDENCE_ALREADY_LINKED",
    description: "The note is already linked to this organisation",
  },
);

export const EvidenceNotLinkedError = ph.error("EvidenceNotLinkedError", {
  code: "EVIDENCE_NOT_LINKED",
  description: "The note is not linked to this organisation",
});

export const SizeNotDraftError = ph.error("SizeNotDraftError", {
  code: "SIZE_NOT_DRAFT",
  description: "The figures are already approved",
});

export const NothingCountedError = ph.error("NothingCountedError", {
  code: "NOTHING_COUNTED",
  description: "No segment has both its number of organisations and its value",
});

export const SourceMissingError = ph.error("SourceMissingError", {
  code: "SOURCE_MISSING",
  description: "A counted segment lacks the source of one of its numbers",
});

export const SizeNotApprovedError = ph.error("SizeNotApprovedError", {
  code: "SIZE_NOT_APPROVED",
  description: "The figures are not approved",
});
