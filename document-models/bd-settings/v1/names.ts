/**
 * Version 1 of the BD Settings document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The model and what reads it, from ../family.ts.
 * Written by ph migrate. New code can use BdSettingsV1 and
 * DocumentOf<typeof BdSettingsV1> from the model instead.
 */
import {
  PHDocumentController,
  createBaseState,
  defaultBaseState,
  type DocumentModelUtils,
  type GlobalStateOf,
  type LocalStateOf,
  type PHAuthState,
  type PHBaseState,
  type PHDocument,
  type PHDocumentState,
  type SignalDispatch,
} from "document-model";
import { BdSettingsV1, bdSettingsUpgradeManifest } from "../family.js";
import * as customUtils from "./utils.js";

export const BdSettings = BdSettingsV1;

export const reducer = BdSettings.reducer;

export const actions = BdSettings.actions;

export const utils = { ...BdSettings.utils, ...customUtils };

/**
 * The stored specification, as the generated code exported it: the model's
 * documentModel.global without the base state that object also carries.
 */
const { id, name, author, extension, description, specifications } =
  BdSettings.documentModel.global;
export const documentModel = {
  id,
  name,
  author,
  extension,
  description,
  specifications,
};

export const { supportedVersions, latestVersion } = bdSettingsUpgradeManifest;

export type BdSettingsGlobalState = GlobalStateOf<typeof BdSettings>;

export type BdSettingsLocalState = LocalStateOf<typeof BdSettings>;

export type BdSettingsPHState = PHBaseState & {
  global: BdSettingsGlobalState;
  local: BdSettingsLocalState;
};

export type BdSettingsDocument = PHDocument<BdSettingsPHState>;

export const {
  addTeamMember,
  updateTeamMember,
  deactivateTeamMember,
  reactivateTeamMember,
  setTimeZone,
  setDueWindow,
  setVaultDrive,
  setRetention,
  setTarget,
  removeTarget,
  createShare,
  revokeShare,
} = BdSettings.actions;

export type AddTeamMemberAction = ReturnType<typeof addTeamMember>;

export type UpdateTeamMemberAction = ReturnType<typeof updateTeamMember>;

export type DeactivateTeamMemberAction = ReturnType<
  typeof deactivateTeamMember
>;

export type ReactivateTeamMemberAction = ReturnType<
  typeof reactivateTeamMember
>;

export type SetTimeZoneAction = ReturnType<typeof setTimeZone>;

export type SetDueWindowAction = ReturnType<typeof setDueWindow>;

export type SetVaultDriveAction = ReturnType<typeof setVaultDrive>;

export type SetRetentionAction = ReturnType<typeof setRetention>;

export type SetTargetAction = ReturnType<typeof setTarget>;

export type RemoveTargetAction = ReturnType<typeof removeTarget>;

export type CreateShareAction = ReturnType<typeof createShare>;

export type RevokeShareAction = ReturnType<typeof revokeShare>;

export type BdSettingsTeamAction =
  | AddTeamMemberAction
  | UpdateTeamMemberAction
  | DeactivateTeamMemberAction
  | ReactivateTeamMemberAction;

