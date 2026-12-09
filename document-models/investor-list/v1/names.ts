/**
 * Version 1 of the Investor List document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The model and what reads it, from ../family.ts.
 * Written by ph migrate. New code can use InvestorListV1 and
 * DocumentOf<typeof InvestorListV1> from the model instead.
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
import { InvestorListV1, investorListUpgradeManifest } from "../family.js";
import * as customUtils from "./utils.js";

export const InvestorList = InvestorListV1;

export const reducer = InvestorList.reducer;

export const actions = InvestorList.actions;

export const utils = { ...InvestorList.utils, ...customUtils };

/**
 * The stored specification, as the generated code exported it: the model's
 * documentModel.global without the base state that object also carries.
 */
const { id, name, author, extension, description, specifications } =
  InvestorList.documentModel.global;
export const documentModel = {
  id,
  name,
  author,
  extension,
  description,
  specifications,
};

export const { supportedVersions, latestVersion } = investorListUpgradeManifest;

export type InvestorListGlobalState = GlobalStateOf<typeof InvestorList>;

export type InvestorListLocalState = LocalStateOf<typeof InvestorList>;

export type InvestorListPHState = PHBaseState & {
  global: InvestorListGlobalState;
  local: InvestorListLocalState;
};

export type InvestorListDocument = PHDocument<InvestorListPHState>;

export const {
  addRows,
  updateRow,
  shortlistRow,
  excludeRow,
  relistRow,
  setRowThesis,
  linkRowComparable,
  unlinkRowComparable,
  markRowEngaged,
  removeRow,
} = InvestorList.actions;

export type AddRowsAction = ReturnType<typeof addRows>;

export type UpdateRowAction = ReturnType<typeof updateRow>;

export type ShortlistRowAction = ReturnType<typeof shortlistRow>;

export type ExcludeRowAction = ReturnType<typeof excludeRow>;

export type RelistRowAction = ReturnType<typeof relistRow>;

export type SetRowThesisAction = ReturnType<typeof setRowThesis>;

export type LinkRowComparableAction = ReturnType<typeof linkRowComparable>;

export type UnlinkRowComparableAction = ReturnType<typeof unlinkRowComparable>;

export type MarkRowEngagedAction = ReturnType<typeof markRowEngaged>;

export type RemoveRowAction = ReturnType<typeof removeRow>;

export type InvestorListRowsAction =
  | AddRowsAction
  | UpdateRowAction
  | ShortlistRowAction
  | ExcludeRowAction
  | RelistRowAction
  | SetRowThesisAction
  | LinkRowComparableAction
  | UnlinkRowComparableAction
  | MarkRowEngagedAction
  | RemoveRowAction;

export interface InvestorListRowsOperations {
  addRowsOperation: (
    state: InvestorListGlobalState,
    action: AddRowsAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateRowOperation: (
    state: InvestorListGlobalState,
    action: UpdateRowAction,
    dispatch?: SignalDispatch,
  ) => void;
  shortlistRowOperation: (
    state: InvestorListGlobalState,
    action: ShortlistRowAction,
    dispatch?: SignalDispatch,
  ) => void;
  excludeRowOperation: (
    state: InvestorListGlobalState,
    action: ExcludeRowAction,
    dispatch?: SignalDispatch,
  ) => void;
  relistRowOperation: (
    state: InvestorListGlobalState,
    action: RelistRowAction,
    dispatch?: SignalDispatch,
  ) => void;
  setRowThesisOperation: (
    state: InvestorListGlobalState,
    action: SetRowThesisAction,
    dispatch?: SignalDispatch,
  ) => void;
  linkRowComparableOperation: (
    state: InvestorListGlobalState,
    action: LinkRowComparableAction,
    dispatch?: SignalDispatch,
  ) => void;
  unlinkRowComparableOperation: (
    state: InvestorListGlobalState,
    action: UnlinkRowComparableAction,
    dispatch?: SignalDispatch,
  ) => void;
  markRowEngagedOperation: (
    state: InvestorListGlobalState,
    action: MarkRowEngagedAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeRowOperation: (
    state: InvestorListGlobalState,
    action: RemoveRowAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const investorListRowsActions = {
  addRows,
  updateRow,
  shortlistRow,
  excludeRow,
  relistRow,
  setRowThesis,
  linkRowComparable,
  unlinkRowComparable,
  markRowEngaged,
  removeRow,
};

export type InvestorListAction = InvestorListRowsAction;

// Assertion functions need an explicitly typed receiver.
const modelUtils: DocumentModelUtils<InvestorListPHState> = InvestorList.utils;

export function isInvestorListDocument(
  document: unknown,
): document is InvestorListDocument {
  return modelUtils.isDocumentOfType(document);
}

export function assertIsInvestorListDocument(
  document: unknown,
): asserts document is InvestorListDocument {
  modelUtils.assertIsDocumentOfType(document);
}

export function isInvestorListState(
  state: unknown,
): state is InvestorListPHState {
  return modelUtils.isStateOfType(state);
}

export function assertIsInvestorListState(
  state: unknown,
): asserts state is InvestorListPHState {
  modelUtils.assertIsStateOfType(state);
}

export const initialGlobalState: InvestorListGlobalState =
  InvestorList.utils.createState().global;

export const initialLocalState: InvestorListLocalState =
  InvestorList.utils.createState().local;

export function defaultGlobalState(): InvestorListGlobalState {
  return InvestorList.utils.createState().global;
}

export function defaultLocalState(): InvestorListLocalState {
  return InvestorList.utils.createState().local;
}

export function defaultPHState(): InvestorListPHState {
  return {
    ...defaultBaseState(),
    global: defaultGlobalState(),
    local: defaultLocalState(),
  };
}

export function createGlobalState(
  state?: Partial<InvestorListGlobalState>,
): InvestorListGlobalState {
  return { ...defaultGlobalState(), ...(state || {}) };
}

export function createLocalState(
  state?: Partial<InvestorListLocalState>,
): InvestorListLocalState {
  return { ...defaultLocalState(), ...(state || {}) } as InvestorListLocalState;
}

export function createState(
  baseState?: Partial<PHBaseState>,
  globalState?: Partial<InvestorListGlobalState>,
  localState?: Partial<InvestorListLocalState>,
): InvestorListPHState {
  return {
    ...createBaseState(baseState?.auth, baseState?.document),
    global: createGlobalState(globalState),
    local: createLocalState(localState),
  };
}

export function createInvestorListDocument(
  state?: Partial<{
    auth?: Partial<PHAuthState>;
    document?: Partial<PHDocumentState>;
    global?: Partial<InvestorListGlobalState>;
    local?: Partial<InvestorListLocalState>;
  }>,
): InvestorListDocument {
  return InvestorList.utils.createDocument(
    createState(
      createBaseState(state?.auth, { version: 1, ...state?.document }),
      state?.global,
      state?.local,
    ),
  );
}

export const InvestorListController = PHDocumentController.forDocumentModel<
  InvestorListPHState,
  InvestorListAction
>(InvestorList);
