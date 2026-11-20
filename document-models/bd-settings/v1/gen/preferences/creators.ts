/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import { createAction } from "document-model";
import {
  CreateShareInputSchema,
  RemoveTargetInputSchema,
  RevokeShareInputSchema,
  SetDueWindowInputSchema,
  SetRetentionInputSchema,
  SetTargetInputSchema,
  SetTimeZoneInputSchema,
  SetVaultDriveInputSchema,
} from "../schema/zod.js";
import type {
  CreateShareInput,
  RemoveTargetInput,
  RevokeShareInput,
  SetDueWindowInput,
  SetRetentionInput,
  SetTargetInput,
  SetTimeZoneInput,
  SetVaultDriveInput,
} from "../types.js";
import type {
  CreateShareAction,
  RemoveTargetAction,
  RevokeShareAction,
  SetDueWindowAction,
  SetRetentionAction,
  SetTargetAction,
  SetTimeZoneAction,
  SetVaultDriveAction,
} from "./actions.js";

export const setTimeZone = (input: SetTimeZoneInput) =>
  createAction<SetTimeZoneAction>(
    "SET_TIME_ZONE",
    { ...input },
    undefined,
    SetTimeZoneInputSchema,
    "global",
  );

export const setDueWindow = (input: SetDueWindowInput) =>
  createAction<SetDueWindowAction>(
    "SET_DUE_WINDOW",
    { ...input },
    undefined,
    SetDueWindowInputSchema,
    "global",
  );

export const setVaultDrive = (input: SetVaultDriveInput) =>
  createAction<SetVaultDriveAction>(
    "SET_VAULT_DRIVE",
    { ...input },
    undefined,
    SetVaultDriveInputSchema,
    "global",
  );

export const setRetention = (input: SetRetentionInput) =>
  createAction<SetRetentionAction>(
    "SET_RETENTION",
    { ...input },
    undefined,
    SetRetentionInputSchema,
    "global",
  );

export const setTarget = (input: SetTargetInput) =>
  createAction<SetTargetAction>(
    "SET_TARGET",
    { ...input },
    undefined,
    SetTargetInputSchema,
    "global",
  );

export const removeTarget = (input: RemoveTargetInput) =>
  createAction<RemoveTargetAction>(
    "REMOVE_TARGET",
    { ...input },
    undefined,
    RemoveTargetInputSchema,
    "global",
  );

export const createShare = (input: CreateShareInput) =>
  createAction<CreateShareAction>(
    "CREATE_SHARE",
    { ...input },
    undefined,
    CreateShareInputSchema,
    "global",
  );

export const revokeShare = (input: RevokeShareInput) =>
  createAction<RevokeShareAction>(
    "REVOKE_SHARE",
    { ...input },
    undefined,
    RevokeShareInputSchema,
    "global",
  );
