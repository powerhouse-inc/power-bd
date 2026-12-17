/**
 * Version 1 of the Proposal document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The model and what reads it, from ../family.ts.
 * Written by ph migrate. New code can use ProposalV1 and
 * DocumentOf<typeof ProposalV1> from the model instead.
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
import { ProposalV1, proposalUpgradeManifest } from "../family.js";
import * as customUtils from "./utils.js";

export const Proposal = ProposalV1;

export const reducer = Proposal.reducer;

export const actions = Proposal.actions;

export const utils = { ...Proposal.utils, ...customUtils };

/**
 * The stored specification, as the generated code exported it: the model's
 * documentModel.global without the base state that object also carries.
 */
const { id, name, author, extension, description, specifications } =
  Proposal.documentModel.global;
export const documentModel = {
  id,
  name,
  author,
  extension,
  description,
  specifications,
};

export const { supportedVersions, latestVersion } = proposalUpgradeManifest;

export type ProposalGlobalState = GlobalStateOf<typeof Proposal>;

export type ProposalLocalState = LocalStateOf<typeof Proposal>;

export type ProposalPHState = PHBaseState & {
  global: ProposalGlobalState;
  local: ProposalLocalState;
};

export type ProposalDocument = PHDocument<ProposalPHState>;

export const {
  setProposalDetails,
  setProposalParties,
  approveProposal,
  reopenProposal,
  markProposalSent,
  setSentCopy,
  recordProposalAnswer,
  setSignedCopy,
  withdrawProposal,
  supersedeProposal,
  addReference,
  removeReference,
  addPackage,
  updatePackage,
  removePackage,
  reorderPackages,
  addDeliverable,
  updateDeliverable,
  setDeliverablePrice,
  removeDeliverable,
  reorderDeliverables,
  addOption,
  updateOption,
  removeOption,
  addAdjustment,
  removeAdjustment,
  addPaymentStep,
  updatePaymentStep,
  removePaymentStep,
  addActor,
  updateActor,
  removeActor,
  addUseCase,
  updateUseCase,
  removeUseCase,
  addBoundary,
  updateBoundary,
  removeBoundary,
  addSection,
  updateSection,
  removeSection,
  reorderSections,
  addClause,
  updateClause,
  removeClause,
  reorderClauses,
  addAnnex,
  updateAnnex,
  removeAnnex,
  addFigure,
  updateFigure,
  removeFigure,
  reorderFigures,
} = Proposal.actions;

export type SetProposalDetailsAction = ReturnType<typeof setProposalDetails>;

export type SetProposalPartiesAction = ReturnType<typeof setProposalParties>;

export type ApproveProposalAction = ReturnType<typeof approveProposal>;

export type ReopenProposalAction = ReturnType<typeof reopenProposal>;

export type MarkProposalSentAction = ReturnType<typeof markProposalSent>;

export type SetSentCopyAction = ReturnType<typeof setSentCopy>;

export type RecordProposalAnswerAction = ReturnType<
  typeof recordProposalAnswer
>;

export type SetSignedCopyAction = ReturnType<typeof setSignedCopy>;

export type WithdrawProposalAction = ReturnType<typeof withdrawProposal>;

export type SupersedeProposalAction = ReturnType<typeof supersedeProposal>;

export type AddReferenceAction = ReturnType<typeof addReference>;

export type RemoveReferenceAction = ReturnType<typeof removeReference>;

export type AddPackageAction = ReturnType<typeof addPackage>;

export type UpdatePackageAction = ReturnType<typeof updatePackage>;

export type RemovePackageAction = ReturnType<typeof removePackage>;

export type ReorderPackagesAction = ReturnType<typeof reorderPackages>;

export type AddDeliverableAction = ReturnType<typeof addDeliverable>;

export type UpdateDeliverableAction = ReturnType<typeof updateDeliverable>;

export type SetDeliverablePriceAction = ReturnType<typeof setDeliverablePrice>;

