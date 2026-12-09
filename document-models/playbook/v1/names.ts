/**
 * Version 1 of the Playbook document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The model and what reads it, from ../family.ts.
 * Written by ph migrate. New code can use PlaybookV1 and
 * DocumentOf<typeof PlaybookV1> from the model instead.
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
import { PlaybookV1, playbookUpgradeManifest } from "../family.js";
import * as customUtils from "./utils.js";

export const Playbook = PlaybookV1;

export const reducer = Playbook.reducer;

export const actions = Playbook.actions;

export const utils = { ...Playbook.utils, ...customUtils };

/**
 * The stored specification, as the generated code exported it: the model's
 * documentModel.global without the base state that object also carries.
 */
const { id, name, author, extension, description, specifications } =
  Playbook.documentModel.global;
export const documentModel = {
  id,
  name,
  author,
  extension,
  description,
  specifications,
};

export const { supportedVersions, latestVersion } = playbookUpgradeManifest;

export type PlaybookGlobalState = GlobalStateOf<typeof Playbook>;

export type PlaybookLocalState = LocalStateOf<typeof Playbook>;

export type PlaybookPHState = PHBaseState & {
  global: PlaybookGlobalState;
  local: PlaybookLocalState;
};

export type PlaybookDocument = PHDocument<PlaybookPHState>;

export const {
  addPositioning,
  updatePositioning,
  approvePositioning,
  retirePositioning,
  linkPositioningComparable,
  unlinkPositioningComparable,
  linkPositioningProof,
  unlinkPositioningProof,
  addProofCase,
  updateProofCase,
  removeProofCase,
  addProofEvidence,
  removeProofEvidence,
  linkProofComparable,
  unlinkProofComparable,
  addNeverClaim,
  updateNeverClaim,
  removeNeverClaim,
} = Playbook.actions;

export type AddPositioningAction = ReturnType<typeof addPositioning>;

export type UpdatePositioningAction = ReturnType<typeof updatePositioning>;

export type ApprovePositioningAction = ReturnType<typeof approvePositioning>;

export type RetirePositioningAction = ReturnType<typeof retirePositioning>;

export type LinkPositioningComparableAction = ReturnType<
  typeof linkPositioningComparable
>;

export type UnlinkPositioningComparableAction = ReturnType<
  typeof unlinkPositioningComparable
>;

export type LinkPositioningProofAction = ReturnType<
  typeof linkPositioningProof
>;

export type UnlinkPositioningProofAction = ReturnType<
  typeof unlinkPositioningProof
>;

export type AddProofCaseAction = ReturnType<typeof addProofCase>;

export type UpdateProofCaseAction = ReturnType<typeof updateProofCase>;

export type RemoveProofCaseAction = ReturnType<typeof removeProofCase>;

export type AddProofEvidenceAction = ReturnType<typeof addProofEvidence>;

export type RemoveProofEvidenceAction = ReturnType<typeof removeProofEvidence>;

export type LinkProofComparableAction = ReturnType<typeof linkProofComparable>;

export type UnlinkProofComparableAction = ReturnType<
  typeof unlinkProofComparable
>;

export type AddNeverClaimAction = ReturnType<typeof addNeverClaim>;

export type UpdateNeverClaimAction = ReturnType<typeof updateNeverClaim>;

export type RemoveNeverClaimAction = ReturnType<typeof removeNeverClaim>;

export type PlaybookPositioningAction =
  | AddPositioningAction
  | UpdatePositioningAction
  | ApprovePositioningAction
  | RetirePositioningAction
  | LinkPositioningComparableAction
  | UnlinkPositioningComparableAction
  | LinkPositioningProofAction
  | UnlinkPositioningProofAction;

