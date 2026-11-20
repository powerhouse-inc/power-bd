import { useUser } from "@powerhousedao/reactor-browser";
import { generateId } from "document-model";
import { actions, type BdSettingsAction } from "document-models/bd-settings";
import { useEffect, useRef, useState } from "react";
import { copyText } from "../../kit/clipboard/index.js";
import { settingsOrDefaults } from "../../kit/settings/index.js";
import {
  confidentialCount,
  DEFAULT_EXPIRY_DAYS,
  EXPIRY_DAYS,
  expiryOf,
  fingerprint,
  isShareable,
  openShare,
  REPORTS_TYPE,
  secretFrom,
  shareLink,
  sharesOf,
  shareWords,
} from "../../kit/share/index.js";
import { useDriveHome } from "../access/useDriveSwitchboard.js";
import { useDriveWritable, useDriveWrite } from "../data/driveData.js";
import { Icon } from "../Icon.js";
import { useBdSettingsDocumentsInSelectedDrive } from "../useDriveDocuments.js";
import { useSelectedDriveId } from "@powerhousedao/reactor-browser";
import { ErrorLine } from "./ErrorLine.js";
import { dispatchWith } from "./useRun.js";
import { useNow } from "./useNow.js";
import { useTeam } from "./useTeam.js";

/** What can be shared: a record, or the Reports place (the drive's id, with the reports' own type). */
export type Shareable = { header: { id: string; documentType: string }; state?: unknown };

/**
 * Sharing one record with someone outside the team, in the record's header.
 * A link is made in the browser: the secret is shown once, here, and only its
 * fingerprint is written to the space's settings. While a link is open the
 * header says so, and the panel offers to replace it or stop it.
 */
export function ShareRecord({ document }: { document: Shareable }) {
  const { id, documentType } = document.header;
  const driveId = useSelectedDriveId() ?? undefined;
  const home = useDriveHome(driveId);
  const writable = useDriveWritable();
  const write = useDriveWrite();
  const settings = useBdSettingsDocumentsInSelectedDrive()?.[0];
  const me = useUser()?.address;
  const team = useTeam();
  const now = useNow();
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState<number>(DEFAULT_EXPIRY_DAYS);
  // The link made in this visit, for this record only: it can't be read back later.
  const [made, setMade] = useState<{ id: string; link: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => {
      if (root.current && e.target instanceof Node && !root.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  if (!isShareable(documentType) || !settings) return null;
  const zone = settingsOrDefaults(settings.state.global).timeZone;
  const share = openShare(sharesOf(settings.state.global), id, now);
  const serverBase = home?.kind === "server" ? home.base : undefined;
  const words = shareWords({
    documentType,
    share,
    confidential: confidentialCount((document.state as { global?: unknown } | undefined)?.global),
    zone,
    writable,
    onServer: serverBase !== undefined,
    byName: (a) => team.nameFor(a) ?? undefined,
  });
  const link = made?.id === id ? made.link : undefined;
  const send = (action: BdSettingsAction, then: () => void) => {
    setError(null);
    let failed = false;
    dispatchWith(write.dispatcher<BdSettingsAction>(settings.header.id), action, (errors) => {
      failed = true;
      setError(errors[0]?.message ?? "It could not be saved.");
    });
    if (!failed) then();
  };

  const create = async () => {
    if (serverBase === undefined || !driveId) return;
    setBusy(true);
    setCopied(null);
    try {
      const secret = secretFrom(crypto.getRandomValues(new Uint8Array(32)));
      const secretHash = await fingerprint(secret);
      const createdAt = new Date().toISOString();
      send(
        actions.createShare({
          id: generateId(),
          documentId: id,
          documentType,
          secretHash,
          createdBy: me,
          createdAt,
          expiresAt: expiryOf(createdAt, days),
        }),
        () => setMade({ id, link: shareLink(new URL(serverBase, window.location.href).href, driveId, secret) }),
      );
    } catch {
      setError("This browser could not make a link.");
    } finally {
      setBusy(false);
    }
  };
  const stop = () => {
    if (!share) return;
    send(actions.revokeShare({ id: share.id, revokedBy: me, revokedAt: new Date().toISOString() }), () => {
      setMade(undefined);
      setCopied(null);
    });
  };
  const copy = async () => {
    if (!link) return;
    const result = await copyText(link, navigator.clipboard);
    setCopied(result.ok ? "Copied" : result.message);
  };

  return (
    <span className="pb-share" ref={root}>
      <button
        type="button"
        className={`pb-btn pb-btn--sm${share ? " pb-btn--shared" : ""}`}
        title={words.tag ?? undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(!open)}
      >
        <Icon name="link" />
        {words.button}
      </button>
      {open ? (
        <div className="pb-popover pb-share__panel" role="dialog" aria-label={words.title}>
          <p className="pb-share__title">{words.title}</p>
          {words.refusal ? (
            <p className="pb-reassure">
              <Icon name="info" />
              {words.refusal}
            </p>
          ) : (
            <>
              <p className="pb-small">{words.sees}</p>
              {words.confidential ? (
                <p className="pb-share__warn">
                  <Icon name="lock" />
                  {words.confidential}
                </p>
              ) : null}
              {link ? (
                <div className="pb-share__made">
                  <input
                    className="pb-input pb-mono"
                    readOnly
                    aria-label="The link"
                    value={link}
                    onFocus={(e) => e.currentTarget.select()}
                  />
                  <div className="pb-row">
                    <button type="button" className="pb-btn pb-btn--primary pb-btn--sm" onClick={() => void copy()}>
                      <Icon name="copy" />
                      {words.copy}
                    </button>
                    <a className="pb-btn pb-btn--ghost pb-btn--sm" href={link} target="_blank" rel="noreferrer">
                      <Icon name="external" />
                      {words.preview}
                    </a>
                    {copied ? (
                      <span className="pb-small pb-muted" role="status">
                        {copied}
                      </span>
                    ) : null}
                  </div>
                  <p className="pb-reassure">
                    <Icon name="alert-circle" />
                    {words.shownOnce}
                  </p>
                </div>
              ) : null}
              <div className="pb-row">
                <label className="pb-small pb-muted" htmlFor={`share-days-${id}`}>
                  Works for
                </label>
                <select
                  id={`share-days-${id}`}
                  className="pb-select pb-select--inline"
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                >
                  {EXPIRY_DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d} days
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={`pb-btn pb-btn--sm${share ? "" : " pb-btn--primary"}`}
                  disabled={busy}
                  onClick={() => void create()}
                >
                  {share ? words.replace : words.create}
                </button>
              </div>
              {share ? (
                <>
                  <p className="pb-reassure">
                    <Icon name="shield" />
                    {words.replaceNote}
                  </p>
                  <hr className="pb-divider" />
                  <div className="pb-row">
                    <button type="button" className="pb-btn pb-btn--sm pb-btn--danger" onClick={stop}>
                      {words.stop}
                    </button>
                  </div>
                  <p className="pb-reassure">
                    <Icon name="shield" />
                    {words.stopNote}
                  </p>
                </>
              ) : null}
            </>
          )}
          <ErrorLine message={error} />
        </div>
      ) : null}
    </span>
  );
}

/** Sharing the Reports place: its link names the open drive, since the reports are worked out from that drive's leads. */
export function ShareReports() {
  const driveId = useSelectedDriveId();
  return driveId ? <ShareRecord document={{ header: { id: driveId, documentType: REPORTS_TYPE } }} /> : null;
}
