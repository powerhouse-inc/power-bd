/**
 * The operation errors of version 1 of powerbd/investor-list.
 * Each operation lists the errors it throws.
 */
import { ph } from "document-model";

export const RowNotFoundError = ph.error("RowNotFoundError", {
  code: "ROW_NOT_FOUND",
  description: "No row has this id",
});

export const RowEngagedError = ph.error("RowEngagedError", {
  code: "ROW_ENGAGED",
  description: "An engaged row is final",
});

export const RepeatedRowIdError = ph.error("RepeatedRowIdError", {
  code: "REPEATED_ROW_ID",
  description: "The same row id appears more than once in the batch",
});

export const DuplicateRowIdError = ph.error("DuplicateRowIdError", {
  code: "DUPLICATE_ROW_ID",
  description: "A row with this id already exists",
});

export const RowNameRequiredError = ph.error("RowNameRequiredError", {
  code: "ROW_NAME_REQUIRED",
  description: "A row needs its organisation's name",
});

export const ExclusionReasonRequiredError = ph.error(
  "ExclusionReasonRequiredError",
  {
    code: "EXCLUSION_REASON_REQUIRED",
    description: "Excluding a row needs a reason",
  },
);

export const ComparableAlreadyLinkedError = ph.error(
  "ComparableAlreadyLinkedError",
  {
    code: "COMPARABLE_ALREADY_LINKED",
    description: "The row already links to this comparable",
  },
);

export const ComparableNotLinkedError = ph.error("ComparableNotLinkedError", {
  code: "COMPARABLE_NOT_LINKED",
  description: "The row does not link to this comparable",
});

export const OrganisationRequiredError = ph.error("OrganisationRequiredError", {
  code: "ORGANISATION_REQUIRED",
  description: "Engaging a row needs its organisation",
});

export const LeadRequiredError = ph.error("LeadRequiredError", {
  code: "LEAD_REQUIRED",
  description: "Engaging a row needs its investor lead",
});
