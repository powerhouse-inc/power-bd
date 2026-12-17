/**
 * Version 1 of the Market document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The model and what reads it, from ../family.ts.
 * Written by ph migrate. New code can use MarketV1 and
 * DocumentOf<typeof MarketV1> from the model instead.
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
import { MarketV1, marketUpgradeManifest } from "../family.js";
import * as customUtils from "./utils.js";

export const Market = MarketV1;

export const reducer = Market.reducer;

export const actions = Market.actions;

export const utils = { ...Market.utils, ...customUtils };

/**
 * The stored specification, as the generated code exported it: the model's
 * documentModel.global without the base state that object also carries.
 */
const { id, name, author, extension, description, specifications } =
  Market.documentModel.global;
export const documentModel = {
  id,
  name,
  author,
  extension,
  description,
  specifications,
};

export const { supportedVersions, latestVersion } = marketUpgradeManifest;

export type MarketGlobalState = GlobalStateOf<typeof Market>;

export type MarketLocalState = LocalStateOf<typeof Market>;

export type MarketPHState = PHBaseState & {
  global: MarketGlobalState;
  local: MarketLocalState;
};

export type MarketDocument = PHDocument<MarketPHState>;

export const {
  setMarketDetails,
  addSegment,
  updateSegment,
  setSegmentSource,
  linkSegmentOrganisation,
  unlinkSegmentOrganisation,
  removeSegment,
  addPublishedFigure,
  removePublishedFigure,
  setAxes,
  placePlayer,
  movePlayer,
  setPlayerNote,
  linkPlayerEvidence,
  unlinkPlayerEvidence,
  removePlayer,
  setOurPosition,
  approveSize,
  reopenSize,
} = Market.actions;

export type SetMarketDetailsAction = ReturnType<typeof setMarketDetails>;

export type AddSegmentAction = ReturnType<typeof addSegment>;

export type UpdateSegmentAction = ReturnType<typeof updateSegment>;

export type SetSegmentSourceAction = ReturnType<typeof setSegmentSource>;

export type LinkSegmentOrganisationAction = ReturnType<
  typeof linkSegmentOrganisation
>;

export type UnlinkSegmentOrganisationAction = ReturnType<
  typeof unlinkSegmentOrganisation
>;

export type RemoveSegmentAction = ReturnType<typeof removeSegment>;

export type AddPublishedFigureAction = ReturnType<typeof addPublishedFigure>;

export type RemovePublishedFigureAction = ReturnType<
  typeof removePublishedFigure
>;

export type SetAxesAction = ReturnType<typeof setAxes>;

export type PlacePlayerAction = ReturnType<typeof placePlayer>;

export type MovePlayerAction = ReturnType<typeof movePlayer>;

export type SetPlayerNoteAction = ReturnType<typeof setPlayerNote>;

export type LinkPlayerEvidenceAction = ReturnType<typeof linkPlayerEvidence>;

export type UnlinkPlayerEvidenceAction = ReturnType<
  typeof unlinkPlayerEvidence
>;

export type RemovePlayerAction = ReturnType<typeof removePlayer>;

export type SetOurPositionAction = ReturnType<typeof setOurPosition>;

export type ApproveSizeAction = ReturnType<typeof approveSize>;

export type ReopenSizeAction = ReturnType<typeof reopenSize>;

export type MarketDetailsAction = SetMarketDetailsAction;

