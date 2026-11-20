import { ShareRecord } from "../../components/shared/ShareRecord.js";
import { NotesField } from "./NotesField.js";
import type { DocumentDispatch } from "@powerhousedao/reactor-browser";
import { useSetSelectedNode } from "../../components/shared/useOpenRecord.js";
import { mapsOf } from "../../kit/market/index.js";
import { useMarketDocumentsInSelectedDrive } from "../../components/useDriveDocuments.js";
import { organisationLabel } from "../../kit/organisation-list/index.js";
import { ErrorLine } from "../../components/shared/ErrorLine.js";
import {
  actions,
  type ContactAction,
  type ContactDocument,
} from "document-models/contact";
import { useState } from "react";
import { useRenameRecord } from "../../components/shared/useRenameRecord.js";
import { Icon } from "../../components/Icon.js";
import {
  useRun,
  dispatchWith,
  type OnErrors,
} from "../../components/shared/relationship/common.js";
import { PropInput } from "../../components/shared/PropInput.js";
import { Gathered } from "./Gathered.js";
import { People } from "./People.js";
import { DeleteRecord } from "../../components/shared/DeleteRecord.js";

/** The organisation page: shown in the Organisations place and in the thin editor. */
export function ContactDetail({
  document,
  dispatch,
}: {
  document: ContactDocument;
  dispatch: DocumentDispatch<ContactAction>;
}) {
  const s = document.state.global;
  const profile = useRun();
  const renameEntry = useRenameRecord(document.header.id);
  const address = useRun();
  const tagRun = useRun();
  const notes = useRun();
  const archive = useRun();
  const [tag, setTag] = useState("");
  const send = (action: ContactAction, onErrors: OnErrors) =>
    dispatchWith(dispatch, action, onErrors);
  const archived = s.status === "ARCHIVED";
  const open = useSetSelectedNode();
  const onMaps = mapsOf(
    document.header.id,
    (useMarketDocumentsInSelectedDrive() ?? []).map((d) => ({ id: d.header.id, state: d.state.global })),
  );
  const setProfile = (patch: Parameters<typeof actions.setProfile>[0]) =>
    profile.run(
      (e) => send(actions.setProfile(patch), e),
      () => patch.name && renameEntry(patch.name),
    );
  const setAddress = (patch: Partial<typeof s.address>) =>
    address.run((e) =>
      send(
        actions.setAddress({
          street: s.address.street,
          postalCode: s.address.postalCode,
          city: s.address.city,
          country: s.address.country,
          ...patch,
        }),
        e,
      ),
    );
  const addTag = () => {
    if (!tag.trim()) return;
    tagRun.run(
      (e) => send(actions.addTag({ tag: tag.trim() }), e),
      () => setTag(""),
    );
  };

  const prop = (icon: Parameters<typeof Icon>[0]["name"], label: string) => (
    <div className="pb-prop__key">
      <Icon name={icon} />
      {label}
    </div>
  );

  return (
    <div className="pb-page">
      <div className="pb-page__head pb-page__head--row">
        <span className="pb-page__icon pb-page__icon--green">
          <Icon name="organisations" />
        </span>
        <h1 className="pb-page__title">{organisationLabel(s.name)}</h1>
        {archived && <span className="pb-tag pb-tag--default">Archived</span>}
        <span className="pb-flex-1" />
        <ShareRecord document={document} />
        <button
          className="pb-btn pb-btn--sm"
          onClick={() =>
            archive.run((e) =>
              send(actions.archiveContact({ archived: !archived }), e),
            )
          }
        >
          <Icon name="archive" />
          {archived ? "Bring back" : "Archive"}
        </button>
      </div>
      <ErrorLine message={archive.error} />
      <p className="pb-reassure pb-mb-12">
        <Icon name="shield" />
        {archived
          ? "Archived organisations stay out of new work. Bringing it back changes nothing else."
          : "Archiving hides the organisation from new work. Nothing is deleted."}
      </p>

      <div className="pb-props">
        {prop("organisations", "Name")}
        <div className="pb-prop__value">
          <PropInput
            label="Name"
            value={s.name ?? ""}
            onCommit={(v) => v && setProfile({ name: v })}
          />
        </div>
        {prop("globe", "Website")}
        <div className="pb-prop__value">
          <PropInput
            label="Website"
            type="url"
            value={s.website ?? ""}
            onCommit={(v) => setProfile({ website: v })}
          />
        </div>
        {prop("mail", "Email")}
        <div className="pb-prop__value">
          <PropInput
            label="Email"
            type="email"
            value={s.email ?? ""}
            onCommit={(v) => setProfile({ email: v })}
          />
        </div>
        {prop("phone", "Phone")}
        <div className="pb-prop__value">
          <PropInput
            label="Phone"
            type="tel"
            value={s.phone ?? ""}
            onCommit={(v) => setProfile({ phone: v })}
          />
        </div>
        {prop("flag", "Country")}
        <div className="pb-prop__value">
          <PropInput
            label="Country"
            className="pb-w-200"
            value={s.address.country ?? ""}
            onCommit={(v) => setAddress({ country: v })}
          />
        </div>
        {prop("pin", "Address")}
        <div className="pb-prop__value">
          <PropInput
            label="Street"
            placeholder="Street"
            value={s.address.street ?? ""}
            onCommit={(v) => setAddress({ street: v })}
          />
          <PropInput
            label="Postal code"
            placeholder="Postal code"
            className="pb-w-130"
            value={s.address.postalCode ?? ""}
            onCommit={(v) => setAddress({ postalCode: v })}
          />
          <PropInput
            label="City"
            placeholder="City"
            className="pb-w-160"
            value={s.address.city ?? ""}
            onCommit={(v) => setAddress({ city: v })}
          />
        </div>
        {prop("hash", "Tags")}
        <div className="pb-prop__value">
          {s.tags.map((t) => (
            <span key={t} className="pb-tag pb-tag--default pb-tag--removable">
              {t}
              <button
                type="button"
                className="pb-tag__remove"
                aria-label={`Remove tag ${t}`}
                onClick={() =>
                  tagRun.run((e) => send(actions.removeTag({ tag: t }), e))
                }
              >
                <Icon name="close" />
              </button>
            </span>
          ))}
          <input
            className="pb-input pb-input--offer pb-w-130"
            placeholder="Add a tag"
            aria-label="Add a tag"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTag()}
            onBlur={addTag}
          />
        </div>
        {onMaps.length > 0 ? (
          <>
            {prop("compass", "On the maps of")}
            <div className="pb-prop__value">
              {onMaps.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="pb-ref pb-link"
                  onClick={() => open(m.id)}
                >
                  <Icon name="compass" />
                  {m.name}
                </button>
              ))}
            </div>
          </>
        ) : null}
        {prop("note", "Notes")}
        <div className="pb-prop__value">
          <NotesField
            value={s.notes ?? ""}
            onCommit={(v) =>
              notes.run((e) => send(actions.setProfile({ notes: v }), e))
            }
          />
        </div>
      </div>
      <ErrorLine message={profile.error ?? address.error ?? tagRun.error ?? notes.error} />

      <People people={s.people} send={send} />
      <Gathered contactId={document.header.id} />
      <DeleteRecord document={document} />
    </div>
  );
}
