import {
  deleteNode,
  dispatchActions,
  renameDriveNode,
  useDocumentCache,
  useDocumentSafe,
  useDocuments,
  useDriveById,
  useDriveNodes as useConnectNodes,
  useSelectedDriveId,
  useSwitchboards,
  useUser,
  type DocumentDispatch,
} from "@powerhousedao/reactor-browser";
import type { Action, PHDocument } from "document-model";
import {
  createContext,
  use,
  useCallback,
  useContext,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { VIEW_ONLY } from "../../kit/access/access.js";
import { createLoadableChecks } from "../../kit/drive/loadable.js";
import { keepCurrent } from "../../kit/live-drive/keep-current.js";
import {
  createLiveDrive,
  type LiveDrive,
} from "../../kit/live-drive/live-drive.js";
import { plainError } from "../../kit/live-drive/plain-error.js";
import { plainRefusal } from "../../kit/plain-words/refusal.js";
import { askMayChange } from "../access/accessApi.js";
import { placeDrive, type DriveHome } from "../access/useDriveSwitchboard.js";
import {
  deleteOnServer,
  renameOnServer,
  serverDriveSource,
  startLiveFeed,
} from "../serverWrites.js";

/**
 * Where the open drive's data comes from, for every view and record.
 *
 * A drive kept on a Switchboard is read from and written to that server: the
 * app keeps its own live copy, so a member's first visit sees what the drive
 * holds, and a member's changes are checked against the drive like the
 * owner's. Connect's copy of such a drive can start empty, and changes sent
 * through it leave as batches the server refuses from anyone who is not its
 * admin. A drive kept only in this browser stays on Connect. Connect's shared
 * client and cache are left alone: another package may swap them.
 */
export type DriveBackend =
  | {
      kind: "server";
      base: string;
      driveId: string;
      live: LiveDrive;
      ready: Promise<void>;
    }
  | { kind: "connect"; driveId: string };

const BackendContext = createContext<DriveBackend | undefined>(undefined);
/** Whether the person may change the drive: false for a view-only member; undefined until known. */
const WritableContext = createContext<boolean | undefined>(undefined);

const homes = new WeakMap<object, Map<string, Promise<DriveHome>>>();
const NO_DIRECTORY = {};
/** One lookup per directory and drive, so `use` meets the same promise on every render. */
function homeOf(
  directory: Parameters<typeof placeDrive>[0],
  driveId: string,
): Promise<DriveHome> {
  const key = directory ?? NO_DIRECTORY;
  let byDrive = homes.get(key);
  if (!byDrive)
    homes.set(key, (byDrive = new Map<string, Promise<DriveHome>>()));
  let home = byDrive.get(driveId);
  if (!home) byDrive.set(driveId, (home = placeDrive(directory, driveId)));
  return home;
}

const lives = new Map<string, Extract<DriveBackend, { kind: "server" }>>();
/** One live copy per server and drive for the page, read once when first asked for. */
function serverBackend(base: string, driveId: string) {
  const key = `${base}\n${driveId}`;
  let backend = lives.get(key);
  if (!backend) {
    const live = createLiveDrive(driveId, serverDriveSource(base, driveId));
    backend = { kind: "server", base, driveId, live, ready: live.refresh() };
    lives.set(key, backend);
  }
  return backend;
}

/** The live copies that were on the screen before: they missed what changed while they weren't. */
const opened = new WeakSet<LiveDrive>();

/** Keeps a server drive's live copy current: the change feed while visible, paused when hidden, and a slow safety net. */
function useKeptCurrent(backend: DriveBackend) {
  useEffect(() => {
    if (backend.kind !== "server") return;
    const { base, driveId, live } = backend;
    const left = opened.has(live);
    opened.add(live);
    return keepCurrent({
      left,
      listen: (onUp) => startLiveFeed(base, live, onUp),
      refresh: () => {
        void live.refresh();
      },
      failed: () => live.getSnapshot().error !== undefined,
      visible: () => document.visibilityState === "visible",
      onVisibility: (listener) => {
        document.addEventListener("visibilitychange", listener);
        return () => document.removeEventListener("visibilitychange", listener);
      },
      onOnline: (listener) => {
        window.addEventListener("online", listener);
        return () => window.removeEventListener("online", listener);
      },
    });
  }, [backend]);
}

/** Decides where the drive's data comes from and keeps a server drive's copy current. */
export function DriveDataProvider({
  driveId,
  children,
}: {
  driveId: string;
  children: ReactNode;
}) {
  const directory = useSwitchboards();
  const home = use(homeOf(directory, driveId));
  const backend = useMemo<DriveBackend>(
    () =>
      home.kind === "server"
        ? serverBackend(home.base, driveId)
        : { kind: "connect", driveId },
    [home, driveId],
  );
  useKeptCurrent(backend);
  const writable = useMayChange(backend);
  return (
    <BackendContext value={backend}>
      <WritableContext value={writable}>{children}</WritableContext>
    </BackendContext>
  );
}

/**
 * Whether the person may change a server drive, asked once per person (again
 * when they sign in or out). A drive kept here is always theirs to change.
 */
function useMayChange(backend: DriveBackend): boolean | undefined {
  const me = useUser()?.address;
  const [answer, setAnswer] = useState<{
    key: string;
    may: boolean | undefined;
  }>();
  const key =
    backend.kind === "server"
      ? `${backend.base}\n${backend.driveId}\n${me ?? ""}`
      : "";
  useEffect(() => {
    if (backend.kind !== "server") return;
    let live = true;
    void askMayChange(backend.base, backend.driveId).then((may) => {
      if (live) setAnswer({ key, may });
    });
    return () => {
      live = false;
    };
  }, [backend, key]);
  if (backend.kind !== "server") return true;
  return answer?.key === key ? answer.may : undefined;
}

/** Whether the person may change the open drive; true until the server says otherwise. */
export function useDriveWritable(): boolean {
  return useContext(WritableContext) !== false;
}

/** The open drive's backend; undefined outside the app (a record opened on its own). */
export function useDriveBackend(): DriveBackend | undefined {
  return useContext(BackendContext);
}

const noSubscribe = () => () => undefined;
const nothing = () => undefined;
function useLiveSnapshot(backend: DriveBackend | undefined) {
  const live = backend?.kind === "server" ? backend.live : undefined;
  return useSyncExternalStore(
    live ? live.subscribe : noSubscribe,
    live ? live.getSnapshot : nothing,
    live ? live.getSnapshot : nothing,
  );
}

/** The tree as Connect has it; for a server drive nothing is asked, the live copy has it. */
function useNodesFromConnect() {
  const isServer = useDriveBackend()?.kind === "server";
  const selected = useSelectedDriveId();
  return useConnectNodes(isServer ? undefined : selected);
}

/** The tree of the drive, or undefined until known. */
export function useDriveNodes() {
  const backend = useDriveBackend();
  const connect = useNodesFromConnect();
  const snapshot = useLiveSnapshot(backend);
  return backend?.kind === "server" ? snapshot?.nodes : connect;
}

// Each record left out is named once per session, however many views ask.
const named = new Set<string>();
const check = createLoadableChecks({
  onRefused: (ids) => {
    const fresh = ids.filter((id) => !named.has(id));
    if (fresh.length === 0) return;
    fresh.forEach((id) => named.add(id));
    console.warn(
      `Power BD: left out ${fresh.length} record(s) this server refuses or no longer has: ${fresh.join(", ")}. A stale copy of the drive in this browser is the usual cause.`,
    );
  },
});

/**
 * Connect's records of the open drive, as the stack's `useDocumentsInSelectedDrive`
 * returns them, except that a record the server refuses is left out instead of
 * failing every view. It suspends while they first load; later changes keep the
 * views on what they show until the new set has loaded.
 */
function useConnectDocuments(enabled: boolean) {
  const nodes = useNodesFromConnect();
  const cache = useDocumentCache();
  const listed = useMemo(
    () =>
      enabled
        ? nodes?.filter((node) => node.kind === "file").map((node) => node.id)
        : undefined,
    [nodes, enabled],
  );
  const ids = useDeferredValue(listed);
  const loadable = ids?.length && cache ? use(check(cache, ids)) : undefined;
  const documents = useDocuments(loadable?.ok as string[] | undefined);
  return ids === undefined ? undefined : documents;
}

/**
 * The open drive's records. It suspends while they first load and stays live;
 * a record the server refuses or no longer has is left out.
 */
export function useDriveDocuments(): readonly PHDocument[] | undefined {
  const backend = useDriveBackend();
  const server = backend?.kind === "server" ? backend : undefined;
  const snapshot = useLiveSnapshot(backend);
  const connect = useConnectDocuments(!server);
  if (!server) return connect;
  // Each time, not only while it loads: when the records came between React's
  // two tries, the second one did without it, and React threw (error 520).
  use(server.ready);
  return snapshot?.documents;
}

/**
 * The open drive's records, read when asked rather than while rendering: for
 * the chat's agent, which checks a delete against them and must not hold the
 * conversation up while they load. Undefined when they can't be read.
 */
export function useDriveRecordsReader(): () => Promise<
  readonly PHDocument[] | undefined
> {
  const backend = useDriveBackend();
  const nodes = useNodesFromConnect();
  const cache = useDocumentCache();
  return useCallback(async () => {
    if (backend?.kind === "server") {
      await backend.ready;
      return backend.live.getSnapshot().documents;
    }
    const ids = nodes
      ?.filter((node) => node.kind === "file")
      .map((node) => node.id);
    if (!ids || !cache) return undefined;
    const { ok } = await check(cache, ids);
    return ok.length > 0 ? await cache.getBatch([...ok]) : [];
  }, [backend, nodes, cache]);
}

/** Whether the server drive's last read failed, and why; nothing for a drive kept here. */
export function useDriveProblem(): string | undefined {
  const snapshot = useLiveSnapshot(useDriveBackend());
  return snapshot?.error;
}

/** One record, without waiting: undefined until it is held. */
export function useRecordSafe(id: string | undefined): PHDocument | undefined {
  const backend = useDriveBackend();
  const snapshot = useLiveSnapshot(backend);
  const connect = useDocumentSafe(
    backend?.kind === "server" ? undefined : id,
  ).data;
  return backend?.kind === "server"
    ? id
      ? snapshot?.byId.get(id)
      : undefined
    : connect;
}

/**
 * A record without the changes that are still on their way to its server: what
 * a field with typed text starts from, so a refusal leaves that text alone.
 */
export function useSaved<D extends PHDocument>(document: D): D {
  const snapshot = useLiveSnapshot(useDriveBackend());
  return (snapshot?.saved.get(document.header.id) as D | undefined) ?? document;
}

/** The drive's icon as kept. */
export function useDriveIcon(driveId: string): string | null | undefined {
  const backend = useDriveBackend();
  const snapshot = useLiveSnapshot(backend);
  // Connect always holds the open drive; the live copy's version is fresher for a shared one.
  const [drive] = useDriveById(driveId);
  const kept =
    backend?.kind === "server" && snapshot?.drive
      ? snapshot.drive.state
      : drive.state;
  return (kept as { global?: { icon?: string | null } } | undefined)?.global
    ?.icon;
}

type OnErrors = (errors: Error[]) => void;
type OnSuccess = Parameters<DocumentDispatch>[2];

export interface DriveWrite {
  /** Sends actions to a document, as Connect's `dispatchActions`. */
  dispatchTo: (
    actions: Action | Action[],
    documentId: string,
    onErrors?: OnErrors,
    onSuccess?: OnSuccess,
  ) => Promise<void>;
  /** A document's dispatch, as Connect hands one to an editor; the same function each time. */
  dispatcher: <A extends Action>(documentId: string) => DocumentDispatch<A>;
  /** Renames a record and its entry in the drive. */
  rename: (documentId: string, name: string) => Promise<void>;
  /** Deletes a record for everyone in the space; throws with the reason when it is refused. */
  remove: (documentId: string) => Promise<void>;
}

/**
 * What the person did that sends a write, as the browser names it while its
 * handler runs. Leaving a text field: the field shows what was typed, and
 * drawing it anew before the server has answered would lose that text when it
 * refuses. The second click of a double click: the first one has changed what
 * the button does, so it would take back what the first one did.
 */
function sentBy(): { leavingField: boolean; secondClick: boolean } {
  const event = typeof window === "undefined" ? undefined : window.event;
  return {
    leavingField: event?.type === "focusout",
    secondClick: event?.type === "click" && (event as MouseEvent).detail > 1,
  };
}

/** Why a record refused a change, for the person who made it. */
const inWords = (errors: Error[]) =>
  errors.map(
    (error) => new Error(plainRefusal(error.message), { cause: error }),
  );

function writesFor(
  backend: DriveBackend | undefined,
  selectedDriveId: string | undefined,
  writable: boolean,
): DriveWrite {
  const dispatchTo: DriveWrite["dispatchTo"] = !writable
    ? async (_actions, _documentId, onErrors) => {
        // A view-only member is told why at once; nothing is sent to be refused.
        await Promise.resolve();
        onErrors?.([new Error(VIEW_ONLY)]);
      }
    : backend?.kind === "server"
      ? async (actions, documentId, onErrors, onSuccess) => {
          const { leavingField, secondClick } = sentBy();
          if (secondClick && backend.live.isWriting(documentId)) return;
          try {
            const { document, rejected } = await backend.live.write(
              documentId,
              Array.isArray(actions) ? actions : [actions],
              leavingField,
            );
            if (rejected.length > 0) onErrors?.(inWords(rejected));
            onSuccess?.(document, { rejected });
          } catch (e) {
            onErrors?.([plainError(e)]);
          }
        }
      : async (actions, documentId, onErrors, onSuccess) => {
          await dispatchActions(
            actions,
            documentId,
            (errors) => onErrors?.(inWords(errors)),
            onSuccess,
          );
        };
  const dispatchers = new Map<string, DocumentDispatch<Action>>();
  return {
    dispatchTo,
    dispatcher: <A extends Action>(documentId: string) => {
      let d = dispatchers.get(documentId);
      if (!d) {
        d = (actions, onErrors, onSuccess) => {
          if (actions !== undefined)
            void dispatchTo(actions, documentId, onErrors, onSuccess);
        };
        dispatchers.set(documentId, d);
      }
      return d;
    },
    rename: async (documentId, name) => {
      if (!writable) return;
      if (backend?.kind === "server") {
        const { base, live, driveId } = backend;
        await renameOnServer(base, live, driveId, documentId, name);
        return;
      }
      const driveId = backend?.driveId ?? selectedDriveId;
      if (driveId) await renameDriveNode(driveId, documentId, name);
    },
    remove: async (documentId) => {
      if (!writable) throw new Error(VIEW_ONLY);
      if (backend?.kind === "server") {
        const { base, live } = backend;
        try {
          await live.remove(documentId, () => deleteOnServer(base, documentId));
        } catch (e) {
          throw plainError(e, "delete this record");
        }
        return;
      }
      const driveId = backend?.driveId ?? selectedDriveId;
      if (!driveId) throw new Error("This space has not loaded yet.");
      await deleteNode(driveId, documentId);
    },
  };
}

/** How the open drive is written to: its server for a shared drive, Connect otherwise. */
export function useDriveWrite(): DriveWrite {
  const backend = useDriveBackend();
  const selected = useSelectedDriveId();
  const writable = useDriveWritable();
  return useMemo(
    () => writesFor(backend, selected ?? undefined, writable),
    [backend, selected, writable],
  );
}

/** The dispatch of a record not known yet: it says so instead of sending anything. */
const notLoaded: DocumentDispatch = (_actions, onErrors) =>
  onErrors?.([new Error("This record has not loaded yet.")]);

/** A record and its dispatch, as the generated `use…DocumentById` hooks give them; suspends while records first load. */
export function useRecordById<D extends PHDocument, A extends Action>(
  id: string | null | undefined,
  is: (document: PHDocument) => document is D,
): [D | undefined, DocumentDispatch<A>] {
  const documents = useDriveDocuments();
  const write = useDriveWrite();
  const found = id ? documents?.find((d) => d.header.id === id) : undefined;
  const dispatch = useMemo(
    () => (id ? write.dispatcher<A>(id) : (notLoaded as DocumentDispatch<A>)),
    [write, id],
  );
  return [found && is(found) ? found : undefined, dispatch];
}

/**
 * A record editor's document and dispatch. Inside the app, for a shared drive,
 * the live copy's document (fresher than Connect's) and a dispatch that writes
 * to the drive's server; anywhere else, what Connect handed the editor.
 */
export function useEditorRecord<D extends PHDocument, A extends Action>(
  document: D,
  dispatch: DocumentDispatch<A>,
): [D, DocumentDispatch<A>] {
  const backend = useDriveBackend();
  const server = backend?.kind === "server";
  const live = useRecordSafe(server ? document.header.id : undefined);
  const write = useDriveWrite();
  if (!server) return [document, dispatch];
  return [
    (live as D | undefined) ?? document,
    write.dispatcher<A>(document.header.id),
  ];
}
