import { addDocument } from "@powerhousedao/reactor-browser";
import { moveNode } from "@powerhousedao/shared/document-drive";
import { useState } from "react";
import { topFolderId, type FolderName } from "../../kit/drive-plan.js";
import { VIEW_ONLY } from "../../kit/access/access.js";
import { plainError } from "../../kit/live-drive/plain-error.js";
import { useDriveBackend, useDriveNodes, useDriveWritable } from "../data/driveData.js";
import { createOnServer } from "../serverWrites.js";
import { useSetSelectedNode } from "./useOpenRecord.js";


/**
 * Creates a record in its top-level folder of the drive. `create` resolves to
 * the new record's id (undefined when it failed, with `error` set) and opens
 * the record unless `open: false`.
 *
 * A shared drive's record is created on its server, so a member's record is
 * accepted like the owner's, and is in the app's live copy as soon as `create`
 * resolves: the caller can fill it in, and it opens, at once. A drive kept
 * only in this browser is written through Connect.
 */
export function useCreateRecord(
  driveId: string,
  folder: FolderName,
  documentType: string,
  failure: string,
) {
  const nodes = useDriveNodes() ?? [];
  const select = useSetSelectedNode();
  const backend = useDriveBackend();
  const writable = useDriveWritable();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const create = async (
    name: string,
    options: { open?: boolean } = {},
  ): Promise<string | undefined> => {
    if (!writable) {
      setError(VIEW_ONLY);
      return undefined;
    }
    setError(null);
    setBusy(true);
    try {
      const parent = topFolderId(nodes, folder);
      let id: string;
      if (backend?.kind === "server") {
        const { base, live } = backend;
        id = await createOnServer(base, driveId, name, documentType);
        if (parent)
          await live.write(driveId, [moveNode({ srcFolder: id, targetParentFolder: parent })]);
        // The record exists now: a list that cannot be read is no reason to make it twice.
        if (!live.getSnapshot().byId.has(id)) await live.syncTree().catch(() => live.refresh());
      } else {
        id = (await addDocument(driveId, name, documentType, parent)).id;
      }
      if (options.open ?? true) select(id);
      return id;
    } catch (e) {
      setError(e instanceof Error ? plainError(e, "create this record").message : failure);
      return undefined;
    } finally {
      setBusy(false);
    }
  };
  return { create, busy, error, setError };
}
