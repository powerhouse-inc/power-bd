/**
 * The operation errors of version 1 of powerbd/settings.
 * Each operation lists the errors it throws.
 */
import { ph } from "document-model";

export const InvalidTimeZoneError = ph.error("InvalidTimeZoneError", {
  code: "INVALID_TIME_ZONE",
  description:
    "The time zone must be UTC or an IANA name of two or three parts",
});

export const InvalidDueWindowError = ph.error("InvalidDueWindowError", {
  code: "INVALID_DUE_WINDOW",
  description: "The due window must be between 1 and 90 days",
});

export const VaultDriveRequiredError = ph.error("VaultDriveRequiredError", {
  code: "VAULT_DRIVE_REQUIRED",
  description: "The vault drive needs an id",
});

export const InvalidRetentionError = ph.error("InvalidRetentionError", {
  code: "INVALID_RETENTION",
  description: "The retention period must be at least one month",
});

export const InvalidQuarterError = ph.error("InvalidQuarterError", {
  code: "INVALID_QUARTER",
  description: "The quarter is not written like 2026-Q4",
});

export const NegativeTargetError = ph.error("NegativeTargetError", {
  code: "NEGATIVE_TARGET",
  description: "The target is below zero",
});

export const TargetNotFoundError = ph.error("TargetNotFoundError", {
  code: "TARGET_NOT_FOUND",
  description: "No target has this id",
});

export const InvalidShareSecretError = ph.error("InvalidShareSecretError", {
  code: "INVALID_SHARE_SECRET",
  description: "The fingerprint is not a SHA-256 in hexadecimal",
});

export const NotShareableError = ph.error("NotShareableError", {
  code: "NOT_SHAREABLE",
  description: "This kind of record can't be shared by link",
});

export const InvalidShareExpiryError = ph.error("InvalidShareExpiryError", {
  code: "INVALID_SHARE_EXPIRY",
  description: "The link runs out before it is made",
});

export const DuplicateShareError = ph.error("DuplicateShareError", {
  code: "DUPLICATE_SHARE",
  description: "A share has this id already",
});

export const ShareNotFoundError = ph.error("ShareNotFoundError", {
  code: "SHARE_NOT_FOUND",
  description: "No share has this id",
});

export const ShareAlreadyStoppedError = ph.error("ShareAlreadyStoppedError", {
  code: "SHARE_ALREADY_STOPPED",
  description: "The link was already stopped",
});

export const DuplicateTeamMemberIdError = ph.error(
  "DuplicateTeamMemberIdError",
  {
    code: "DUPLICATE_TEAM_MEMBER_ID",
    description: "A team member with this id already exists",
  },
);

export const DuplicateTeamMemberAddressError = ph.error(
  "DuplicateTeamMemberAddressError",
  {
    code: "DUPLICATE_TEAM_MEMBER_ADDRESS",
    description: "Another team member already has this address",
  },
);

export const TeamMemberNameRequiredError = ph.error(
  "TeamMemberNameRequiredError",
  {
    code: "TEAM_MEMBER_NAME_REQUIRED",
    description: "A team member needs a name",
  },
);

export const TeamMemberNotFoundError = ph.error("TeamMemberNotFoundError", {
  code: "TEAM_MEMBER_NOT_FOUND",
  description: "No team member has this id",
});
