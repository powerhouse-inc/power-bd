/**
 * A copy of a drive, read from and written to the server that keeps it.
 *
 * Power BD keeps this instead of reading the synced copy Connect holds: that
 * copy starts empty on the first visit of a member, and writes made through it
 * leave as batches the server refuses from anyone who is not its admin. Pure:
 * the server is a port, so the rules here are tested without a network.
 */
import type { Action, PHDocument } from "document-model";
import { asNode } from "../drive/server-drive.js";
import type { NodeLike } from "../drive-plan.js";

/** How far a document has come, by scope. */
export type Revisions = Readonly<Record<string, number | undefined>>;

/** What the live copy needs from the server of the drive. */
export interface DriveSource {
  /** The drive document itself. */
  getDrive: () => Promise<PHDocument>;
  /** These records; one the server refuses or no longer has is left out. */
  getMany: (ids: readonly string[]) => Promise<readonly PHDocument[]>;
  /** How far the server has these; one it refuses or no longer has is left out. */
  revisions: (
    ids: readonly string[],
  ) => Promise<ReadonlyMap<string, Revisions>>;
  /** Applies actions to a document; returns it with the operations they appended. */
  execute: (id: string, actions: readonly Action[]) => Promise<PHDocument>;
  /** The record as these actions would leave it; undefined when only the server can say. */
  preview?: (
    document: PHDocument,
    actions: readonly Action[],
  ) => PHDocument | undefined;
}

export interface LiveDriveSnapshot {
  status: "loading" | "ready" | "failed";
  /** Why the last read failed; the data read before it stays. */
  error?: string;
  drive?: PHDocument;
  /** The tree; undefined until first read. */
  nodes?: readonly NodeLike[];
  /** The records, in the order of the tree; undefined until first read. What
   * the person changed shows here before the server has answered. */
  documents?: readonly PHDocument[];
  byId: ReadonlyMap<string, PHDocument>;
  /** The records as the server has them, without changes still on their way. */
  saved: ReadonlyMap<string, PHDocument>;
}

/** A change the server announced: which documents, and how far they are now. */
export interface DriveChange {
  type: string;
  documents: readonly { id: string; revision: Revisions }[];
  parentId?: string | null;
  childId?: string | null;
}

/** An action the document did not apply, as Connect reports one. */
export type Rejected = Error & {
  documentId: string;
  scope: string;
  actionId: string;
  actionType: string;
  index: number;
  kind: "reducer-error" | "denied";
};

/** The actions among `actions` whose operations in `document` carry an error. */
export function rejectedActions(
  document: PHDocument,
  actions: readonly Action[],
): Rejected[] {
  const asked = new Set(actions.map((a) => a.id));
  const out: Rejected[] = [];
  for (const [scope, operations] of Object.entries(document.operations ?? {})) {
    for (const op of operations ?? []) {
      if (!op.error || !asked.has(op.action.id)) continue;
      out.push(
        Object.assign(new Error(op.error), {
          documentId: document.header.id,
          scope,
          actionId: op.action.id,
          actionType: op.action.type,
          index: op.index,
          kind: "reducer-error" as const,
        }),
      );
    }
  }
  return out;
}

/** How far a document has come: the sum of its scopes' revisions. */
function progress(document: PHDocument): number {
  return Object.values(document.header.revision ?? {}).reduce(
    (sum, n) => sum + (n ?? 0),
    0,
  );
}

/** Whether the server has something the held document lacks; one that does not say may. */
function isNewer(there: Revisions, held: PHDocument | undefined): boolean {
  const here: Revisions = held?.header.revision ?? {};
  const scopes = Object.entries(there);
  return (
    scopes.length === 0 ||
    scopes.some(([scope, n]) => (n ?? 0) > (here[scope] ?? 0))
  );
}

function treeOf(drive: PHDocument): NodeLike[] {
  const nodes = (drive.state as { global?: { nodes?: unknown } } | undefined)
    ?.global?.nodes;
  return Array.isArray(nodes)
    ? nodes.map(asNode).filter((n): n is NodeLike => n !== undefined)
    : [];
}

const fileIds = (nodes: readonly NodeLike[]) =>
  nodes.filter((n) => n.kind === "file").map((n) => n.id);
const say = (e: unknown) => (e instanceof Error ? e.message : String(e));

const JUST_NOW_MS = 5_000;
/**
 * What a write says. The second click of a double click says the same as the
 * first, but makes a new id and a new time for it.
 */
function saying(held: PHDocument | undefined, actions: readonly Action[]) {
  const known = JSON.stringify(held?.state ?? null);
  return JSON.stringify(
    actions.map(({ type, scope, input }) => [type, scope, input]),
    (key, value: unknown) => {
      if (typeof value !== "string") return value;
      if (key === "id" && !known.includes(value)) return "a new id";
      const isNow =
        key.endsWith("At") &&
        Math.abs(Date.now() - Date.parse(value)) < JUST_NOW_MS;
      return isNow ? "now" : value;
    },
  );
}

