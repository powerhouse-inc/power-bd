export type ErrorCode =
  | "INVALID_TIME_ZONE"
  | "INVALID_DUE_WINDOW"
  | "VAULT_DRIVE_REQUIRED"
  | "INVALID_RETENTION"
  | "INVALID_QUARTER"
  | "NEGATIVE_TARGET"
  | "TARGET_NOT_FOUND"
  | "INVALID_SHARE_SECRET"
  | "NOT_SHAREABLE"
  | "INVALID_SHARE_EXPIRY"
  | "DUPLICATE_SHARE"
  | "SHARE_NOT_FOUND"
  | "SHARE_ALREADY_STOPPED";

export interface ReducerError {
  errorCode: ErrorCode;
}

export class InvalidTimeZoneError extends Error implements ReducerError {
  errorCode = "INVALID_TIME_ZONE" as ErrorCode;
  constructor(message = "InvalidTimeZoneError") {
    super(message);
  }
}

export class InvalidDueWindowError extends Error implements ReducerError {
  errorCode = "INVALID_DUE_WINDOW" as ErrorCode;
  constructor(message = "InvalidDueWindowError") {
    super(message);
  }
}

export class VaultDriveRequiredError extends Error implements ReducerError {
  errorCode = "VAULT_DRIVE_REQUIRED" as ErrorCode;
  constructor(message = "VaultDriveRequiredError") {
    super(message);
  }
}

export class InvalidRetentionError extends Error implements ReducerError {
  errorCode = "INVALID_RETENTION" as ErrorCode;
  constructor(message = "InvalidRetentionError") {
    super(message);
  }
}

export class InvalidQuarterError extends Error implements ReducerError {
  errorCode = "INVALID_QUARTER" as ErrorCode;
  constructor(message = "InvalidQuarterError") {
    super(message);
  }
}

export class NegativeTargetError extends Error implements ReducerError {
  errorCode = "NEGATIVE_TARGET" as ErrorCode;
  constructor(message = "NegativeTargetError") {
    super(message);
  }
}

export class TargetNotFoundError extends Error implements ReducerError {
  errorCode = "TARGET_NOT_FOUND" as ErrorCode;
  constructor(message = "TargetNotFoundError") {
    super(message);
  }
}

export class InvalidShareSecretError extends Error implements ReducerError {
  errorCode = "INVALID_SHARE_SECRET" as ErrorCode;
  constructor(message = "InvalidShareSecretError") {
    super(message);
  }
}

export class NotShareableError extends Error implements ReducerError {
  errorCode = "NOT_SHAREABLE" as ErrorCode;
  constructor(message = "NotShareableError") {
    super(message);
  }
}

export class InvalidShareExpiryError extends Error implements ReducerError {
  errorCode = "INVALID_SHARE_EXPIRY" as ErrorCode;
  constructor(message = "InvalidShareExpiryError") {
    super(message);
  }
}

export class DuplicateShareError extends Error implements ReducerError {
  errorCode = "DUPLICATE_SHARE" as ErrorCode;
  constructor(message = "DuplicateShareError") {
    super(message);
  }
}

export class ShareNotFoundError extends Error implements ReducerError {
  errorCode = "SHARE_NOT_FOUND" as ErrorCode;
  constructor(message = "ShareNotFoundError") {
    super(message);
  }
}

export class ShareAlreadyStoppedError extends Error implements ReducerError {
  errorCode = "SHARE_ALREADY_STOPPED" as ErrorCode;
  constructor(message = "ShareAlreadyStoppedError") {
    super(message);
  }
}

export const errors = {
  SetTimeZone: { InvalidTimeZoneError },

  SetDueWindow: { InvalidDueWindowError },

  SetVaultDrive: { VaultDriveRequiredError },

  SetRetention: { InvalidRetentionError },

  SetTarget: { InvalidQuarterError, NegativeTargetError },

  RemoveTarget: { TargetNotFoundError },

  CreateShare: {
    InvalidShareSecretError,
    NotShareableError,
    InvalidShareExpiryError,
    DuplicateShareError,
  },

  RevokeShare: { ShareNotFoundError, ShareAlreadyStoppedError },
};