export type RemoveDeliverableAction = ReturnType<typeof removeDeliverable>;

export type ReorderDeliverablesAction = ReturnType<typeof reorderDeliverables>;

export type AddOptionAction = ReturnType<typeof addOption>;

export type UpdateOptionAction = ReturnType<typeof updateOption>;

export type RemoveOptionAction = ReturnType<typeof removeOption>;

export type AddAdjustmentAction = ReturnType<typeof addAdjustment>;

export type RemoveAdjustmentAction = ReturnType<typeof removeAdjustment>;

export type AddPaymentStepAction = ReturnType<typeof addPaymentStep>;

export type UpdatePaymentStepAction = ReturnType<typeof updatePaymentStep>;

export type RemovePaymentStepAction = ReturnType<typeof removePaymentStep>;

export type AddActorAction = ReturnType<typeof addActor>;

export type UpdateActorAction = ReturnType<typeof updateActor>;

export type RemoveActorAction = ReturnType<typeof removeActor>;

export type AddUseCaseAction = ReturnType<typeof addUseCase>;

export type UpdateUseCaseAction = ReturnType<typeof updateUseCase>;

export type RemoveUseCaseAction = ReturnType<typeof removeUseCase>;

export type AddBoundaryAction = ReturnType<typeof addBoundary>;

export type UpdateBoundaryAction = ReturnType<typeof updateBoundary>;

export type RemoveBoundaryAction = ReturnType<typeof removeBoundary>;

export type AddSectionAction = ReturnType<typeof addSection>;

export type UpdateSectionAction = ReturnType<typeof updateSection>;

export type RemoveSectionAction = ReturnType<typeof removeSection>;

export type ReorderSectionsAction = ReturnType<typeof reorderSections>;

export type AddClauseAction = ReturnType<typeof addClause>;

export type UpdateClauseAction = ReturnType<typeof updateClause>;

export type RemoveClauseAction = ReturnType<typeof removeClause>;

export type ReorderClausesAction = ReturnType<typeof reorderClauses>;

export type AddAnnexAction = ReturnType<typeof addAnnex>;

export type UpdateAnnexAction = ReturnType<typeof updateAnnex>;

export type RemoveAnnexAction = ReturnType<typeof removeAnnex>;

export type AddFigureAction = ReturnType<typeof addFigure>;

export type UpdateFigureAction = ReturnType<typeof updateFigure>;

export type RemoveFigureAction = ReturnType<typeof removeFigure>;

export type ReorderFiguresAction = ReturnType<typeof reorderFigures>;

export type ProposalDetailsAction =
  | SetProposalDetailsAction
  | SetProposalPartiesAction;

