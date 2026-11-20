/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type { Action } from "document-model";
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

export type SetTimeZoneAction = Action & {
  type: "SET_TIME_ZONE";
  input: SetTimeZoneInput;
};
export type SetDueWindowAction = Action & {
  type: "SET_DUE_WINDOW";
  input: SetDueWindowInput;
};
export type SetVaultDriveAction = Action & {
  type: "SET_VAULT_DRIVE";
  input: SetVaultDriveInput;
};
export type SetRetentionAction = Action & {
  type: "SET_RETENTION";
  input: SetRetentionInput;
};
export type SetTargetAction = Action & {
  type: "SET_TARGET";
  input: SetTargetInput;
};
export type RemoveTargetAction = Action & {
  type: "REMOVE_TARGET";
  input: RemoveTargetInput;
};
export type CreateShareAction = Action & {
  type: "CREATE_SHARE";
  input: CreateShareInput;
};
export type RevokeShareAction = Action & {
  type: "REVOKE_SHARE";
  input: RevokeShareInput;
};

export type BdSettingsPreferencesAction =
  | SetTimeZoneAction
  | SetDueWindowAction
  | SetVaultDriveAction
  | SetRetentionAction
  | SetTargetAction
  | RemoveTargetAction
  | CreateShareAction
  | RevokeShareAction;
