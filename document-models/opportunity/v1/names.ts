/**
 * Version 1 of the Opportunity document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The model and what reads it, from ../family.ts.
 * Written by ph migrate. New code can use OpportunityV1 and
 * DocumentOf<typeof OpportunityV1> from the model instead.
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
import { OpportunityV1, opportunityUpgradeManifest } from "../family.js";
import * as customUtils from "./utils.js";

export const Opportunity = OpportunityV1;

export const reducer = Opportunity.reducer;

export const actions = Opportunity.actions;

export const utils = { ...Opportunity.utils, ...customUtils };

/**
 * The stored specification, as the generated code exported it: the model's
 * documentModel.global without the base state that object also carries.
 */
const { id, name, author, extension, description, specifications } =
  Opportunity.documentModel.global;
export const documentModel = {
  id,
  name,
  author,
  extension,
  description,
  specifications,
};

export const { supportedVersions, latestVersion } = opportunityUpgradeManifest;

export type OpportunityGlobalState = GlobalStateOf<typeof Opportunity>;

export type OpportunityLocalState = LocalStateOf<typeof Opportunity>;

export type OpportunityPHState = PHBaseState & {
  global: OpportunityGlobalState;
  local: OpportunityLocalState;
};

export type OpportunityDocument = PHDocument<OpportunityPHState>;

export const {
  setOpportunityDetails,
  setOwner,
  setFit,
  setOpportunityStatus,
  decideGoNoGo,
  setBlocked,
  clearBlocked,
  setDecideBy,
  setExpectedOpening,
  addStep,
  updateStep,
  removeStep,
  targetCutOff,
  addCondition,
  updateCondition,
  removeCondition,
  markCondition,
  setAttemptLimit,
  clearAttemptLimit,
  setApplyingEntity,
  markSubmission,
  recordSubmissionOutcome,
  setCoordinator,
  addPartner,
  updatePartner,
  removePartner,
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
  setInteractionOutcome,
} = Opportunity.actions;

export type SetOpportunityDetailsAction = ReturnType<
  typeof setOpportunityDetails
>;

export type SetOwnerAction = ReturnType<typeof setOwner>;

export type SetFitAction = ReturnType<typeof setFit>;

export type SetOpportunityStatusAction = ReturnType<
  typeof setOpportunityStatus
>;

export type DecideGoNoGoAction = ReturnType<typeof decideGoNoGo>;

export type SetBlockedAction = ReturnType<typeof setBlocked>;

export type ClearBlockedAction = ReturnType<typeof clearBlocked>;

export type SetDecideByAction = ReturnType<typeof setDecideBy>;

export type SetExpectedOpeningAction = ReturnType<typeof setExpectedOpening>;

export type AddStepAction = ReturnType<typeof addStep>;

export type UpdateStepAction = ReturnType<typeof updateStep>;

export type RemoveStepAction = ReturnType<typeof removeStep>;

export type TargetCutOffAction = ReturnType<typeof targetCutOff>;

export type AddConditionAction = ReturnType<typeof addCondition>;

export type UpdateConditionAction = ReturnType<typeof updateCondition>;

export type RemoveConditionAction = ReturnType<typeof removeCondition>;

export type MarkConditionAction = ReturnType<typeof markCondition>;

export type SetAttemptLimitAction = ReturnType<typeof setAttemptLimit>;

export type ClearAttemptLimitAction = ReturnType<typeof clearAttemptLimit>;

export type SetApplyingEntityAction = ReturnType<typeof setApplyingEntity>;

export type MarkSubmissionAction = ReturnType<typeof markSubmission>;

export type RecordSubmissionOutcomeAction = ReturnType<
  typeof recordSubmissionOutcome
>;

export type SetCoordinatorAction = ReturnType<typeof setCoordinator>;

export type AddPartnerAction = ReturnType<typeof addPartner>;

export type UpdatePartnerAction = ReturnType<typeof updatePartner>;

export type RemovePartnerAction = ReturnType<typeof removePartner>;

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

export type SetInteractionOutcomeAction = ReturnType<
  typeof setInteractionOutcome
>;

export type OpportunityDetailsAction =
  | SetOpportunityDetailsAction
  | SetOwnerAction
  | SetFitAction;

