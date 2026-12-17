/**
 * Version 1 of the Lead document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The model and what reads it, from ../family.ts.
 * Written by ph migrate. New code can use LeadV1 and
 * DocumentOf<typeof LeadV1> from the model instead.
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
import { LeadV1, leadUpgradeManifest } from "../family.js";
import * as customUtils from "./utils.js";

export const Lead = LeadV1;

export const reducer = Lead.reducer;

export const actions = Lead.actions;

export const utils = { ...Lead.utils, ...customUtils };

/**
 * The stored specification, as the generated code exported it: the model's
 * documentModel.global without the base state that object also carries.
 */
const { id, name, author, extension, description, specifications } =
  Lead.documentModel.global;
export const documentModel = {
  id,
  name,
  author,
  extension,
  description,
  specifications,
};

export const { supportedVersions, latestVersion } = leadUpgradeManifest;

export type LeadGlobalState = GlobalStateOf<typeof Lead>;

export type LeadLocalState = LocalStateOf<typeof Lead>;

export type LeadPHState = PHBaseState & {
  global: LeadGlobalState;
  local: LeadLocalState;
};

export type LeadDocument = PHDocument<LeadPHState>;

export const {
  setLeadDetails,
  setOwner,
  setLeadSource,
  setExpectedClose,
  setLeadStatus,
  parkLead,
  unparkLead,
  addAngle,
  updateAngle,
  removeAngle,
  draftMessage,
  updateMessage,
  approveMessage,
  reopenMessage,
  markMessageSent,
  discardMessage,
  addNextStep,
  updateNextStep,
  completeNextStep,
  reopenNextStep,
  removeNextStep,
  addInteraction,
  updateInteraction,
  removeInteraction,
  linkContact,
  unlinkContact,
  addReference,
  removeReference,
  addConfidentialItem,
  removeConfidentialItem,
  setContactLinkDealRole,
  setInteractionOutcome,
} = Lead.actions;

export type SetLeadDetailsAction = ReturnType<typeof setLeadDetails>;

export type SetOwnerAction = ReturnType<typeof setOwner>;

export type SetLeadSourceAction = ReturnType<typeof setLeadSource>;

export type SetExpectedCloseAction = ReturnType<typeof setExpectedClose>;

export type SetLeadStatusAction = ReturnType<typeof setLeadStatus>;

export type ParkLeadAction = ReturnType<typeof parkLead>;

export type UnparkLeadAction = ReturnType<typeof unparkLead>;

export type AddAngleAction = ReturnType<typeof addAngle>;

export type UpdateAngleAction = ReturnType<typeof updateAngle>;

export type RemoveAngleAction = ReturnType<typeof removeAngle>;

export type DraftMessageAction = ReturnType<typeof draftMessage>;

export type UpdateMessageAction = ReturnType<typeof updateMessage>;

export type ApproveMessageAction = ReturnType<typeof approveMessage>;

export type ReopenMessageAction = ReturnType<typeof reopenMessage>;

export type MarkMessageSentAction = ReturnType<typeof markMessageSent>;

export type DiscardMessageAction = ReturnType<typeof discardMessage>;

export type AddNextStepAction = ReturnType<typeof addNextStep>;

export type UpdateNextStepAction = ReturnType<typeof updateNextStep>;

export type CompleteNextStepAction = ReturnType<typeof completeNextStep>;

export type ReopenNextStepAction = ReturnType<typeof reopenNextStep>;

export type RemoveNextStepAction = ReturnType<typeof removeNextStep>;

export type AddInteractionAction = ReturnType<typeof addInteraction>;

export type UpdateInteractionAction = ReturnType<typeof updateInteraction>;

export type RemoveInteractionAction = ReturnType<typeof removeInteraction>;

export type LinkContactAction = ReturnType<typeof linkContact>;

export type UnlinkContactAction = ReturnType<typeof unlinkContact>;

export type AddReferenceAction = ReturnType<typeof addReference>;

export type RemoveReferenceAction = ReturnType<typeof removeReference>;

export type AddConfidentialItemAction = ReturnType<typeof addConfidentialItem>;

export type RemoveConfidentialItemAction = ReturnType<
  typeof removeConfidentialItem
>;

export type SetContactLinkDealRoleAction = ReturnType<
  typeof setContactLinkDealRole
>;

export type SetInteractionOutcomeAction = ReturnType<
  typeof setInteractionOutcome
>;

