/**
 * Version 1 of the Decision document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The model and what reads it, from ../family.ts.
 * Written by ph migrate. New code can use DecisionV1 and
 * DocumentOf<typeof DecisionV1> from the model instead.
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
import { DecisionV1, decisionUpgradeManifest } from "../family.js";
import * as customUtils from "./utils.js";

export const Decision = DecisionV1;

export const reducer = Decision.reducer;

export const actions = Decision.actions;

export const utils = { ...Decision.utils, ...customUtils };

/**
 * The stored specification, as the generated code exported it: the model's
 * documentModel.global without the base state that object also carries.
 */
const { id, name, author, extension, description, specifications } =
  Decision.documentModel.global;
export const documentModel = {
  id,
  name,
  author,
  extension,
  description,
  specifications,
};

export const { supportedVersions, latestVersion } = decisionUpgradeManifest;

export type DecisionGlobalState = GlobalStateOf<typeof Decision>;

export type DecisionLocalState = LocalStateOf<typeof Decision>;

export type DecisionPHState = PHBaseState & {
  global: DecisionGlobalState;
  local: DecisionLocalState;
};

export type DecisionDocument = PHDocument<DecisionPHState>;

export const {
  setQuestion,
  setDecisionOwner,
  setDecideBy,
  answerDecision,
  reopenDecision,
  withdrawDecision,
  addReference,
  removeReference,
} = Decision.actions;

export type SetQuestionAction = ReturnType<typeof setQuestion>;

export type SetDecisionOwnerAction = ReturnType<typeof setDecisionOwner>;

export type SetDecideByAction = ReturnType<typeof setDecideBy>;

export type AnswerDecisionAction = ReturnType<typeof answerDecision>;

export type ReopenDecisionAction = ReturnType<typeof reopenDecision>;

export type WithdrawDecisionAction = ReturnType<typeof withdrawDecision>;

export type AddReferenceAction = ReturnType<typeof addReference>;

export type RemoveReferenceAction = ReturnType<typeof removeReference>;

export type DecisionDetailsAction =
  | SetQuestionAction
  | SetDecisionOwnerAction
  | SetDecideByAction;

export interface DecisionDetailsOperations {
  setQuestionOperation: (
    state: DecisionGlobalState,
    action: SetQuestionAction,
    dispatch?: SignalDispatch,
  ) => void;
  setDecisionOwnerOperation: (
    state: DecisionGlobalState,
    action: SetDecisionOwnerAction,
    dispatch?: SignalDispatch,
  ) => void;
  setDecideByOperation: (
    state: DecisionGlobalState,
    action: SetDecideByAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const decisionDetailsActions = {
  setQuestion,
  setDecisionOwner,
  setDecideBy,
};

export type DecisionStatusAction =
  | AnswerDecisionAction
  | ReopenDecisionAction
  | WithdrawDecisionAction;

export interface DecisionStatusOperations {
  answerDecisionOperation: (
    state: DecisionGlobalState,
    action: AnswerDecisionAction,
    dispatch?: SignalDispatch,
  ) => void;
  reopenDecisionOperation: (
    state: DecisionGlobalState,
    action: ReopenDecisionAction,
    dispatch?: SignalDispatch,
  ) => void;
  withdrawDecisionOperation: (
    state: DecisionGlobalState,
    action: WithdrawDecisionAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const decisionStatusActions = {
  answerDecision,
  reopenDecision,
  withdrawDecision,
};

export type DecisionReferencesAction =
  | AddReferenceAction
  | RemoveReferenceAction;

export interface DecisionReferencesOperations {
  addReferenceOperation: (
    state: DecisionGlobalState,
    action: AddReferenceAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeReferenceOperation: (
    state: DecisionGlobalState,
    action: RemoveReferenceAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const decisionReferencesActions = { addReference, removeReference };

export type DecisionAction =
  | DecisionDetailsAction
  | DecisionStatusAction
  | DecisionReferencesAction;

// Assertion functions need an explicitly typed receiver.
const modelUtils: DocumentModelUtils<DecisionPHState> = Decision.utils;

export function isDecisionDocument(
  document: unknown,
): document is DecisionDocument {
  return modelUtils.isDocumentOfType(document);
}

export function assertIsDecisionDocument(
  document: unknown,
): asserts document is DecisionDocument {
  modelUtils.assertIsDocumentOfType(document);
}

export function isDecisionState(state: unknown): state is DecisionPHState {
  return modelUtils.isStateOfType(state);
}

export function assertIsDecisionState(
  state: unknown,
): asserts state is DecisionPHState {
  modelUtils.assertIsStateOfType(state);
}

export const initialGlobalState: DecisionGlobalState =
  Decision.utils.createState().global;

export const initialLocalState: DecisionLocalState =
  Decision.utils.createState().local;

export function defaultGlobalState(): DecisionGlobalState {
  return Decision.utils.createState().global;
}

export function defaultLocalState(): DecisionLocalState {
  return Decision.utils.createState().local;
}

export function defaultPHState(): DecisionPHState {
  return {
    ...defaultBaseState(),
    global: defaultGlobalState(),
    local: defaultLocalState(),
  };
}

export function createGlobalState(
  state?: Partial<DecisionGlobalState>,
): DecisionGlobalState {
  return { ...defaultGlobalState(), ...(state || {}) };
}

export function createLocalState(
  state?: Partial<DecisionLocalState>,
): DecisionLocalState {
  return { ...defaultLocalState(), ...(state || {}) } as DecisionLocalState;
}

export function createState(
  baseState?: Partial<PHBaseState>,
  globalState?: Partial<DecisionGlobalState>,
  localState?: Partial<DecisionLocalState>,
): DecisionPHState {
  return {
    ...createBaseState(baseState?.auth, baseState?.document),
    global: createGlobalState(globalState),
    local: createLocalState(localState),
  };
}

export function createDecisionDocument(
  state?: Partial<{
    auth?: Partial<PHAuthState>;
    document?: Partial<PHDocumentState>;
    global?: Partial<DecisionGlobalState>;
    local?: Partial<DecisionLocalState>;
  }>,
): DecisionDocument {
  return Decision.utils.createDocument(
    createState(
      createBaseState(state?.auth, { version: 1, ...state?.document }),
      state?.global,
      state?.local,
    ),
  );
}

export const DecisionController = PHDocumentController.forDocumentModel<
  DecisionPHState,
  DecisionAction
>(Decision);
