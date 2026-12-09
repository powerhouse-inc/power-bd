/**
 * Error classes of version 1 of Investor List that code outside
 * the reducers declaring them throws or imports, kept from the generated
 * code. A reducer throws the classes its operation's context passes in errors.
 */
export type ErrorCode =
  | "REPEATED_ROW_ID"
  | "DUPLICATE_ROW_ID"
  | "ROW_NAME_REQUIRED"
  | "ROW_NOT_FOUND"
  | "ROW_ENGAGED"
  | "EXCLUSION_REASON_REQUIRED"
  | "COMPARABLE_ALREADY_LINKED"
  | "COMPARABLE_NOT_LINKED"
  | "ORGANISATION_REQUIRED"
  | "LEAD_REQUIRED";

export interface ReducerError {
  errorCode: ErrorCode;
}

export class RowNotFoundError extends Error implements ReducerError {
  errorCode = "ROW_NOT_FOUND" as ErrorCode;
  constructor(message = "RowNotFoundError") {
    super(message);
  }
}

export class RowEngagedError extends Error implements ReducerError {
  errorCode = "ROW_ENGAGED" as ErrorCode;
  constructor(message = "RowEngagedError") {
    super(message);
  }
}
