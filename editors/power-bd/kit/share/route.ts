import type { BdSettingsState } from "document-models/bd-settings";
import {
  renderGonePage,
  renderSharedPage,
  sharedForAi,
  sharedMarkdown,
} from "./page.js";
import { PERIODS, type Period } from "../reports/index.js";
import { reportLead, REPORTS_TYPE, sharedReport } from "./report.js";
import { findShare, fingerprint, isShareable, sharesOf } from "./share.js";
import { neededRecords, sharedRecord, type Peer } from "./snapshot.js";

/** A document as the server hands it over. */
export type ServedDocument = {
  header: {
    id: string;
    documentType: string;
    createdAtUtcIso?: string | null;
    lastModifiedAtUtcIso?: string | null;
  };
  state: { global?: unknown };
};

/** What the public route may do: read a document by id (or several in one batch), with the server's own access. */
export type SharedDeps = {
  get: (id: string) => Promise<ServedDocument | null | undefined>;
  getMany?: (
    ids: readonly string[],
  ) => Promise<readonly (ServedDocument | null | undefined)[]>;
} & (DrivePlaces | { [K in keyof DrivePlaces]?: undefined });

/**
 * What the server says lies in a drive. The drive's own list is written by its
 * members, who could name a record of somebody else's space.
 */
type DrivePlaces = {
  isChildOf: (driveId: string, id: string) => Promise<boolean>;
  /** Every document of the drive at once. The server opens each one for it. */
  childrenOf: (driveId: string) => Promise<ReadonlySet<string>>;
};

/** What a link may be asked for: the page, the record as Markdown, or the Markdown with the lines an AI needs first. */
export type SharedFormat = "page" | "md" | "ai";

/** `?format=md` and `?format=ai` ask for text; anything else is the page. */
export const sharedFormat = (asked: string | null | undefined): SharedFormat =>
  asked === "md" || asked === "ai" ? asked : "page";

export type SharedAnswer = {
  status: 200 | 404;
  html: string;
  contentType: string;
};

const HTML = "text/html; charset=utf-8";
const MARKDOWN = "text/markdown; charset=utf-8";

type DriveNode = { id: string; kind?: string; documentType?: string };

const GONE = (): SharedAnswer => ({
  status: 404,
  html: renderGonePage(),
  contentType: HTML,
});
const SECRET = /^[A-Za-z0-9_-]{32,128}$/;
/**
 * Each check loads the drive's whole list. A record is about 20 times the size
 * of its line there, so more checks than this load more than all the records do.
 */
const MOST_CHECKS = 20;

async function read(
  deps: SharedDeps,
  id: string,
): Promise<ServedDocument | undefined> {
  try {
    return (await deps.get(id)) ?? undefined;
  } catch {
    return undefined;
  }
}

async function readMany(
  deps: SharedDeps,
  ids: readonly string[],
): Promise<ServedDocument[]> {
  if (ids.length === 0) return [];
  if (deps.getMany) {
    try {
      return (await deps.getMany(ids)).filter(
        (d): d is ServedDocument => d != null,
      );
    } catch {
      // Fall back to reading one by one so one missing or unreadable document does not hide the rest.
    }
  }
  const docs = await Promise.all(ids.map((id) => read(deps, id)));
  return docs.filter((d): d is ServedDocument => d !== undefined);
}

/**
 * Answers a shared link. The server reads with access to every space, so the
 * link is held to its own: the record must be a file in the drive the link
 * names, that drive's settings must list an open link with the secret's
 * fingerprint, and the record must be of a kind that may be shared. Whatever
 * fails, the answer is the same page.
 */
