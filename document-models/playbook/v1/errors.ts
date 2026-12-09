/**
 * Error classes of version 1 of Playbook that code outside
 * the reducers declaring them throws or imports, kept from the generated
 * code. A reducer throws the classes its operation's context passes in errors.
 */
export type ErrorCode =
  | "DUPLICATE_NEVER_CLAIM_ID"
  | "NEVER_CLAIM_NOT_FOUND"
  | "DUPLICATE_POSITIONING_ID"
  | "POSITIONING_NOT_FOUND"
  | "POSITIONING_RETIRED"
  | "POSITIONING_NOT_DRAFT"
  | "COMPARABLE_ALREADY_LINKED"
  | "COMPARABLE_NOT_LINKED"
  | "PROOF_CASE_NOT_FOUND"
  | "PROOF_CASE_ALREADY_LINKED"
  | "PROOF_CASE_NOT_LINKED"
  | "DUPLICATE_PROOF_CASE_ID"
  | "DUPLICATE_EVIDENCE_ID"
  | "EVIDENCE_NOT_FOUND";

export interface ReducerError {
  errorCode: ErrorCode;
}

export class PositioningNotFoundError extends Error implements ReducerError {
  errorCode = "POSITIONING_NOT_FOUND" as ErrorCode;
  constructor(message = "PositioningNotFoundError") {
    super(message);
  }
}

export class PositioningRetiredError extends Error implements ReducerError {
  errorCode = "POSITIONING_RETIRED" as ErrorCode;
  constructor(message = "PositioningRetiredError") {
    super(message);
  }
}

export class ProofCaseNotFoundError extends Error implements ReducerError {
  errorCode = "PROOF_CASE_NOT_FOUND" as ErrorCode;
  constructor(message = "ProofCaseNotFoundError") {
    super(message);
  }
}