export interface MarketDetailsOperations {
  setMarketDetailsOperation: (
    state: MarketGlobalState,
    action: SetMarketDetailsAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const marketDetailsActions = { setMarketDetails };

export type MarketSegmentsAction =
  | AddSegmentAction
  | UpdateSegmentAction
  | SetSegmentSourceAction
  | LinkSegmentOrganisationAction
  | UnlinkSegmentOrganisationAction
  | RemoveSegmentAction;

export interface MarketSegmentsOperations {
  addSegmentOperation: (
    state: MarketGlobalState,
    action: AddSegmentAction,
    dispatch?: SignalDispatch,
  ) => void;
  updateSegmentOperation: (
    state: MarketGlobalState,
    action: UpdateSegmentAction,
    dispatch?: SignalDispatch,
  ) => void;
  setSegmentSourceOperation: (
    state: MarketGlobalState,
    action: SetSegmentSourceAction,
    dispatch?: SignalDispatch,
  ) => void;
  linkSegmentOrganisationOperation: (
    state: MarketGlobalState,
    action: LinkSegmentOrganisationAction,
    dispatch?: SignalDispatch,
  ) => void;
  unlinkSegmentOrganisationOperation: (
    state: MarketGlobalState,
    action: UnlinkSegmentOrganisationAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeSegmentOperation: (
    state: MarketGlobalState,
    action: RemoveSegmentAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const marketSegmentsActions = {
  addSegment,
  updateSegment,
  setSegmentSource,
  linkSegmentOrganisation,
  unlinkSegmentOrganisation,
  removeSegment,
};

export type MarketFiguresAction =
  | AddPublishedFigureAction
  | RemovePublishedFigureAction;

export interface MarketFiguresOperations {
  addPublishedFigureOperation: (
    state: MarketGlobalState,
    action: AddPublishedFigureAction,
    dispatch?: SignalDispatch,
  ) => void;
  removePublishedFigureOperation: (
    state: MarketGlobalState,
    action: RemovePublishedFigureAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const marketFiguresActions = {
  addPublishedFigure,
  removePublishedFigure,
};

export type MarketMapAction =
  | SetAxesAction
  | PlacePlayerAction
  | MovePlayerAction
  | SetPlayerNoteAction
  | LinkPlayerEvidenceAction
  | UnlinkPlayerEvidenceAction
  | RemovePlayerAction
  | SetOurPositionAction;

export interface MarketMapOperations {
  setAxesOperation: (
    state: MarketGlobalState,
    action: SetAxesAction,
    dispatch?: SignalDispatch,
  ) => void;
  placePlayerOperation: (
    state: MarketGlobalState,
    action: PlacePlayerAction,
    dispatch?: SignalDispatch,
  ) => void;
  movePlayerOperation: (
    state: MarketGlobalState,
    action: MovePlayerAction,
    dispatch?: SignalDispatch,
  ) => void;
  setPlayerNoteOperation: (
    state: MarketGlobalState,
    action: SetPlayerNoteAction,
    dispatch?: SignalDispatch,
  ) => void;
  linkPlayerEvidenceOperation: (
    state: MarketGlobalState,
    action: LinkPlayerEvidenceAction,
    dispatch?: SignalDispatch,
  ) => void;
  unlinkPlayerEvidenceOperation: (
    state: MarketGlobalState,
    action: UnlinkPlayerEvidenceAction,
    dispatch?: SignalDispatch,
  ) => void;
  removePlayerOperation: (
    state: MarketGlobalState,
    action: RemovePlayerAction,
    dispatch?: SignalDispatch,
  ) => void;
  setOurPositionOperation: (
    state: MarketGlobalState,
    action: SetOurPositionAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const marketMapActions = {
  setAxes,
  placePlayer,
  movePlayer,
  setPlayerNote,
  linkPlayerEvidence,
  unlinkPlayerEvidence,
  removePlayer,
  setOurPosition,
};

export type MarketApprovalAction = ApproveSizeAction | ReopenSizeAction;

export interface MarketApprovalOperations {
  approveSizeOperation: (
    state: MarketGlobalState,
    action: ApproveSizeAction,
    dispatch?: SignalDispatch,
  ) => void;
  reopenSizeOperation: (
    state: MarketGlobalState,
    action: ReopenSizeAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const marketApprovalActions = { approveSize, reopenSize };

export type MarketAction =
  | MarketDetailsAction
  | MarketSegmentsAction
  | MarketFiguresAction
  | MarketMapAction
  | MarketApprovalAction;

// Assertion functions need an explicitly typed receiver.
const modelUtils: DocumentModelUtils<MarketPHState> = Market.utils;

export function isMarketDocument(
  document: unknown,
): document is MarketDocument {
  return modelUtils.isDocumentOfType(document);
}

export function assertIsMarketDocument(
  document: unknown,
): asserts document is MarketDocument {
  modelUtils.assertIsDocumentOfType(document);
}

export function isMarketState(state: unknown): state is MarketPHState {
  return modelUtils.isStateOfType(state);
}

export function assertIsMarketState(
  state: unknown,
): asserts state is MarketPHState {
  modelUtils.assertIsStateOfType(state);
}

export const initialGlobalState: MarketGlobalState =
  Market.utils.createState().global;

export const initialLocalState: MarketLocalState =
  Market.utils.createState().local;

export function defaultGlobalState(): MarketGlobalState {
  return Market.utils.createState().global;
}

export function defaultLocalState(): MarketLocalState {
  return Market.utils.createState().local;
}

export function defaultPHState(): MarketPHState {
  return {
    ...defaultBaseState(),
    global: defaultGlobalState(),
    local: defaultLocalState(),
  };
}

export function createGlobalState(
  state?: Partial<MarketGlobalState>,
): MarketGlobalState {
  return { ...defaultGlobalState(), ...(state || {}) };
}

export function createLocalState(
  state?: Partial<MarketLocalState>,
): MarketLocalState {
  return { ...defaultLocalState(), ...(state || {}) } as MarketLocalState;
}

export function createState(
  baseState?: Partial<PHBaseState>,
  globalState?: Partial<MarketGlobalState>,
  localState?: Partial<MarketLocalState>,
): MarketPHState {
  return {
    ...createBaseState(baseState?.auth, baseState?.document),
    global: createGlobalState(globalState),
    local: createLocalState(localState),
  };
}

export function createMarketDocument(
  state?: Partial<{
    auth?: Partial<PHAuthState>;
    document?: Partial<PHDocumentState>;
    global?: Partial<MarketGlobalState>;
    local?: Partial<MarketLocalState>;
  }>,
): MarketDocument {
  return Market.utils.createDocument(
    createState(
      createBaseState(state?.auth, { version: 1, ...state?.document }),
      state?.global,
      state?.local,
    ),
  );
}

export const MarketController = PHDocumentController.forDocumentModel<
  MarketPHState,
  MarketAction
>(Market);
