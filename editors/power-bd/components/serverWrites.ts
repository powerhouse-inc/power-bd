import {
  GET_MANY_CHUNK_SIZE,
  GraphQLReactorClient,
  ambientRenownSigner,
  ambientRenownTokenProvider,
  baseDocumentModels,
} from "@powerhousedao/reactor-browser";
import { addFolder, moveNode, setDriveIcon, updateNode } from "@powerhousedao/shared/document-drive";
import { generateId, setName, type Action, type PHDocument } from "document-model";
import type { DriveSource, LiveDrive } from "../kit/live-drive/live-drive.js";
import { isNoAnswer } from "../kit/live-drive/plain-error.js";
import { documentModels } from "../../../document-models/document-models.js";
import { hear } from "../from-server.js";
import { readRevisions } from "./access/accessApi.js";

/**
 * Writes that go straight to a shared drive's server instead of through
 * Connect's copy of it.
 *
 * A Connect that keeps a copy sends new documents to the server later, as a
 * batch the server checks before the document's link to its drive exists:
 * it counts the document as protected with no grants and refuses the whole
 * batch from anyone who is not an admin of the server, and every change
 * behind it waits forever. Created here, a document is checked against the
 * drive it goes into, which every member who may write the drive passes.
 */
const clients = new Map<string, GraphQLReactorClient>();

/** The server's client, signed with the person's Renown identity; the agent's tools use it too. */
export function serverClient(base: string): GraphQLReactorClient {
  let client = clients.get(base);
  if (!client) {
    client = new GraphQLReactorClient({
      url: `${base}/graphql`,
      tokenProvider: ambientRenownTokenProvider,
      signer: ambientRenownSigner,
      documentModels: [...baseDocumentModels, ...documentModels],
      realtime: false,
    });
    clients.set(base, client);
  }
  return client;
}

/**
 * Deletes a record on its drive's server, which takes it out of the drive and
 * deletes it. A member who may write the drive may delete its records.
 */
export async function deleteOnServer(base: string, documentId: string): Promise<void> {
  await serverClient(base).deleteDocument(documentId);
}

/** Creates a document in the drive on its server, in `folderId` (top level when absent); returns its id. */
export async function createOnServer(
  base: string,
  driveId: string,
  name: string,
  documentType: string,
  folderId?: string,
): Promise<string> {
  const client = serverClient(base);
  const document = await client.newDocument(documentType, { parentIdentifier: driveId });
  document.header.name = name;
  const created = await client.create(document, driveId);
  const id = created.header.id;
  if (folderId)
    await client.execute(driveId, "main", [moveNode({ srcFolder: id, targetParentFolder: folderId })]);
  return id;
}

/** Adds folders at the drive's top level on its server, in one change. */
export async function addFoldersOnServer(
  base: string,
  driveId: string,
  names: readonly string[],
): Promise<void> {
  await serverClient(base).execute(
    driveId,
    "main",
    names.map((name) => addFolder({ id: generateId(), name, parentFolder: null })),
  );
}

/** Sets the drive's icon on its server. */
export async function setIconOnServer(base: string, driveId: string, icon: string): Promise<void> {
  await serverClient(base).execute(driveId, "main", [setDriveIcon({ icon })]);
}

/**
 * The record as these actions would leave it, worked out with its own model;
 * undefined when the model would refuse one or only the server can say.
 */
export function preview(document: PHDocument, actions: readonly Action[]): PHDocument | undefined {
  const model = documentModels.find(
    (m) => m.documentModel.global.id === document.header.documentType,
  );
  if (!model) return undefined;
  try {
    let next = document;
    for (const action of actions) {
      next = model.reducer(next as never, action as never) as PHDocument;
      const last = next.operations[action.scope]?.at(-1);
      if (last?.error) return undefined;
    }
    return next;
  } catch {
    return undefined;
  }
}

/** The server of the drive as the live copy reads and writes it. */
export function serverDriveSource(base: string, driveId: string): DriveSource {
  const client = serverClient(base);
  const one = (id: string) => client.get<PHDocument>(id);
  /** One refused or missing record fails a batch: ask which can be read, and read those. */
  const readable = async (chunk: readonly string[]) => {
    try {
      const there = await readRevisions(base, chunk);
      const ids = chunk.filter((id) => there.has(id));
      if (ids.length === 0) return [];
      if (ids.length < chunk.length) return await client.getMany<PHDocument>(ids);
    } catch (e) {
      if (isNoAnswer(e)) throw e;
    }
    const settled = await Promise.allSettled(chunk.map(one));
    return settled.flatMap((s) => (s.status === "fulfilled" ? [s.value] : []));
  };
  return {
    getDrive: () => one(driveId),
    getMany: async (ids) => {
      const out: PHDocument[] = [];
      for (let i = 0; i < ids.length; i += GET_MANY_CHUNK_SIZE) {
        const chunk = ids.slice(i, i + GET_MANY_CHUNK_SIZE);
        try {
          out.push(...(await client.getMany<PHDocument>([...chunk])));
        } catch (e) {
          // A lost connection is no refusal: nothing may look empty for it.
          if (isNoAnswer(e)) throw e;
          out.push(...(await readable(chunk)));
        }
      }
      return out;
    },
    revisions: (ids) => readRevisions(base, ids),
    execute: (id, actions) => client.execute<PHDocument>(id, "main", [...actions]),
    preview,
  };
}

/** Renames a record and its entry in the drive, on the server, as Connect's `renameDriveNode` does. */
export async function renameOnServer(base: string, driveId: string, id: string, name: string): Promise<void> {
  const client = serverClient(base);
  await client.execute(id, "main", [setName({ name })]);
  await client.execute(driveId, "main", [updateNode({ id, name })]);
}

/**
 * Listens to what changes on the server and tells the live copy, which picks
 * what belongs to its drive. The feed names the changed documents without
 * sending them, and reconnects for as long as it takes; `onUp` hears each
 * time it is connected.
 */
export function startLiveFeed(base: string, live: LiveDrive, onUp: () => void): () => void {
  return hear(
    `${base}/graphql`,
    ({ type, documents, context }) =>
      void live.change({
        type,
        documents: documents.map(({ header }) => ({
          id: header.id,
          revision: header.revision ?? {},
        })),
        parentId: context?.parentId,
        childId: context?.childId,
      }),
    onUp,
  );
}