export interface OpportunityDetailsOperations {
  setOpportunityDetailsOperation: (
    state: OpportunityGlobalState,
    action: SetOpportunityDetailsAction,
    dispatch?: SignalDispatch,
  ) => void;
  setOwnerOperation: (
    state: OpportunityGlobalState,
    action: SetOwnerAction,
    dispatch?: SignalDispatch,
  ) => void;
  setFitOperation: (
    state: OpportunityGlobalState,
    action: SetFitAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const opportunityDetailsActions = {
  setOpportunityDetails,
  setOwner,
  setFit,
};

export type OpportunityStatusAction =
  | SetOpportunityStatusAction
  | DecideGoNoGoAction
  | SetBlockedAction
  | ClearBlockedAction
  | SetDecideByAction
  | SetExpectedOpeningAction;

export interface OpportunityStatusOperations {
  setOpportunityStatusOperation: (
    state: OpportunityGlobalState,
    action: SetOpportunityStatusAction,
    dispatch?: SignalDispatch,
  ) => void;
  decideGoNoGoOperation: (
    state: OpportunityGlobalState,
    action: DecideGoNoGoAction,
    dispatch?: SignalDispatch,
  ) => void;
  setBlockedOperation: (
    state: OpportunityGlobalState,
    action: SetBlockedAction,
    dispatch?: SignalDispatch,
  ) => void;
  clearBlockedOperation: (
    state: OpportunityGlobalState,
    action: ClearBlockedAction,
    dispatch?: SignalDispatch,
  ) => void;
  setDecideByOperation: (
    state: OpportunityGlobalState,
    action: SetDecideByAction,
    dispatch?: SignalDispatch,
  ) => void;
  setExpectedOpeningOperation: (
    state: OpportunityGlobalState,
    action: SetExpectedOpeningAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const opportunityStatusActions = {
  setOpportunityStatus,
  decideGoNoGo,
  setBlocked,
  clearBlocked,
  setDecideBy,
  setExpectedOpening,
};

export type OpportunityDatesAction =
  | AddStepAction
  | UpdateStepAction
  | RemoveStepAction
  | TargetCutOffAction;

export interface OpportunityDatesOperations {
  addStepOperation: (
    state: OpportunityGlobalState,
    action: AddStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateStepOperation: (
    state: OpportunityGlobalState,
    action: UpdateStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeStepOperation: (
    state: OpportunityGlobalState,
    action: RemoveStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  targetCutOffOperation: (
    state: OpportunityGlobalState,
    action: TargetCutOffAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const opportunityDatesActions = {
  addStep,
  updateStep,
  removeStep,
  targetCutOff,
};

export type OpportunityConditionsAction =
  | AddConditionAction
  | UpdateConditionAction
  | RemoveConditionAction
  | MarkConditionAction;

export interface OpportunityConditionsOperations {
  addConditionOperation: (
    state: OpportunityGlobalState,
    action: AddConditionAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateConditionOperation: (
    state: OpportunityGlobalState,
    action: UpdateConditionAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeConditionOperation: (
    state: OpportunityGlobalState,
    action: RemoveConditionAction,
    dispatch?: SignalDispatch,
  ) => void;
  markConditionOperation: (
    state: OpportunityGlobalState,
    action: MarkConditionAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const opportunityConditionsActions = {
  addCondition,
  updateCondition,
  removeCondition,
  markCondition,
};

export type OpportunityLimitsAction =
  | SetAttemptLimitAction
  | ClearAttemptLimitAction
  | SetApplyingEntityAction;

export interface OpportunityLimitsOperations {
  setAttemptLimitOperation: (
    state: OpportunityGlobalState,
    action: SetAttemptLimitAction,
    dispatch?: SignalDispatch,
  ) => void;
  clearAttemptLimitOperation: (
    state: OpportunityGlobalState,
    action: ClearAttemptLimitAction,
    dispatch?: SignalDispatch,
  ) => void;
  setApplyingEntityOperation: (
    state: OpportunityGlobalState,
    action: SetApplyingEntityAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const opportunityLimitsActions = {
  setAttemptLimit,
  clearAttemptLimit,
  setApplyingEntity,
};

export type OpportunitySubmissionsAction =
  | MarkSubmissionAction
  | RecordSubmissionOutcomeAction;

export interface OpportunitySubmissionsOperations {
  markSubmissionOperation: (
    state: OpportunityGlobalState,
    action: MarkSubmissionAction,
    dispatch?: SignalDispatch,
  ) => void;
  recordSubmissionOutcomeOperation: (
    state: OpportunityGlobalState,
    action: RecordSubmissionOutcomeAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const opportunitySubmissionsActions = {
  markSubmission,
  recordSubmissionOutcome,
};

export type OpportunityConsortiumAction =
  | SetCoordinatorAction
  | AddPartnerAction
  | UpdatePartnerAction
  | RemovePartnerAction;

export interface OpportunityConsortiumOperations {
  setCoordinatorOperation: (
    state: OpportunityGlobalState,
    action: SetCoordinatorAction,
    dispatch?: SignalDispatch,
  ) => void;
  addPartnerOperation: (
    state: OpportunityGlobalState,
    action: AddPartnerAction,
    dispatch?: SignalDispatch,
  ) => void;
  updatePartnerOperation: (
    state: OpportunityGlobalState,
    action: UpdatePartnerAction,
    dispatch?: SignalDispatch,
  ) => void;
  removePartnerOperation: (
    state: OpportunityGlobalState,
    action: RemovePartnerAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const opportunityConsortiumActions = {
  setCoordinator,
  addPartner,
  updatePartner,
  removePartner,
};

export type OpportunityRelationshipAction =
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
  | SetInteractionOutcomeAction;

export interface OpportunityRelationshipOperations {
  addNextStepOperation: (
    state: OpportunityGlobalState,
    action: AddNextStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateNextStepOperation: (
    state: OpportunityGlobalState,
    action: UpdateNextStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  completeNextStepOperation: (
    state: OpportunityGlobalState,
    action: CompleteNextStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  reopenNextStepOperation: (
    state: OpportunityGlobalState,
    action: ReopenNextStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeNextStepOperation: (
    state: OpportunityGlobalState,
    action: RemoveNextStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  addInteractionOperation: (
    state: OpportunityGlobalState,
    action: AddInteractionAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateInteractionOperation: (
    state: OpportunityGlobalState,
    action: UpdateInteractionAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeInteractionOperation: (
    state: OpportunityGlobalState,
    action: RemoveInteractionAction,
    dispatch?: SignalDispatch,
  ) => void;
  linkContactOperation: (
    state: OpportunityGlobalState,
    action: LinkContactAction,
    dispatch?: SignalDispatch,
  ) => void;
  unlinkContactOperation: (
    state: OpportunityGlobalState,
    action: UnlinkContactAction,
    dispatch?: SignalDispatch,
  ) => void;
  addReferenceOperation: (
    state: OpportunityGlobalState,
    action: AddReferenceAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeReferenceOperation: (
    state: OpportunityGlobalState,
    action: RemoveReferenceAction,
    dispatch?: SignalDispatch,
  ) => void;
  addConfidentialItemOperation: (
    state: OpportunityGlobalState,
    action: AddConfidentialItemAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeConfidentialItemOperation: (
    state: OpportunityGlobalState,
    action: RemoveConfidentialItemAction,
    dispatch?: SignalDispatch,
  ) => void;
  setInteractionOutcomeOperation: (
    state: OpportunityGlobalState,
    action: SetInteractionOutcomeAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const opportunityRelationshipActions = {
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
  setInteractionOutcome,
};

export type OpportunityAction =
  | OpportunityDetailsAction
  | OpportunityStatusAction
  | OpportunityDatesAction
  | OpportunityConditionsAction
  | OpportunityLimitsAction
  | OpportunitySubmissionsAction
  | OpportunityConsortiumAction
  | OpportunityRelationshipAction;

// Assertion functions need an explicitly typed receiver.
const modelUtils: DocumentModelUtils<OpportunityPHState> = Opportunity.utils;

export function isOpportunityDocument(
  document: unknown,
): document is OpportunityDocument {
  return modelUtils.isDocumentOfType(document);
}

export function assertIsOpportunityDocument(
  document: unknown,
): asserts document is OpportunityDocument {
  modelUtils.assertIsDocumentOfType(document);
}

export function isOpportunityState(
  state: unknown,
): state is OpportunityPHState {
  return modelUtils.isStateOfType(state);
}

export function assertIsOpportunityState(
  state: unknown,
): asserts state is OpportunityPHState {
  modelUtils.assertIsStateOfType(state);
}

export const initialGlobalState: OpportunityGlobalState =
  Opportunity.utils.createState().global;

export const initialLocalState: OpportunityLocalState =
  Opportunity.utils.createState().local;

export function defaultGlobalState(): OpportunityGlobalState {
  return Opportunity.utils.createState().global;
}

export function defaultLocalState(): OpportunityLocalState {
  return Opportunity.utils.createState().local;
}

export function defaultPHState(): OpportunityPHState {
  return {
    ...defaultBaseState(),
    global: defaultGlobalState(),
    local: defaultLocalState(),
  };
}

export function createGlobalState(
  state?: Partial<OpportunityGlobalState>,
): OpportunityGlobalState {
  return { ...defaultGlobalState(), ...(state || {}) };
}

export function createLocalState(
  state?: Partial<OpportunityLocalState>,
): OpportunityLocalState {
  return { ...defaultLocalState(), ...(state || {}) } as OpportunityLocalState;
}

export function createState(
  baseState?: Partial<PHBaseState>,
  globalState?: Partial<OpportunityGlobalState>,
  localState?: Partial<OpportunityLocalState>,
): OpportunityPHState {
  return {
    ...createBaseState(baseState?.auth, baseState?.document),
    global: createGlobalState(globalState),
    local: createLocalState(localState),
  };
}

export function createOpportunityDocument(
  state?: Partial<{
    auth?: Partial<PHAuthState>;
    document?: Partial<PHDocumentState>;
    global?: Partial<OpportunityGlobalState>;
    local?: Partial<OpportunityLocalState>;
  }>,
): OpportunityDocument {
  return Opportunity.utils.createDocument(
    createState(
      createBaseState(state?.auth, { version: 1, ...state?.document }),
      state?.global,
      state?.local,
    ),
  );
}

export const OpportunityController = PHDocumentController.forDocumentModel<
  OpportunityPHState,
  OpportunityAction
>(Opportunity);
