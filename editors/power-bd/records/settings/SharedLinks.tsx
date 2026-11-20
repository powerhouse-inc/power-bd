import { useUser } from "@powerhousedao/reactor-browser";
import { actions, type BdSettingsAction, type BdSettingsState } from "document-models/bd-settings";
import { useState } from "react";
import { useDriveDocuments, useDriveWritable } from "../../components/data/driveData.js";
import { ErrorLine } from "../../components/shared/ErrorLine.js";
import { useNow } from "../../components/shared/useNow.js";
import { useSetSelectedNode } from "../../components/shared/useOpenRecord.js";
import { useTeam } from "../../components/shared/useTeam.js";
import { Icon } from "../../components/Icon.js";
import { recordTitle } from "../../kit/record-name/index.js";
import { REPORTS_TYPE, SHAREABLE, shareLine, shareList, sharesOf, type Share } from "../../kit/share/index.js";
import { useGoToPlace } from "../../components/PlaceContext.js";

/**
 * Settings: every link that shows a record outside the team. Open ones first,
 * each with its record, until when, and "Stop sharing"; then the ones that
 * ended, as a trail.
 */
export function SharedLinks({
  state,
  send,
}: {
  state: BdSettingsState;
  send: (action: BdSettingsAction, onErrors: (errors: Error[]) => void) => void;
}) {
  const now = useNow();
  const team = useTeam();
  const me = useUser()?.address;
  const writable = useDriveWritable();
  const documents = useDriveDocuments() ?? [];
  const openRecord = useSetSelectedNode();
  const goToPlace = useGoToPlace();
  const [error, setError] = useState<string | null>(null);
  const [showEnded, setShowEnded] = useState(false);
  const zone = state.timeZone ?? "UTC";
  const { open, ended } = shareList(sharesOf(state), now);
  const byName = (a: string) => team.nameFor(a) ?? undefined;
  const title = (s: Share) => {
    if (s.documentType === REPORTS_TYPE) return "Reports";
    const doc = documents.find((d) => d.header.id === s.documentId);
    return doc ? (recordTitle(doc.header.documentType, doc.state) ?? doc.header.name) : null;
  };
  const kind = (s: Share) => {
    const noun = SHAREABLE[s.documentType] ?? "record";
    return noun.charAt(0).toUpperCase() + noun.slice(1);
  };
  const row = (s: Share, isOpen: boolean) => {
    const name = title(s);
    const by = s.createdBy ? byName(s.createdBy) : undefined;
    return (
      <div className="pb-list__item pb-note" key={s.id}>
        <span className="pb-list__lead">
          <Icon name="link" />
        </span>
        <div className="pb-list__main">
          {name ? (
            <button
              type="button"
              className="pb-link pb-list__title"
              onClick={() => (s.documentType === REPORTS_TYPE ? goToPlace("reports") : openRecord(s.documentId))}
            >
              {name}
            </button>
          ) : (
            <span className="pb-list__title pb-faint">A {SHAREABLE[s.documentType] ?? "record"} that was deleted</span>
          )}
          <span className="pb-list__sub">
            {kind(s)} · {shareLine(s, now, zone, byName)}
            {by ? ` · shared by ${by}` : ""}
          </span>
        </div>
        {isOpen && writable ? (
          <div className="pb-list__end">
            <button
              type="button"
              className="pb-btn pb-btn--ghost pb-btn--sm"
              onClick={() => {
                setError(null);
                send(actions.revokeShare({ id: s.id, revokedBy: me, revokedAt: new Date().toISOString() }), (errors) =>
                  setError(errors[0]?.message ?? "It could not be stopped."),
                );
              }}
            >
              Stop sharing
            </button>
          </div>
        ) : null}
      </div>
    );
  };
  return (
    <div className="pb-section" id="shared-links">
      <div className="pb-section__head">
        <h2 className="pb-section__title">
          Shared by link
          {open.length > 0 ? <span className="pb-count">{open.length}</span> : null}
        </h2>
      </div>
      {open.length === 0 ? (
        <p className="pb-faint pb-small">
          Nothing is shared outside the team. To share a record, open it and choose Share.
        </p>
      ) : (
        <>
          <div className="pb-list">{open.map((s) => row(s, true))}</div>
          <p className="pb-reassure">
            <Icon name="shield" />
            Stopping a link works at once. Nothing in the record changes.
          </p>
        </>
      )}
      {ended.length > 0 ? (
        <div className="pb-explain">
          <button
            type="button"
            className="pb-disclosure"
            aria-expanded={showEnded}
            onClick={() => setShowEnded(!showEnded)}
          >
            <Icon name="chevron-right" />
            {ended.length} ended {ended.length === 1 ? "link" : "links"}
          </button>
          {showEnded ? <div className="pb-list">{ended.map((s) => row(s, false))}</div> : null}
        </div>
      ) : null}
      <ErrorLine message={error} />
    </div>
  );
}