export async function answerShared(
  deps: SharedDeps,
  driveId: string,
  secret: string,
  now: string,
  format: SharedFormat = "page",
  period: Period = "quarter",
): Promise<SharedAnswer> {
  if (!SECRET.test(secret)) return GONE();
  const hash = await fingerprint(secret);
  const drive = await read(deps, driveId);
  if (drive?.header.documentType !== "powerhouse/document-drive") return GONE();
  const driveState = (drive.state.global ?? {}) as {
    name?: string | null;
    nodes?: DriveNode[];
  };
  // Only what the drive lists: each one used is also checked with the server.
  const files = new Map(
    (driveState.nodes ?? [])
      .filter((n) => n.kind === "file")
      .map((n) => [n.id, n]),
  );
  const isOwn = async (id: string): Promise<boolean> =>
    (await deps.isChildOf?.(drive.header.id, id)) ?? true;

  let settingsDoc: ServedDocument | undefined;
  for (const node of files.values()) {
    if (node.documentType !== "powerbd/settings") continue;
    try {
      const [own, doc] = await Promise.all([
        isOwn(node.id),
        read(deps, node.id),
      ]);
      if (!own) continue;
      settingsDoc = doc;
      break;
    } catch {
      // Not on to other settings: these may be the ones where the link was stopped.
      return GONE();
    }
  }
  if (settingsDoc?.header.documentType !== "powerbd/settings") return GONE();
  const settings = (settingsDoc.state.global ?? {}) as Partial<BdSettingsState>;

  const share = findShare(sharesOf(settings), hash, now);
  if (!share || !isShareable(share.documentType)) return GONE();
  const zone = settings.timeZone ?? "UTC";
  const team = (settings.teamMembers ?? []).map((m) => ({
    address: m.address,
    name: m.name,
  }));
  const space = driveState.name?.trim() || "a Power BD space";
  const answer = (
    input: Parameters<typeof renderSharedPage>[0],
  ): SharedAnswer =>
    format === "md"
      ? {
          status: 200,
          html: sharedMarkdown(input.record),
          contentType: MARKDOWN,
        }
      : format === "ai"
        ? { status: 200, html: sharedForAi(input), contentType: MARKDOWN }
        : { status: 200, html: renderSharedPage(input), contentType: HTML };

  // The reports are worked out from the leads of the drive the link names, and of no other.
  if (share.documentType === REPORTS_TYPE) {
    if (share.documentId !== driveId) return GONE();
    let children: ReadonlySet<string> | undefined;
    try {
      children = await deps.childrenOf?.(drive.header.id);
    } catch {
      return GONE();
    }
    const leadIds = new Set(
      [...files.values()]
        .filter(
          (n) =>
            n.documentType === "powerbd/lead" && (children?.has(n.id) ?? true),
        )
        .map((n) => n.id),
    );
    const leads = (await readMany(deps, [...leadIds])).filter(
      (lead) =>
        leadIds.has(lead.header.id) &&
        lead.header.documentType === "powerbd/lead",
    );
    const changed = leads
      .map((l) => l.header.lastModifiedAtUtcIso ?? "")
      .sort();
    return answer({
      record: sharedReport({
        leads: leads.map(reportLead),
        team,
        zone,
        now,
        period,
      }),
      space,
      updatedAt: changed[changed.length - 1] || null,
      expiresAt: share.expiresAt,
      zone,
      views: PERIODS.map((p) => ({
        label: p.label,
        href: `?period=${p.value}`,
        current: p.value === period,
      })),
      markdownHref: `?period=${period}&format=md`,
    });
  }

  if (!files.has(share.documentId)) return GONE();
  const [own, record] = await Promise.all([
    isOwn(share.documentId).catch(() => false),
    read(deps, share.documentId),
  ]);
  if (!own || !record || record.header.documentType !== share.documentType)
    return GONE();
  // A record whose own rules keep the server out comes without its content.
  if (!record.state.global) return GONE();

  // The names the page needs come from records of the same drive only; two rounds, for a lead's organisation.
  const records = new Map<string, Peer>();
  const asked = new Set<string>();
  const ownOf = async (ids: readonly string[]): Promise<Set<string>> => {
    // One check takes the server about 6 queries; the whole list 4, and 2 for each of its records.
    const all =
      ids.length <= MOST_CHECKS && 6 * ids.length < 4 + 2 * files.size
        ? undefined
        : await deps
            .childrenOf?.(drive.header.id)
            .catch(() => new Set<string>());
    const own = await Promise.all(
      ids.map((id) => all?.has(id) ?? isOwn(id).catch(() => false)),
    );
    return new Set(ids.filter((_, i) => own[i]));
  };
  for (let round = 0; round < 2; round++) {
    const wanted = neededRecords(
      share.documentType,
      record.state.global,
      records,
    ).filter((id) => files.has(id) && !asked.has(id));
    if (wanted.length === 0) break;
    for (const id of wanted) asked.add(id);
    const [own, peers] = await Promise.all([
      ownOf(wanted),
      readMany(deps, wanted),
    ]);
    for (const peer of peers)
      if (own.has(peer.header.id) && peer.state.global)
        records.set(peer.header.id, {
          documentType: peer.header.documentType,
          state: peer.state.global,
        });
  }
  const page = sharedRecord(share.documentType, record.state.global, {
    records,
    team,
    zone,
  });
  if (!page) return GONE();
  return answer({
    record: page,
    space,
    updatedAt: record.header.lastModifiedAtUtcIso ?? null,
    expiresAt: share.expiresAt,
    zone,
  });
}
