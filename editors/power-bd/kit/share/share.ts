import type { BdSettingsState } from "document-models/bd-settings";

/** One link that shows one record to people outside the team. */
export type Share = NonNullable<BdSettingsState["shares"]>[number];

/**
 * The records a link may show, each by its noun: every kind of record in the
 * space except its settings, which list the links themselves. Nothing else is
 * ever served.
 */
export const SHAREABLE: Readonly<Record<string, string>> = {
  "powerbd/opportunity": "funding opportunity",
  "powerbd/lead": "lead",
  "powerbd/contact": "organisation",
  "powerbd/proposal": "proposal",
  "powerbd/market": "market",
  "powerbd/decision": "decision",
  "powerbd/investor-list": "investor list",
  "powerbd/playbook": "playbook",
  // The Reports place, worked out from the space's leads; the link names the drive.
  "powerbd/reports": "report",
};

export const isShareable = (documentType: string): boolean => Object.hasOwn(SHAREABLE, documentType);

/** How long a link may work, in days; a link always runs out. */
export const EXPIRY_DAYS = [7, 30, 90] as const;
export const DEFAULT_EXPIRY_DAYS = 30;

/** The links of settings stored before sharing existed: none. */
export const sharesOf = (s: { shares?: BdSettingsState["shares"] } | null | undefined): Share[] => s?.shares ?? [];

export const isOpen = (share: Share, now: string): boolean =>
  !share.revokedAt && Date.parse(share.expiresAt) > Date.parse(now);

/** The record's open link, if it has one. */
export const openShare = (shares: readonly Share[], documentId: string, now: string): Share | undefined =>
  shares.find((s) => s.documentId === documentId && isOpen(s, now));

export type ShareEnd = "open" | "stopped" | "ran-out";

export const shareEnd = (share: Share, now: string): ShareEnd =>
  share.revokedAt ? "stopped" : isOpen(share, now) ? "open" : "ran-out";

/** Open links first, the one that runs out soonest on top; then ended ones, the latest first. */
export function shareList(shares: readonly Share[], now: string): { open: Share[]; ended: Share[] } {
  const open = shares.filter((s) => isOpen(s, now)).sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  const endedAt = (s: Share) => s.revokedAt ?? s.expiresAt;
  const ended = shares.filter((s) => !isOpen(s, now)).sort((a, b) => endedAt(b).localeCompare(endedAt(a)));
  return { open, ended };
}

/** The moment a link made now stops working. */
export const expiryOf = (createdAt: string, days: number): string =>
  new Date(Date.parse(createdAt) + days * 86_400_000).toISOString();

/** The secret part of a link, from random bytes, in letters a web address carries as they are. */
export function secretFrom(bytes: Uint8Array): string {
  let text = "";
  for (const b of bytes) text += String.fromCharCode(b);
  return btoa(text).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/** The fingerprint kept in place of the secret: its SHA-256, in hexadecimal. */
export async function fingerprint(secret: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Whether two fingerprints are the same, in a time that does not depend on where they differ. */
export function sameFingerprint(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/** The open link with this fingerprint; every link is compared, so the time taken says nothing. */
export function findShare(shares: readonly Share[], hash: string, now: string): Share | undefined {
  let found: Share | undefined;
  for (const share of shares) if (sameFingerprint(share.secretHash, hash) && isOpen(share, now)) found ??= share;
  return found;
}

/** The path of the public page under the package's routes. */
export const SHARED_PATH = "shared";

/** The address an outsider opens: the space's server, the drive and the secret. */
export const shareLink = (serverBase: string, driveId: string, secret: string): string =>
  `${new URL(serverBase).origin}/api/@powerhousedao/power-bd/${SHARED_PATH}/${encodeURIComponent(driveId)}/${secret}`;

/** How many confidential items a record holds: they are shown on a shared page, so the person is told first. */
export const confidentialCount = (state: unknown): number => {
  const items = (state as { confidentialItems?: unknown } | null | undefined)?.confidentialItems;
  return Array.isArray(items) ? items.length : 0;
};

const day = (iso: string, zone: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: zone }).format(new Date(iso));

export type ShareWords = {
  /** "Share", or "Shared" while a link is open: the button is also the sign that the record is visible outside. */
  button: string;
  /** The same in a sentence, for the button's tooltip. */
  tag: string | null;
  title: string;
  sees: string;
  /** Said with a warning sign when the record holds confidential items; null when it holds none. */
  confidential: string | null;
  create: string;
  shownOnce: string;
  copy: string;
  preview: string;
  replace: string;
  replaceNote: string;
  stop: string;
  stopNote: string;
  /** Why this person can't share from here, if they can't. */
  refusal: string | null;
};

/** The words of the Share panel for one record. */
export function shareWords(input: {
  documentType: string;
  share: Share | undefined;
  /** How many confidential items the record holds. */
  confidential?: number;
  zone: string;
  writable: boolean;
  onServer: boolean;
  byName: (address: string) => string | undefined;
}): ShareWords {
  const noun = SHAREABLE[input.documentType] ?? "record";
  const { share } = input;
  const by = share?.createdBy ? input.byName(share.createdBy) : undefined;
  return {
    button: share ? "Shared" : "Share",
    tag: share ? `Shared by link until ${day(share.expiresAt, input.zone)}` : null,
    title: share
      ? `Shared by link until ${day(share.expiresAt, input.zone)}${by ? `, by ${by}` : ""}`
      : `Share this ${noun} with someone outside the team`,
    sees:
      input.documentType === "powerbd/reports"
        ? "Anyone with the link can read the reports as they stand now, for every period, without an account: the names of leads and why they were lost or parked too. They can't change anything, and they see no record."
        : `Anyone with the link can read everything in this ${noun} as it is now, without an account: its history, its people and its linked notes' titles too. They can't change it, and they see no other record.`,
    confidential: input.confidential
      ? `This ${noun} holds ${input.confidential} confidential ${input.confidential === 1 ? "item" : "items"}. Anyone with the link will see ${input.confidential === 1 ? "it" : "them"}.`
      : null,
    create: "Create link",
    shownOnce: "Copy the link now: it is shown only once. Only its fingerprint is kept, so nobody can read it back later.",
    copy: "Copy link",
    preview: "Open what they see",
    replace: "Replace link",
    replaceNote: "The old link stops working at once. People who should keep reading need the new one.",
    stop: "Stop sharing",
    stopNote: `The link stops working at once. Nothing in the ${noun} changes.`,
    refusal: !input.onServer
      ? "Sharing needs a space that is kept online. This one is kept only in this browser."
      : !input.writable
        ? "You can view this space but not change it, so you can't share from it."
        : null,
  };
}

/** One line of the Settings list: "Open until Sat 20 Dec", "Stopped Mon 23 Nov by Mira", "Ran out Sat 20 Dec". */
export function shareLine(share: Share, now: string, zone: string, byName: (address: string) => string | undefined): string {
  const end = shareEnd(share, now);
  if (end === "open") return `Open until ${day(share.expiresAt, zone)}`;
  if (end === "ran-out") return `Ran out ${day(share.expiresAt, zone)}`;
  const by = share.revokedBy ? byName(share.revokedBy) : undefined;
  return `Stopped ${day(share.revokedAt ?? share.expiresAt, zone)}${by ? ` by ${by}` : ""}`;
}