export interface BdSettingsTeamOperations {
  addTeamMemberOperation: (
    state: BdSettingsGlobalState,
    action: AddTeamMemberAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateTeamMemberOperation: (
    state: BdSettingsGlobalState,
    action: UpdateTeamMemberAction,
    dispatch?: SignalDispatch,
  ) => void;
  deactivateTeamMemberOperation: (
    state: BdSettingsGlobalState,
    action: DeactivateTeamMemberAction,
    dispatch?: SignalDispatch,
  ) => void;
  reactivateTeamMemberOperation: (
    state: BdSettingsGlobalState,
    action: ReactivateTeamMemberAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const bdSettingsTeamActions = {
  addTeamMember,
  updateTeamMember,
  deactivateTeamMember,
  reactivateTeamMember,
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

export interface BdSettingsPreferencesOperations {
  setTimeZoneOperation: (
    state: BdSettingsGlobalState,
    action: SetTimeZoneAction,
    dispatch?: SignalDispatch,
  ) => void;
  setDueWindowOperation: (
    state: BdSettingsGlobalState,
    action: SetDueWindowAction,
    dispatch?: SignalDispatch,
  ) => void;
  setVaultDriveOperation: (
    state: BdSettingsGlobalState,
    action: SetVaultDriveAction,
    dispatch?: SignalDispatch,
  ) => void;
  setRetentionOperation: (
    state: BdSettingsGlobalState,
    action: SetRetentionAction,
    dispatch?: SignalDispatch,
  ) => void;
  setTargetOperation: (
    state: BdSettingsGlobalState,
    action: SetTargetAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeTargetOperation: (
    state: BdSettingsGlobalState,
    action: RemoveTargetAction,
    dispatch?: SignalDispatch,
  ) => void;
  createShareOperation: (
    state: BdSettingsGlobalState,
    action: CreateShareAction,
    dispatch?: SignalDispatch,
  ) => void;
  revokeShareOperation: (
    state: BdSettingsGlobalState,
    action: RevokeShareAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const bdSettingsPreferencesActions = {
  setTimeZone,
  setDueWindow,
  setVaultDrive,
  setRetention,
  setTarget,
  removeTarget,
  createShare,
  revokeShare,
};

export type BdSettingsAction =
  | BdSettingsTeamAction
  | BdSettingsPreferencesAction;

// Assertion functions need an explicitly typed receiver.
const modelUtils: DocumentModelUtils<BdSettingsPHState> = BdSettings.utils;

export function isBdSettingsDocument(
  document: unknown,
): document is BdSettingsDocument {
  return modelUtils.isDocumentOfType(document);
}

export function assertIsBdSettingsDocument(
  document: unknown,
): asserts document is BdSettingsDocument {
  modelUtils.assertIsDocumentOfType(document);
}

export function isBdSettingsState(state: unknown): state is BdSettingsPHState {
  return modelUtils.isStateOfType(state);
}

export function assertIsBdSettingsState(
  state: unknown,
): asserts state is BdSettingsPHState {
  modelUtils.assertIsStateOfType(state);
}

export const initialGlobalState: BdSettingsGlobalState =
  BdSettings.utils.createState().global;

export const initialLocalState: BdSettingsLocalState =
  BdSettings.utils.createState().local;

export function defaultGlobalState(): BdSettingsGlobalState {
  return BdSettings.utils.createState().global;
}

export function defaultLocalState(): BdSettingsLocalState {
  return BdSettings.utils.createState().local;
}

export function defaultPHState(): BdSettingsPHState {
  return {
    ...defaultBaseState(),
    global: defaultGlobalState(),
    local: defaultLocalState(),
  };
}

export function createGlobalState(
  state?: Partial<BdSettingsGlobalState>,
): BdSettingsGlobalState {
  return { ...defaultGlobalState(), ...(state || {}) };
}

export function createLocalState(
  state?: Partial<BdSettingsLocalState>,
): BdSettingsLocalState {
  return { ...defaultLocalState(), ...(state || {}) } as BdSettingsLocalState;
}

export function createState(
  baseState?: Partial<PHBaseState>,
  globalState?: Partial<BdSettingsGlobalState>,
  localState?: Partial<BdSettingsLocalState>,
): BdSettingsPHState {
  return {
    ...createBaseState(baseState?.auth, baseState?.document),
    global: createGlobalState(globalState),
    local: createLocalState(localState),
  };
}

export function createBdSettingsDocument(
  state?: Partial<{
    auth?: Partial<PHAuthState>;
    document?: Partial<PHDocumentState>;
    global?: Partial<BdSettingsGlobalState>;
    local?: Partial<BdSettingsLocalState>;
  }>,
): BdSettingsDocument {
  return BdSettings.utils.createDocument(
    createState(
      createBaseState(state?.auth, { version: 1, ...state?.document }),
      state?.global,
      state?.local,
    ),
  );
}

export const BdSettingsController = PHDocumentController.forDocumentModel<
  BdSettingsPHState,
  BdSettingsAction
>(BdSettings);