export interface PlaybookPositioningOperations {
  addPositioningOperation: (
    state: PlaybookGlobalState,
    action: AddPositioningAction,
    dispatch?: SignalDispatch,
  ) => void;
  updatePositioningOperation: (
    state: PlaybookGlobalState,
    action: UpdatePositioningAction,
    dispatch?: SignalDispatch,
  ) => void;
  approvePositioningOperation: (
    state: PlaybookGlobalState,
    action: ApprovePositioningAction,
    dispatch?: SignalDispatch,
  ) => void;
  retirePositioningOperation: (
    state: PlaybookGlobalState,
    action: RetirePositioningAction,
    dispatch?: SignalDispatch,
  ) => void;
  linkPositioningComparableOperation: (
    state: PlaybookGlobalState,
    action: LinkPositioningComparableAction,
    dispatch?: SignalDispatch,
  ) => void;
  unlinkPositioningComparableOperation: (
    state: PlaybookGlobalState,
    action: UnlinkPositioningComparableAction,
    dispatch?: SignalDispatch,
  ) => void;
  linkPositioningProofOperation: (
    state: PlaybookGlobalState,
    action: LinkPositioningProofAction,
    dispatch?: SignalDispatch,
  ) => void;
  unlinkPositioningProofOperation: (
    state: PlaybookGlobalState,
    action: UnlinkPositioningProofAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const playbookPositioningActions = {
  addPositioning,
  updatePositioning,
  approvePositioning,
  retirePositioning,
  linkPositioningComparable,
  unlinkPositioningComparable,
  linkPositioningProof,
  unlinkPositioningProof,
};

export type PlaybookProofsAction =
  | AddProofCaseAction
  | UpdateProofCaseAction
  | RemoveProofCaseAction
  | AddProofEvidenceAction
  | RemoveProofEvidenceAction
  | LinkProofComparableAction
  | UnlinkProofComparableAction;

export interface PlaybookProofsOperations {
  addProofCaseOperation: (
    state: PlaybookGlobalState,
    action: AddProofCaseAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateProofCaseOperation: (
    state: PlaybookGlobalState,
    action: UpdateProofCaseAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeProofCaseOperation: (
    state: PlaybookGlobalState,
    action: RemoveProofCaseAction,
    dispatch?: SignalDispatch,
  ) => void;
  addProofEvidenceOperation: (
    state: PlaybookGlobalState,
    action: AddProofEvidenceAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeProofEvidenceOperation: (
    state: PlaybookGlobalState,
    action: RemoveProofEvidenceAction,
    dispatch?: SignalDispatch,
  ) => void;
  linkProofComparableOperation: (
    state: PlaybookGlobalState,
    action: LinkProofComparableAction,
    dispatch?: SignalDispatch,
  ) => void;
  unlinkProofComparableOperation: (
    state: PlaybookGlobalState,
    action: UnlinkProofComparableAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const playbookProofsActions = {
  addProofCase,
  updateProofCase,
  removeProofCase,
  addProofEvidence,
  removeProofEvidence,
  linkProofComparable,
  unlinkProofComparable,
};

export type PlaybookClaimsAction =
  | AddNeverClaimAction
  | UpdateNeverClaimAction
  | RemoveNeverClaimAction;

export interface PlaybookClaimsOperations {
  addNeverClaimOperation: (
    state: PlaybookGlobalState,
    action: AddNeverClaimAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateNeverClaimOperation: (
    state: PlaybookGlobalState,
    action: UpdateNeverClaimAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeNeverClaimOperation: (
    state: PlaybookGlobalState,
    action: RemoveNeverClaimAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const playbookClaimsActions = {
  addNeverClaim,
  updateNeverClaim,
  removeNeverClaim,
};

export type PlaybookAction =
  | PlaybookPositioningAction
  | PlaybookProofsAction
  | PlaybookClaimsAction;

// Assertion functions need an explicitly typed receiver.
const modelUtils: DocumentModelUtils<PlaybookPHState> = Playbook.utils;

export function isPlaybookDocument(
  document: unknown,
): document is PlaybookDocument {
  return modelUtils.isDocumentOfType(document);
}

export function assertIsPlaybookDocument(
  document: unknown,
): asserts document is PlaybookDocument {
  modelUtils.assertIsDocumentOfType(document);
}

export function isPlaybookState(state: unknown): state is PlaybookPHState {
  return modelUtils.isStateOfType(state);
}

export function assertIsPlaybookState(
  state: unknown,
): asserts state is PlaybookPHState {
  modelUtils.assertIsStateOfType(state);
}

export const initialGlobalState: PlaybookGlobalState =
  Playbook.utils.createState().global;

export const initialLocalState: PlaybookLocalState =
  Playbook.utils.createState().local;

export function defaultGlobalState(): PlaybookGlobalState {
  return Playbook.utils.createState().global;
}

export function defaultLocalState(): PlaybookLocalState {
  return Playbook.utils.createState().local;
}

export function defaultPHState(): PlaybookPHState {
  return {
    ...defaultBaseState(),
    global: defaultGlobalState(),
    local: defaultLocalState(),
  };
}

export function createGlobalState(
  state?: Partial<PlaybookGlobalState>,
): PlaybookGlobalState {
  return { ...defaultGlobalState(), ...(state || {}) };
}

export function createLocalState(
  state?: Partial<PlaybookLocalState>,
): PlaybookLocalState {
  return { ...defaultLocalState(), ...(state || {}) } as PlaybookLocalState;
}

export function createState(
  baseState?: Partial<PHBaseState>,
  globalState?: Partial<PlaybookGlobalState>,
  localState?: Partial<PlaybookLocalState>,
): PlaybookPHState {
  return {
    ...createBaseState(baseState?.auth, baseState?.document),
    global: createGlobalState(globalState),
    local: createLocalState(localState),
  };
}

export function createPlaybookDocument(
  state?: Partial<{
    auth?: Partial<PHAuthState>;
    document?: Partial<PHDocumentState>;
    global?: Partial<PlaybookGlobalState>;
    local?: Partial<PlaybookLocalState>;
  }>,
): PlaybookDocument {
  return Playbook.utils.createDocument(
    createState(
      createBaseState(state?.auth, { version: 1, ...state?.document }),
      state?.global,
      state?.local,
    ),
  );
}

export const PlaybookController = PHDocumentController.forDocumentModel<
  PlaybookPHState,
  PlaybookAction
>(Playbook);
