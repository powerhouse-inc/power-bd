import type { BdSettingsState } from "document-models/bd-settings";
import { renderGonePage, renderSharedPage } from "./page.js";
import { findShare, fingerprint, isShareable, sharesOf } from "./share.js";
import { neededRecords, sharedRecord, type Peer } from "./snapshot.js";

/** A document as the server hands it over. */
export type ServedDocument = {
  header: { id: string; documentType: string; lastModifiedAtUtcIso?: string | null };
  state: { global?: unknown };
};

/** What the public route may do: read a document by id, with the server's own access. */
export type SharedDeps = { get: (id: string) => Promise<ServedDocument | null | undefined> };

export type SharedAnswer = { status: 200 | 404; html: string };

type DriveNode = { id: string; kind?: string; documentType?: string };

const GONE = (): SharedAnswer => ({ status: 404, html: renderGonePage() });
const SECRET = /^[A-Za-z0-9_-]{32,128}$/;

async function read(deps: SharedDeps, id: string): Promise<ServedDocument | undefined> {
  try {
    return (await deps.get(id)) ?? undefined;
  } catch {
    return undefined;
  }
}

/**
 * Answers a shared link. The server reads with access to every space, so the
 * link is held to its own: the record must be a file in the drive the link
 * names, that drive's settings must list an open link with the secret's
 * fingerprint, and the record must be of a kind that may be shared. Whatever
 * fails, the answer is the same page.
 */
export async function answerShared(deps: SharedDeps, driveId: string, secret: string, now: string): Promise<SharedAnswer> {
  if (!SECRET.test(secret)) return GONE();
  const hash = await fingerprint(secret);
  const drive = await read(deps, driveId);
  if (drive?.header.documentType !== "powerhouse/document-drive") return GONE();
  const driveState = (drive.state.global ?? {}) as { name?: string | null; nodes?: DriveNode[] };
  const files = new Map((driveState.nodes ?? []).filter((n) => n.kind === "file").map((n) => [n.id, n]));

  const settingsNode = [...files.values()].find((n) => n.documentType === "powerbd/settings");
  const settingsDoc = settingsNode ? await read(deps, settingsNode.id) : undefined;
  if (settingsDoc?.header.documentType !== "powerbd/settings") return GONE();
  const settings = (settingsDoc.state.global ?? {}) as Partial<BdSettingsState>;

  const share = findShare(sharesOf(settings), hash, now);
  if (!share || !files.has(share.documentId) || !isShareable(share.documentType)) return GONE();
  const record = await read(deps, share.documentId);
  if (!record || record.header.documentType !== share.documentType) return GONE();

  // The names the page needs come from records of the same drive only; two rounds, for a lead's organisation.
  const records = new Map<string, Peer>();
  for (let round = 0; round < 2; round++) {
    const wanted = neededRecords(share.documentType, record.state.global, records).filter((id) => files.has(id) && !records.has(id));
    for (const id of wanted) {
      const peer = await read(deps, id);
      if (peer) records.set(id, { documentType: peer.header.documentType, state: peer.state.global });
    }
  }
  const zone = settings.timeZone ?? "UTC";
  const page = sharedRecord(share.documentType, record.state.global, {
    records,
    team: (settings.teamMembers ?? []).map((m) => ({ address: m.address, name: m.name })),
    zone,
  });
  if (!page) return GONE();
  return {
    status: 200,
    html: renderSharedPage({
      record: page,
      space: driveState.name?.trim() || "a Power BD space",
      updatedAt: record.header.lastModifiedAtUtcIso ?? null,
      expiresAt: share.expiresAt,
      zone,
    }),
  };
}