export type LeadDetailsAction =
  | SetLeadDetailsAction
  | SetOwnerAction
  | SetLeadSourceAction
  | SetExpectedCloseAction;

export interface LeadDetailsOperations {
  setLeadDetailsOperation: (
    state: LeadGlobalState,
    action: SetLeadDetailsAction,
    dispatch?: SignalDispatch,
  ) => void;
  setOwnerOperation: (
    state: LeadGlobalState,
    action: SetOwnerAction,
    dispatch?: SignalDispatch,
  ) => void;
  setLeadSourceOperation: (
    state: LeadGlobalState,
    action: SetLeadSourceAction,
    dispatch?: SignalDispatch,
  ) => void;
  setExpectedCloseOperation: (
    state: LeadGlobalState,
    action: SetExpectedCloseAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const leadDetailsActions = {
  setLeadDetails,
  setOwner,
  setLeadSource,
  setExpectedClose,
};

export type LeadStatusAction =
  | SetLeadStatusAction
  | ParkLeadAction
  | UnparkLeadAction;

export interface LeadStatusOperations {
  setLeadStatusOperation: (
    state: LeadGlobalState,
    action: SetLeadStatusAction,
    dispatch?: SignalDispatch,
  ) => void;
  parkLeadOperation: (
    state: LeadGlobalState,
    action: ParkLeadAction,
    dispatch?: SignalDispatch,
  ) => void;
  unparkLeadOperation: (
    state: LeadGlobalState,
    action: UnparkLeadAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const leadStatusActions = { setLeadStatus, parkLead, unparkLead };

export type LeadAnglesAction =
  | AddAngleAction
  | UpdateAngleAction
  | RemoveAngleAction;

export interface LeadAnglesOperations {
  addAngleOperation: (
    state: LeadGlobalState,
    action: AddAngleAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateAngleOperation: (
    state: LeadGlobalState,
    action: UpdateAngleAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeAngleOperation: (
    state: LeadGlobalState,
    action: RemoveAngleAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const leadAnglesActions = { addAngle, updateAngle, removeAngle };

export type LeadMessagesAction =
  | DraftMessageAction
  | UpdateMessageAction
  | ApproveMessageAction
  | ReopenMessageAction
  | MarkMessageSentAction
  | DiscardMessageAction;

export interface LeadMessagesOperations {
  draftMessageOperation: (
    state: LeadGlobalState,
    action: DraftMessageAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateMessageOperation: (
    state: LeadGlobalState,
    action: UpdateMessageAction,
    dispatch?: SignalDispatch,
  ) => void;
  approveMessageOperation: (
    state: LeadGlobalState,
    action: ApproveMessageAction,
    dispatch?: SignalDispatch,
  ) => void;
  reopenMessageOperation: (
    state: LeadGlobalState,
    action: ReopenMessageAction,
    dispatch?: SignalDispatch,
  ) => void;
  markMessageSentOperation: (
    state: LeadGlobalState,
    action: MarkMessageSentAction,
    dispatch?: SignalDispatch,
  ) => void;
  discardMessageOperation: (
    state: LeadGlobalState,
    action: DiscardMessageAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const leadMessagesActions = {
  draftMessage,
  updateMessage,
  approveMessage,
  reopenMessage,
  markMessageSent,
  discardMessage,
};

export type LeadRelationshipAction =
  | AddNextStepAction
  | UpdateNextStepAction
  | CompleteNextStepAction
  | ReopenNextStepAction
  | RemoveNextStepAction
  | AddInteractionAction
  | UpdateInteractionAction
  | RemoveInteractionAction
  | LinkContactAction
  | UnlinkContactAction
  | AddReferenceAction
  | RemoveReferenceAction
  | AddConfidentialItemAction
  | RemoveConfidentialItemAction
  | SetContactLinkDealRoleAction
  | SetInteractionOutcomeAction;

export interface LeadRelationshipOperations {
  addNextStepOperation: (
    state: LeadGlobalState,
    action: AddNextStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateNextStepOperation: (
    state: LeadGlobalState,
    action: UpdateNextStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  completeNextStepOperation: (
    state: LeadGlobalState,
    action: CompleteNextStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  reopenNextStepOperation: (
    state: LeadGlobalState,
    action: ReopenNextStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeNextStepOperation: (
    state: LeadGlobalState,
    action: RemoveNextStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  addInteractionOperation: (
    state: LeadGlobalState,
    action: AddInteractionAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateInteractionOperation: (
    state: LeadGlobalState,
    action: UpdateInteractionAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeInteractionOperation: (
    state: LeadGlobalState,
    action: RemoveInteractionAction,
    dispatch?: SignalDispatch,
  ) => void;
  linkContactOperation: (
    state: LeadGlobalState,
    action: LinkContactAction,
    dispatch?: SignalDispatch,
  ) => void;
  unlinkContactOperation: (
    state: LeadGlobalState,
    action: UnlinkContactAction,
    dispatch?: SignalDispatch,
  ) => void;
  addReferenceOperation: (
    state: LeadGlobalState,
    action: AddReferenceAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeReferenceOperation: (
    state: LeadGlobalState,
    action: RemoveReferenceAction,
    dispatch?: SignalDispatch,
  ) => void;
  addConfidentialItemOperation: (
    state: LeadGlobalState,
    action: AddConfidentialItemAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeConfidentialItemOperation: (
    state: LeadGlobalState,
    action: RemoveConfidentialItemAction,
    dispatch?: SignalDispatch,
  ) => void;
  setContactLinkDealRoleOperation: (
    state: LeadGlobalState,
    action: SetContactLinkDealRoleAction,
    dispatch?: SignalDispatch,
  ) => void;
  setInteractionOutcomeOperation: (
    state: LeadGlobalState,
    action: SetInteractionOutcomeAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const leadRelationshipActions = {
  addNextStep,
  updateNextStep,
  completeNextStep,
  reopenNextStep,
  removeNextStep,
  addInteraction,
  updateInteraction,
  removeInteraction,
  linkContact,
  unlinkContact,
  addReference,
  removeReference,
  addConfidentialItem,
  removeConfidentialItem,
  setContactLinkDealRole,
  setInteractionOutcome,
};

export type LeadAction =
  | LeadDetailsAction
  | LeadStatusAction
  | LeadAnglesAction
  | LeadMessagesAction
  | LeadRelationshipAction;

// Assertion functions need an explicitly typed receiver.
const modelUtils: DocumentModelUtils<LeadPHState> = Lead.utils;

export function isLeadDocument(document: unknown): document is LeadDocument {
  return modelUtils.isDocumentOfType(document);
}

export function assertIsLeadDocument(
  document: unknown,
): asserts document is LeadDocument {
  modelUtils.assertIsDocumentOfType(document);
}

export function isLeadState(state: unknown): state is LeadPHState {
  return modelUtils.isStateOfType(state);
}

export function assertIsLeadState(
  state: unknown,
): asserts state is LeadPHState {
  modelUtils.assertIsStateOfType(state);
}

export const initialGlobalState: LeadGlobalState =
  Lead.utils.createState().global;

export const initialLocalState: LeadLocalState = Lead.utils.createState().local;

export function defaultGlobalState(): LeadGlobalState {
  return Lead.utils.createState().global;
}

export function defaultLocalState(): LeadLocalState {
  return Lead.utils.createState().local;
}

export function defaultPHState(): LeadPHState {
  return {
    ...defaultBaseState(),
    global: defaultGlobalState(),
    local: defaultLocalState(),
  };
}

export function createGlobalState(
  state?: Partial<LeadGlobalState>,
): LeadGlobalState {
  return { ...defaultGlobalState(), ...(state || {}) };
}

export function createLocalState(
  state?: Partial<LeadLocalState>,
): LeadLocalState {
  return { ...defaultLocalState(), ...(state || {}) } as LeadLocalState;
}

export function createState(
  baseState?: Partial<PHBaseState>,
  globalState?: Partial<LeadGlobalState>,
  localState?: Partial<LeadLocalState>,
): LeadPHState {
  return {
    ...createBaseState(baseState?.auth, baseState?.document),
    global: createGlobalState(globalState),
    local: createLocalState(localState),
  };
}

export function createLeadDocument(
  state?: Partial<{
    auth?: Partial<PHAuthState>;
    document?: Partial<PHDocumentState>;
    global?: Partial<LeadGlobalState>;
    local?: Partial<LeadLocalState>;
  }>,
): LeadDocument {
  return Lead.utils.createDocument(
    createState(
      createBaseState(state?.auth, { version: 1, ...state?.document }),
      state?.global,
      state?.local,
    ),
  );
}

export const LeadController = PHDocumentController.forDocumentModel<
  LeadPHState,
  LeadAction
>(Lead);
