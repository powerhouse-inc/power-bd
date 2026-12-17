/**
 * The operation errors of version 1 of powerbd/decision.
 * Each operation lists the errors it throws.
 */
import { ph } from "document-model";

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

export const DecisionNotOpenError = ph.error("DecisionNotOpenError", {
  code: "DECISION_NOT_OPEN",
});

export const AnswerRequiredError = ph.error("AnswerRequiredError", {
  code: "ANSWER_REQUIRED",
  description: "The answer needs text",
});

export const DecisionNotAnsweredError = ph.error("DecisionNotAnsweredError", {
  code: "DECISION_NOT_ANSWERED",
  description: "Only an answered decision can be reopened",
});