type Written = { document: PHDocument; rejected: Rejected[] };

/** A change made here that the server has not answered yet. */
interface UnderWay {
  id: string;
  actions: readonly Action[];
  says: string;
  answer: Promise<Written>;
  /** The page shows it itself: nothing is previewed. */
  quiet: boolean;

  /** The preview, and the record it was made from. */
  from?: PHDocument;
  shown?: PHDocument;
}

/** How long announced changes are gathered, so a burst of them is one read. */
const GATHER_MS = 250;

export function createLiveDrive(
  driveId: string,
  source: DriveSource,
  gatherMs = GATHER_MS,
) {
  /** What the server gave. */
  let held: Omit<LiveDriveSnapshot, "saved"> = {
    status: "loading",
    byId: new Map(),
  };
  /** The same, with the changes made here that are under way. */
  let snapshot: LiveDriveSnapshot = { ...held, saved: held.byId };
  const underWay = new Set<UnderWay>();
  const leaving = new Set<string>();
  const listeners = new Set<() => void>();
  let reading: Promise<void> | undefined;
  let again = false;
  const ordered = (
    nodes: readonly NodeLike[],
    byId: ReadonlyMap<string, PHDocument>,
  ) =>
    fileIds(nodes).flatMap((id) => {
      const d = byId.get(id);
      return d ? [d] : [];
    });

  /** Shows what is held, with the changes made here on top. */
  const show = () => {
    snapshot = { ...held, saved: held.byId };
    if (held.nodes && underWay.size + leaving.size > 0) {
      const byId = new Map(held.byId);
      for (const write of underWay) {
        const from = byId.get(write.id);
        if (!from || write.quiet) continue;
        if (write.from !== from) {
          write.from = from;
          write.shown = source.preview?.(from, write.actions);
        }
        byId.set(write.id, write.shown ?? from);
      }
      for (const id of leaving) byId.delete(id);
      const nodes = held.nodes.filter((n) => !leaving.has(n.id));
      snapshot = { ...snapshot, nodes, byId, documents: ordered(nodes, byId) };
    }
    for (const listener of listeners) listener();
  };
  const publish = (next: Partial<typeof held>) => {
    held = { ...held, ...next };
    show();
  };
  /** Notes a failed read; what was read before stays. */
  const failed = (e: unknown) =>
    publish({ status: held.nodes ? "ready" : "failed", error: say(e) });
  /** The server answers: a failure noted before is over. */
  const answered = () => {
    if (held.nodes && held.error !== undefined) publish({ error: undefined });
  };

  /** The held drive document, if it has come further than `drive`. */
  const newest = (drive: PHDocument) =>
    held.drive && progress(drive) < progress(held.drive) ? held.drive : drive;

  /**
   * Takes a tree in, and reads the records it lists that are not held. Reading
   * takes a while, so what a write or an event brought in meanwhile is kept
   * where it is newer.
   */
  async function takeTree(read: PHDocument) {
    if (newest(read) !== read) return;
    const wanted = fileIds(treeOf(read)).filter((id) => !held.byId.has(id));
    const fetched = wanted.length > 0 ? await source.getMany(wanted) : [];
    const drive = newest(read);
    // Nothing new: nobody has to draw again.
    const same = held.drive && progress(drive) === progress(held.drive);
    if (same && fetched.length === 0) return;
    const nodes = treeOf(drive);
    const listed = new Set(fileIds(nodes));
    const byId = new Map([...held.byId].filter(([id]) => listed.has(id)));
    for (const d of fetched) {
      const { id } = d.header;
      const before = byId.get(id);
      if (listed.has(id) && (!before || progress(d) >= progress(before)))
        byId.set(id, d);
    }
    publish({
      status: "ready",
      error: undefined,
      drive,
      nodes,
      byId,
      documents: ordered(nodes, byId),
    });
  }

  /** Takes records in, newer than held; ignores documents not in this drive. */
  function takeRecords(documents: readonly PHDocument[]) {
    const nodes = held.nodes;
    if (!nodes) return;
    const listed = new Set(fileIds(nodes));
    let byId: Map<string, PHDocument> | undefined;
    for (const d of documents) {
      const id = d.header.id;
      if (!listed.has(id)) continue;
      const before = held.byId.get(id);
      if (before && progress(d) < progress(before)) continue;
      byId ??= new Map(held.byId);
      byId.set(id, d);
    }
    if (byId) publish({ byId, documents: ordered(nodes, byId) });
  }

  function dropRecords(ids: ReadonlySet<string>) {
    const nodes = held.nodes;
    if (!nodes || ![...ids].some((id) => held.byId.has(id))) return;
    const byId = new Map([...held.byId].filter(([id]) => !ids.has(id)));
    publish({ byId, documents: ordered(nodes, byId) });
  }

  /** Reads everything the first time; later only what is newer on the server. */
  async function read(): Promise<void> {
    const before = [...held.byId.keys()];
    await takeTree(await source.getDrive());
    if (before.length > 0) {
      const there = await source.revisions(before);
      const newer = before.filter((id) => {
        const revisions = there.get(id);
        return revisions && isNewer(revisions, held.byId.get(id));
      });
      if (newer.length > 0) takeRecords(await source.getMany(newer));
    }
    answered();
  }

  /** Brings the copy up to date; one read at a time, a call during one runs after it. */
  function refresh(): Promise<void> {
    if (reading) {
      again = true;
      return reading;
    }
    reading = read()
      .catch(failed)
      .finally(() => {
        reading = undefined;
        if (again) {
          again = false;
          void refresh();
        }
      });
    return reading;
  }

  /** Re-reads the tree only, and the records it lists that are not held yet. */
  async function syncTree(): Promise<void> {
    await takeTree(await source.getDrive());
  }

  const announced = new Set<string>();
  let treeAnnounced = false;
  let gathering: Promise<void> | undefined;

  async function readAnnounced(): Promise<void> {
    while (treeAnnounced || announced.size > 0) {
      await new Promise((done) => setTimeout(done, gatherMs));
      const ids = [...announced];
      const tree = treeAnnounced;
      announced.clear();
      treeAnnounced = false;
      if (tree) await syncTree();
      if (ids.length > 0) takeRecords(await source.getMany(ids));
      answered();
    }
  }

  /** Applies a change the server announced; several close together are read as one. */
  function change(event: DriveChange): Promise<void> {
    const type = event.type.toUpperCase();
    if (type === "DELETED") {
      const gone = new Set(event.documents.map((d) => d.id));
      if (event.childId) gone.add(event.childId);
      for (const id of gone) announced.delete(id);
      dropRecords(gone);
    } else {
      const listed = new Set(fileIds(held.nodes ?? []));
      for (const { id, revision } of event.documents) {
        if (id === driveId) treeAnnounced ||= isNewer(revision, held.drive);
        else if (listed.has(id) && isNewer(revision, held.byId.get(id)))
          announced.add(id);
      }
    }
    const isHeld = type === "CHILD_ADDED" && held.byId.has(event.childId ?? "");
    if (event.parentId === driveId && !isHeld) treeAnnounced = true;
    if (!treeAnnounced && announced.size === 0) return Promise.resolve();
    gathering ??= readAnnounced()
      .catch(failed)
      .finally(() => {
        gathering = undefined;
      });
    return gathering;
  }

  /**
   * Writes to a document on the server. The change shows at once; the answer
   * of the server then takes its place, and a refusal takes it away again.
   * The same change to a record sent twice in one go is one write. When quiet,
   * whoever sends it shows it already, and the page waits for the answer.
   */
  function write(
    id: string,
    actions: readonly Action[],
    quiet = false,
  ): Promise<Written> {
    const says = saying(held.byId.get(id), actions);
    // The drive gets every write: a name changed to X, Y and back to X must end as X.
    if (id !== driveId)
      for (const other of underWay)
        if (other.id === id && other.says === says) return other.answer;
    const send = async (): Promise<Written> => {
      try {
        const document = await source.execute(id, actions);
        underWay.delete(mine);
        // It is written; a record it lists that cannot be read now is read later.
        if (id === driveId) await takeTree(document).catch(failed);
        else takeRecords([document]);
        return { document, rejected: rejectedActions(document, actions) };
      } finally {
        underWay.delete(mine);
        show();
      }
    };
    const mine: UnderWay = {
      id,
      actions,
      says,
      quiet,
      answer: Promise.resolve().then(send),
    };
    underWay.add(mine);
    show();
    return mine.answer;
  }

  /** Takes a record off the lists at once; it comes back when the server refuses. */
  async function remove(id: string, onServer: () => Promise<unknown>) {
    if (leaving.has(id)) return;
    leaving.add(id);
    show();
    try {
      await onServer();
      dropRecords(new Set([id]));
      // It is deleted; a tree that cannot be read now is read later.
      await syncTree().catch(failed);
    } finally {
      leaving.delete(id);
      show();
    }
  }

  return {
    refresh,
    syncTree,
    change,
    write,
    isWriting: (id: string) => [...underWay].some((w) => w.id === id),
    remove,
    getSnapshot: () => snapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export type LiveDrive = ReturnType<typeof createLiveDrive>;
