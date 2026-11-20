import { PersonRow, type Person } from "./PersonRow.js";
import { generateId } from "document-model";
import { ErrorLine } from "../../components/shared/ErrorLine.js";
import { actions, type ContactAction } from "document-models/contact";
import { useState } from "react";
import { Icon } from "../../components/Icon.js";
import {
  Section,
  useRun,
  type OnErrors,
} from "../../components/shared/relationship/common.js";

/** The people we know at an organisation: add, edit in place, remove. */
export function People({
  people,
  send,
}: {
  people: readonly Person[];
  send: (action: ContactAction, onErrors: OnErrors) => void;
}) {
  const add = useRun();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    role: "",
    email: "",
    phone: "",
  });
  const set = (k: keyof typeof draft) => (e: { target: { value: string } }) =>
    setDraft({ ...draft, [k]: e.target.value });
  const submit = () => {
    if (!draft.name.trim()) return;
    add.run(
      (e) =>
        send(
          actions.addPerson({
            id: generateId(),
            name: draft.name.trim(),
            role: draft.role.trim() || null,
            email: draft.email.trim() || null,
            phone: draft.phone.trim() || null,
          }),
          e,
        ),
      () => {
        setDraft({ name: "", role: "", email: "", phone: "" });
        setAdding(false);
      },
    );
  };
  return (
    <Section
      title="People"
      count={people.length}
      action={
        <button
          type="button"
          className="pb-btn pb-btn--ghost pb-btn--sm"
          aria-expanded={adding}
          onClick={() => setAdding(!adding)}
        >
          <Icon name="plus" />
          Add a person
        </button>
      }
    >
      {people.length === 0 && !adding ? (
        <p className="pb-faint pb-small">
          Nobody added yet. Add the people you talk to here.
        </p>
      ) : (
        people.map((p) => <PersonRow key={p.id} person={p} send={send} />)
      )}
      {adding ? (
      <div className="pb-field pb-mt-8">
        <span className="pb-row">
          {(["name", "role", "email", "phone"] as const).map((k) => (
            <input
              key={k}
              className="pb-input"
              autoFocus={k === "name"}
              placeholder={k[0].toUpperCase() + k.slice(1)}
              aria-label={k[0].toUpperCase() + k.slice(1)}
              value={draft[k]}
              onChange={set(k)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
          ))}
          <button
            className="pb-btn pb-btn--sm"
            disabled={!draft.name.trim()}
            onClick={submit}
          >
            Add person
          </button>
        </span>
      </div>
      ) : null}
      <ErrorLine message={add.error} />
    </Section>
  );
}