export interface ProposalDetailsOperations {
  setProposalDetailsOperation: (
    state: ProposalGlobalState,
    action: SetProposalDetailsAction,
    dispatch?: SignalDispatch,
  ) => void;
  setProposalPartiesOperation: (
    state: ProposalGlobalState,
    action: SetProposalPartiesAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const proposalDetailsActions = {
  setProposalDetails,
  setProposalParties,
};

export type ProposalStatusAction =
  | ApproveProposalAction
  | ReopenProposalAction
  | MarkProposalSentAction
  | SetSentCopyAction
  | RecordProposalAnswerAction
  | SetSignedCopyAction
  | WithdrawProposalAction
  | SupersedeProposalAction;

export interface ProposalStatusOperations {
  approveProposalOperation: (
    state: ProposalGlobalState,
    action: ApproveProposalAction,
    dispatch?: SignalDispatch,
  ) => void;
  reopenProposalOperation: (
    state: ProposalGlobalState,
    action: ReopenProposalAction,
    dispatch?: SignalDispatch,
  ) => void;
  markProposalSentOperation: (
    state: ProposalGlobalState,
    action: MarkProposalSentAction,
    dispatch?: SignalDispatch,
  ) => void;
  setSentCopyOperation: (
    state: ProposalGlobalState,
    action: SetSentCopyAction,
    dispatch?: SignalDispatch,
  ) => void;
  recordProposalAnswerOperation: (
    state: ProposalGlobalState,
    action: RecordProposalAnswerAction,
    dispatch?: SignalDispatch,
  ) => void;
  setSignedCopyOperation: (
    state: ProposalGlobalState,
    action: SetSignedCopyAction,
    dispatch?: SignalDispatch,
  ) => void;
  withdrawProposalOperation: (
    state: ProposalGlobalState,
    action: WithdrawProposalAction,
    dispatch?: SignalDispatch,
  ) => void;
  supersedeProposalOperation: (
    state: ProposalGlobalState,
    action: SupersedeProposalAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const proposalStatusActions = {
  approveProposal,
  reopenProposal,
  markProposalSent,
  setSentCopy,
  recordProposalAnswer,
  setSignedCopy,
  withdrawProposal,
  supersedeProposal,
};

export type ProposalReferencesAction =
  | AddReferenceAction
  | RemoveReferenceAction;

export interface ProposalReferencesOperations {
  addReferenceOperation: (
    state: ProposalGlobalState,
    action: AddReferenceAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeReferenceOperation: (
    state: ProposalGlobalState,
    action: RemoveReferenceAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const proposalReferencesActions = { addReference, removeReference };

export type ProposalPackagesAction =
  | AddPackageAction
  | UpdatePackageAction
  | RemovePackageAction
  | ReorderPackagesAction;

export interface ProposalPackagesOperations {
  addPackageOperation: (
    state: ProposalGlobalState,
    action: AddPackageAction,
    dispatch?: SignalDispatch,
  ) => void;
  updatePackageOperation: (
    state: ProposalGlobalState,
    action: UpdatePackageAction,
    dispatch?: SignalDispatch,
  ) => void;
  removePackageOperation: (
    state: ProposalGlobalState,
    action: RemovePackageAction,
    dispatch?: SignalDispatch,
  ) => void;
  reorderPackagesOperation: (
    state: ProposalGlobalState,
    action: ReorderPackagesAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const proposalPackagesActions = {
  addPackage,
  updatePackage,
  removePackage,
  reorderPackages,
};

export type ProposalDeliverablesAction =
  | AddDeliverableAction
  | UpdateDeliverableAction
  | SetDeliverablePriceAction
  | RemoveDeliverableAction
  | ReorderDeliverablesAction;

export interface ProposalDeliverablesOperations {
  addDeliverableOperation: (
    state: ProposalGlobalState,
    action: AddDeliverableAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateDeliverableOperation: (
    state: ProposalGlobalState,
    action: UpdateDeliverableAction,
    dispatch?: SignalDispatch,
  ) => void;
  setDeliverablePriceOperation: (
    state: ProposalGlobalState,
    action: SetDeliverablePriceAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeDeliverableOperation: (
    state: ProposalGlobalState,
    action: RemoveDeliverableAction,
    dispatch?: SignalDispatch,
  ) => void;
  reorderDeliverablesOperation: (
    state: ProposalGlobalState,
    action: ReorderDeliverablesAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const proposalDeliverablesActions = {
  addDeliverable,
  updateDeliverable,
  setDeliverablePrice,
  removeDeliverable,
  reorderDeliverables,
};

export type ProposalOptionsAction =
  | AddOptionAction
  | UpdateOptionAction
  | RemoveOptionAction
  | AddAdjustmentAction
  | RemoveAdjustmentAction;

export interface ProposalOptionsOperations {
  addOptionOperation: (
    state: ProposalGlobalState,
    action: AddOptionAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateOptionOperation: (
    state: ProposalGlobalState,
    action: UpdateOptionAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeOptionOperation: (
    state: ProposalGlobalState,
    action: RemoveOptionAction,
    dispatch?: SignalDispatch,
  ) => void;
  addAdjustmentOperation: (
    state: ProposalGlobalState,
    action: AddAdjustmentAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeAdjustmentOperation: (
    state: ProposalGlobalState,
    action: RemoveAdjustmentAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const proposalOptionsActions = {
  addOption,
  updateOption,
  removeOption,
  addAdjustment,
  removeAdjustment,
};

export type ProposalPaymentAction =
  | AddPaymentStepAction
  | UpdatePaymentStepAction
  | RemovePaymentStepAction;

export interface ProposalPaymentOperations {
  addPaymentStepOperation: (
    state: ProposalGlobalState,
    action: AddPaymentStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  updatePaymentStepOperation: (
    state: ProposalGlobalState,
    action: UpdatePaymentStepAction,
    dispatch?: SignalDispatch,
  ) => void;
  removePaymentStepOperation: (
    state: ProposalGlobalState,
    action: RemovePaymentStepAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const proposalPaymentActions = {
  addPaymentStep,
  updatePaymentStep,
  removePaymentStep,
};

export type ProposalScopeAction =
  | AddActorAction
  | UpdateActorAction
  | RemoveActorAction
  | AddUseCaseAction
  | UpdateUseCaseAction
  | RemoveUseCaseAction
  | AddBoundaryAction
  | UpdateBoundaryAction
  | RemoveBoundaryAction;

export interface ProposalScopeOperations {
  addActorOperation: (
    state: ProposalGlobalState,
    action: AddActorAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateActorOperation: (
    state: ProposalGlobalState,
    action: UpdateActorAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeActorOperation: (
    state: ProposalGlobalState,
    action: RemoveActorAction,
    dispatch?: SignalDispatch,
  ) => void;
  addUseCaseOperation: (
    state: ProposalGlobalState,
    action: AddUseCaseAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateUseCaseOperation: (
    state: ProposalGlobalState,
    action: UpdateUseCaseAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeUseCaseOperation: (
    state: ProposalGlobalState,
    action: RemoveUseCaseAction,
    dispatch?: SignalDispatch,
  ) => void;
  addBoundaryOperation: (
    state: ProposalGlobalState,
    action: AddBoundaryAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateBoundaryOperation: (
    state: ProposalGlobalState,
    action: UpdateBoundaryAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeBoundaryOperation: (
    state: ProposalGlobalState,
    action: RemoveBoundaryAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const proposalScopeActions = {
  addActor,
  updateActor,
  removeActor,
  addUseCase,
  updateUseCase,
  removeUseCase,
  addBoundary,
  updateBoundary,
  removeBoundary,
};

export type ProposalContentAction =
  | AddSectionAction
  | UpdateSectionAction
  | RemoveSectionAction
  | ReorderSectionsAction
  | AddClauseAction
  | UpdateClauseAction
  | RemoveClauseAction
  | ReorderClausesAction
  | AddAnnexAction
  | UpdateAnnexAction
  | RemoveAnnexAction
  | AddFigureAction
  | UpdateFigureAction
  | RemoveFigureAction
  | ReorderFiguresAction;

export interface ProposalContentOperations {
  addSectionOperation: (
    state: ProposalGlobalState,
    action: AddSectionAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateSectionOperation: (
    state: ProposalGlobalState,
    action: UpdateSectionAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeSectionOperation: (
    state: ProposalGlobalState,
    action: RemoveSectionAction,
    dispatch?: SignalDispatch,
  ) => void;
  reorderSectionsOperation: (
    state: ProposalGlobalState,
    action: ReorderSectionsAction,
    dispatch?: SignalDispatch,
  ) => void;
  addClauseOperation: (
    state: ProposalGlobalState,
    action: AddClauseAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateClauseOperation: (
    state: ProposalGlobalState,
    action: UpdateClauseAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeClauseOperation: (
    state: ProposalGlobalState,
    action: RemoveClauseAction,
    dispatch?: SignalDispatch,
  ) => void;
  reorderClausesOperation: (
    state: ProposalGlobalState,
    action: ReorderClausesAction,
    dispatch?: SignalDispatch,
  ) => void;
  addAnnexOperation: (
    state: ProposalGlobalState,
    action: AddAnnexAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateAnnexOperation: (
    state: ProposalGlobalState,
    action: UpdateAnnexAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeAnnexOperation: (
    state: ProposalGlobalState,
    action: RemoveAnnexAction,
    dispatch?: SignalDispatch,
  ) => void;
  addFigureOperation: (
    state: ProposalGlobalState,
    action: AddFigureAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateFigureOperation: (
    state: ProposalGlobalState,
    action: UpdateFigureAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeFigureOperation: (
    state: ProposalGlobalState,
    action: RemoveFigureAction,
    dispatch?: SignalDispatch,
  ) => void;
  reorderFiguresOperation: (
    state: ProposalGlobalState,
    action: ReorderFiguresAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const proposalContentActions = {
  addSection,
  updateSection,
  removeSection,
  reorderSections,
  addClause,
  updateClause,
  removeClause,
  reorderClauses,
  addAnnex,
  updateAnnex,
  removeAnnex,
  addFigure,
  updateFigure,
  removeFigure,
  reorderFigures,
};

export type ProposalAction =
  | ProposalDetailsAction
  | ProposalStatusAction
  | ProposalReferencesAction
  | ProposalPackagesAction
  | ProposalDeliverablesAction
  | ProposalOptionsAction
  | ProposalPaymentAction
  | ProposalScopeAction
  | ProposalContentAction;

// Assertion functions need an explicitly typed receiver.
const modelUtils: DocumentModelUtils<ProposalPHState> = Proposal.utils;

export function isProposalDocument(
  document: unknown,
): document is ProposalDocument {
  return modelUtils.isDocumentOfType(document);
}

export function assertIsProposalDocument(
  document: unknown,
): asserts document is ProposalDocument {
  modelUtils.assertIsDocumentOfType(document);
}

export function isProposalState(state: unknown): state is ProposalPHState {
  return modelUtils.isStateOfType(state);
}

export function assertIsProposalState(
  state: unknown,
): asserts state is ProposalPHState {
  modelUtils.assertIsStateOfType(state);
}

export const initialGlobalState: ProposalGlobalState =
  Proposal.utils.createState().global;

export const initialLocalState: ProposalLocalState =
  Proposal.utils.createState().local;

export function defaultGlobalState(): ProposalGlobalState {
  return Proposal.utils.createState().global;
}

export function defaultLocalState(): ProposalLocalState {
  return Proposal.utils.createState().local;
}

export function defaultPHState(): ProposalPHState {
  return {
    ...defaultBaseState(),
    global: defaultGlobalState(),
    local: defaultLocalState(),
  };
}

export function createGlobalState(
  state?: Partial<ProposalGlobalState>,
): ProposalGlobalState {
  return { ...defaultGlobalState(), ...(state || {}) };
}

export function createLocalState(
  state?: Partial<ProposalLocalState>,
): ProposalLocalState {
  return { ...defaultLocalState(), ...(state || {}) } as ProposalLocalState;
}

export function createState(
  baseState?: Partial<PHBaseState>,
  globalState?: Partial<ProposalGlobalState>,
  localState?: Partial<ProposalLocalState>,
): ProposalPHState {
  return {
    ...createBaseState(baseState?.auth, baseState?.document),
    global: createGlobalState(globalState),
    local: createLocalState(localState),
  };
}

export function createProposalDocument(
  state?: Partial<{
    auth?: Partial<PHAuthState>;
    document?: Partial<PHDocumentState>;
    global?: Partial<ProposalGlobalState>;
    local?: Partial<ProposalLocalState>;
  }>,
): ProposalDocument {
  return Proposal.utils.createDocument(
    createState(
      createBaseState(state?.auth, { version: 1, ...state?.document }),
      state?.global,
      state?.local,
    ),
  );
}

export const ProposalController = PHDocumentController.forDocumentModel<
  ProposalPHState,
  ProposalAction
>(Proposal);
