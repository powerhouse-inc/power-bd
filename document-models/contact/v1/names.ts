/**
 * Version 1 of the Contact document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The model and what reads it, from ../family.ts.
 * Written by ph migrate. New code can use ContactV1 and
 * DocumentOf<typeof ContactV1> from the model instead.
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
import { ContactV1, contactUpgradeManifest } from "../family.js";
import * as customUtils from "./utils.js";

export const Contact = ContactV1;

export const reducer = Contact.reducer;

export const actions = Contact.actions;

export const utils = { ...Contact.utils, ...customUtils };

/**
 * The stored specification, as the generated code exported it: the model's
 * documentModel.global without the base state that object also carries.
 */
const { id, name, author, extension, description, specifications } =
  Contact.documentModel.global;
export const documentModel = {
  id,
  name,
  author,
  extension,
  description,
  specifications,
};

export const { supportedVersions, latestVersion } = contactUpgradeManifest;

export type ContactGlobalState = GlobalStateOf<typeof Contact>;

export type ContactLocalState = LocalStateOf<typeof Contact>;

export type ContactPHState = PHBaseState & {
  global: ContactGlobalState;
  local: ContactLocalState;
};

export type ContactDocument = PHDocument<ContactPHState>;

export const {
  setProfile,
  setAddress,
  addTag,
  removeTag,
  addPerson,
  updatePerson,
  removePerson,
  archiveContact,
} = Contact.actions;

export type SetProfileAction = ReturnType<typeof setProfile>;

export type SetAddressAction = ReturnType<typeof setAddress>;

export type AddTagAction = ReturnType<typeof addTag>;

export type RemoveTagAction = ReturnType<typeof removeTag>;

export type AddPersonAction = ReturnType<typeof addPerson>;

export type UpdatePersonAction = ReturnType<typeof updatePerson>;

export type RemovePersonAction = ReturnType<typeof removePerson>;

export type ArchiveContactAction = ReturnType<typeof archiveContact>;

export type ContactProfileAction =
  | SetProfileAction
  | SetAddressAction
  | AddTagAction
  | RemoveTagAction;

export interface ContactProfileOperations {
  setProfileOperation: (
    state: ContactGlobalState,
    action: SetProfileAction,
    dispatch?: SignalDispatch,
  ) => void;
  setAddressOperation: (
    state: ContactGlobalState,
    action: SetAddressAction,
    dispatch?: SignalDispatch,
  ) => void;
  addTagOperation: (
    state: ContactGlobalState,
    action: AddTagAction,
    dispatch?: SignalDispatch,
  ) => void;
  removeTagOperation: (
    state: ContactGlobalState,
    action: RemoveTagAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const contactProfileActions = {
  setProfile,
  setAddress,
  addTag,
  removeTag,
};

export type ContactPeopleAction =
  | AddPersonAction
  | UpdatePersonAction
  | RemovePersonAction;

export interface ContactPeopleOperations {
  addPersonOperation: (
    state: ContactGlobalState,
    action: AddPersonAction,
    dispatch?: SignalDispatch,
  ) => void;
  updatePersonOperation: (
    state: ContactGlobalState,
    action: UpdatePersonAction,
    dispatch?: SignalDispatch,
  ) => void;
  removePersonOperation: (
    state: ContactGlobalState,
    action: RemovePersonAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const contactPeopleActions = { addPerson, updatePerson, removePerson };

export type ContactLifecycleAction = ArchiveContactAction;

export interface ContactLifecycleOperations {
  archiveContactOperation: (
    state: ContactGlobalState,
    action: ArchiveContactAction,
    dispatch?: SignalDispatch,
  ) => void;
}

export const contactLifecycleActions = { archiveContact };

export type ContactAction =
  | ContactProfileAction
  | ContactPeopleAction
  | ContactLifecycleAction;

// Assertion functions need an explicitly typed receiver.
const modelUtils: DocumentModelUtils<ContactPHState> = Contact.utils;

export function isContactDocument(
  document: unknown,
): document is ContactDocument {
  return modelUtils.isDocumentOfType(document);
}

export function assertIsContactDocument(
  document: unknown,
): asserts document is ContactDocument {
  modelUtils.assertIsDocumentOfType(document);
}

export function isContactState(state: unknown): state is ContactPHState {
  return modelUtils.isStateOfType(state);
}

export function assertIsContactState(
  state: unknown,
): asserts state is ContactPHState {
  modelUtils.assertIsStateOfType(state);
}

export const initialGlobalState: ContactGlobalState =
  Contact.utils.createState().global;

export const initialLocalState: ContactLocalState =
  Contact.utils.createState().local;

export function defaultGlobalState(): ContactGlobalState {
  return Contact.utils.createState().global;
}

export function defaultLocalState(): ContactLocalState {
  return Contact.utils.createState().local;
}

export function defaultPHState(): ContactPHState {
  return {
    ...defaultBaseState(),
    global: defaultGlobalState(),
    local: defaultLocalState(),
  };
}

export function createGlobalState(
  state?: Partial<ContactGlobalState>,
): ContactGlobalState {
  return { ...defaultGlobalState(), ...(state || {}) };
}

export function createLocalState(
  state?: Partial<ContactLocalState>,
): ContactLocalState {
  return { ...defaultLocalState(), ...(state || {}) } as ContactLocalState;
}

export function createState(
  baseState?: Partial<PHBaseState>,
  globalState?: Partial<ContactGlobalState>,
  localState?: Partial<ContactLocalState>,
): ContactPHState {
  return {
    ...createBaseState(baseState?.auth, baseState?.document),
    global: createGlobalState(globalState),
    local: createLocalState(localState),
  };
}

export function createContactDocument(
  state?: Partial<{
    auth?: Partial<PHAuthState>;
    document?: Partial<PHDocumentState>;
    global?: Partial<ContactGlobalState>;
    local?: Partial<ContactLocalState>;
  }>,
): ContactDocument {
  return Contact.utils.createDocument(
    createState(
      createBaseState(state?.auth, { version: 1, ...state?.document }),
      state?.global,
      state?.local,
    ),
  );
}

export const ContactController = PHDocumentController.forDocumentModel<
  ContactPHState,
  ContactAction
>(Contact);
