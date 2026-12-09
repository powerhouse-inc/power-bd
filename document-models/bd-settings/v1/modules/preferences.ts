/**
 * The BD Settings preferences operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  bdSettingsModel,
  CreateShareInput,
  RemoveTargetInput,
  RevokeShareInput,
  SetDueWindowInput,
  SetRetentionInput,
  SetTargetInput,
  SetTimeZoneInput,
  SetVaultDriveInput,
} from "../definition.js";

/**
 * UTC, or an IANA name of two or three parts. The name is checked for its form
 * only: runtimes carry different time-zone data, and a reducer must give the
 * same result wherever it replays.
 */
const TIME_ZONE_NAME =
  /^(?:UTC|[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+){1,2})$/;

export const bdSettingsPreferences = bdSettingsModel.module("preferences", {
  description: "Time zone, due window, vault drive and retention",
  operations: (scopes) => ({
    setTimeZone: scopes.global({
      description: 'Set the time zone that "our time" means',
      input: SetTimeZoneInput,
      errors: {
        InvalidTimeZoneError: {
          code: "INVALID_TIME_ZONE",
          description:
            "The time zone must be UTC or an IANA name of two or three parts",
        },
      },
      reduce(state, _input, { action, errors: { InvalidTimeZoneError } }) {
        const { timeZone } = action.input;
        if (!TIME_ZONE_NAME.test(timeZone))
          throw new InvalidTimeZoneError(
            `"${timeZone}" is not a time zone name such as Europe/Zurich`,
          );
        state.timeZone = timeZone;
      },
    }),
    setDueWindow: scopes.global({
      description: "Set how many days ahead count as due soon",
      input: SetDueWindowInput,
      errors: {
        InvalidDueWindowError: {
          code: "INVALID_DUE_WINDOW",
          description: "The due window must be between 1 and 90 days",
        },
      },
      reduce(state, _input, { action, errors: { InvalidDueWindowError } }) {
        const { days } = action.input;
        if (days < 1 || days > 90)
          throw new InvalidDueWindowError(
            "The due window must be between 1 and 90 days",
          );
        state.dueWindowDays = days;
      },
    }),
    setVaultDrive: scopes.global({
      description:
        "Set the vault drive that links to notes and sources point at",
      input: SetVaultDriveInput,
      errors: {
        VaultDriveRequiredError: {
          code: "VAULT_DRIVE_REQUIRED",
          description: "The vault drive needs an id",
        },
      },
      reduce(state, _input, { action, errors: { VaultDriveRequiredError } }) {
        const { driveId } = action.input;
        if (driveId.trim() === "")
          throw new VaultDriveRequiredError("The vault drive needs an id");
        state.vaultDriveId = driveId;
      },
    }),
    setRetention: scopes.global({
      description:
        "Set how many months personal data is kept after a relationship closes",
      input: SetRetentionInput,
      errors: {
        InvalidRetentionError: {
          code: "INVALID_RETENTION",
          description: "The retention period must be at least one month",
        },
      },
      reduce(state, _input, { action, errors: { InvalidRetentionError } }) {
        const { months } = action.input;
        if (months < 1)
          throw new InvalidRetentionError(
            "The retention period must be at least one month",
          );
        state.retentionMonths = months;
      },
    }),
    setTarget: scopes.global({
      description:
        "Set the target for one measure in one quarter; a target already set for both is changed, keeping its id",
      input: SetTargetInput,
      errors: {
        InvalidQuarterError: {
          code: "INVALID_QUARTER",
          description: "The quarter is not written like 2026-Q4",
        },
        NegativeTargetError: {
          code: "NEGATIVE_TARGET",
          description: "The target is below zero",
        },
      },
      reduce(
        state,
        _input,
        { action, errors: { InvalidQuarterError, NegativeTargetError } },
      ) {
        const { id, quarter, metric, value } = action.input;
        if (!/^\d{4}-Q[1-4]$/.test(quarter))
          throw new InvalidQuarterError("A quarter is written like 2026-Q4");
        if (value < 0)
          throw new NegativeTargetError("A target can't be negative");
        // Settings saved before targets existed have no list yet.
        state.targets ??= [];
        const existing = state.targets.find(
          (t) => t.quarter === quarter && t.metric === metric,
        );
        if (existing) existing.value = value;
        else state.targets.push({ id, quarter, metric, value });
      },
    }),
    removeTarget: scopes.global({
      description: "Remove a target",
      input: RemoveTargetInput,
      errors: {
        TargetNotFoundError: {
          code: "TARGET_NOT_FOUND",
          description: "No target has this id",
        },
      },
      reduce(state, _input, { action, errors: { TargetNotFoundError } }) {
        // Settings saved before targets existed have no list yet.
        const targets = state.targets ?? [];
        const index = targets.findIndex((t) => t.id === action.input.id);
        if (index === -1)
          throw new TargetNotFoundError(`Target ${action.input.id} not found`);
        targets.splice(index, 1);
      },
    }),
    createShare: scopes.global({
      description: "Share a record by link",
      input: CreateShareInput,
      errors: {
        InvalidShareSecretError: {
          code: "INVALID_SHARE_SECRET",
          description: "The fingerprint is not a SHA-256 in hexadecimal",
        },
        NotShareableError: {
          code: "NOT_SHAREABLE",
          description: "This kind of record can't be shared by link",
        },
        InvalidShareExpiryError: {
          code: "INVALID_SHARE_EXPIRY",
          description: "The link runs out before it is made",
        },
        DuplicateShareError: {
          code: "DUPLICATE_SHARE",
          description: "A share has this id already",
        },
      },
      reduce(
        state,
        _input,
        {
          action,
          errors: {
            DuplicateShareError,
            InvalidShareExpiryError,
            InvalidShareSecretError,
            NotShareableError,
          },
        },
      ) {
        // Settings saved before sharing existed have no list yet.
        state.shares ??= [];
        const {
          id,
          documentId,
          documentType,
          secretHash,
          createdAt,
          expiresAt,
        } = action.input;
        if (!/^[0-9a-f]{64}$/.test(secretHash))
          throw new InvalidShareSecretError(
            "The link's fingerprint must be 64 hexadecimal characters",
          );
        if (
          ![
            "powerbd/opportunity",
            "powerbd/lead",
            "powerbd/contact",
            "powerbd/proposal",
            "powerbd/market",
            "powerbd/decision",
            "powerbd/investor-list",
            "powerbd/playbook",
            // The Reports place, not a record: its link names the drive.
            "powerbd/reports",
          ].includes(documentType)
        )
          throw new NotShareableError(
            `A ${documentType} record can't be shared by link`,
          );
        if (!(Date.parse(expiresAt) > Date.parse(createdAt)))
          throw new InvalidShareExpiryError(
            "A link must run out after it is made",
          );
        if (state.shares.some((s) => s.id === id))
          throw new DuplicateShareError(`Share ${id} already exists`);
        // One open link per record: making a new one stops the one before it.
        for (const share of state.shares) {
          if (share.documentId === documentId && !share.revokedAt) {
            share.revokedAt = createdAt;
            share.revokedBy = action.input.createdBy ?? null;
          }
        }
        state.shares.push({
          id,
          documentId,
          documentType,
          secretHash,
          createdBy: action.input.createdBy ?? null,
          createdAt,
          expiresAt,
          revokedBy: null,
          revokedAt: null,
        });
      },
    }),
    revokeShare: scopes.global({
      description: "Stop sharing a record",
      input: RevokeShareInput,
      errors: {
        ShareNotFoundError: {
          code: "SHARE_NOT_FOUND",
          description: "No share has this id",
        },
        ShareAlreadyStoppedError: {
          code: "SHARE_ALREADY_STOPPED",
          description: "The link was already stopped",
        },
      },
      reduce(
        state,
        _input,
        { action, errors: { ShareAlreadyStoppedError, ShareNotFoundError } },
      ) {
        const share = (state.shares ?? []).find(
          (s) => s.id === action.input.id,
        );
        if (!share)
          throw new ShareNotFoundError(`Share ${action.input.id} not found`);
        if (share.revokedAt)
          throw new ShareAlreadyStoppedError("This link was already stopped");
        share.revokedAt = action.input.revokedAt;
        share.revokedBy = action.input.revokedBy ?? null;
      },
    }),
  }),
});
