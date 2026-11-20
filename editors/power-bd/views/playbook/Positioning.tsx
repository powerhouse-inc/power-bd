import { PositioningCard } from "./PositioningCard.js";
import { ErrorLine } from "../../components/shared/ErrorLine.js";
import { generateId } from "document-model";
import { actions } from "document-models/playbook";
import type { PlaybookState } from "document-models/playbook";
import { useState } from "react";
import { Icon } from "../../components/Icon.js";
import type { Dispatch } from "./run.js";
import { dispatchWith, useRun } from "../../components/shared/useRun.js";

/** The id of the field a first positioning is written in, so the empty playbook's button can go to it. */

export function PositioningSection({
  state,
  dispatch,
  adding,
  setAdding,
}: {
  state: PlaybookState;
  dispatch: Dispatch;
  /** The form to write one is open; the page's empty state opens it too. */
  adding: boolean;
  setAdding: (open: boolean) => void;
}) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const errRun = useRun();
  return (
    <div className="pb-section">
      <div className="pb-section__head">
        <h2 className="pb-section__title">
          Positioning
          <span className="pb-count">{state.positioning.length}</span>
        </h2>
        <button
          type="button"
          className="pb-btn pb-btn--ghost pb-btn--sm"
          aria-expanded={adding}
          onClick={() => setAdding(!adding)}
        >
          <Icon name="plus" />
          Add positioning
        </button>
      </div>
      {state.positioning.length === 0 && !adding && (
        <p className="pb-faint pb-small">
          No positioning yet. The first one starts as a draft.
        </p>
      )}
      {state.positioning.map((item) => (
        <PositioningCard
          key={item.id}
          item={item}
          state={state}
          dispatch={dispatch}
        />
      ))}
      {adding ? (
      <div className="pb-field">
        <input
          className="pb-input"
          autoFocus
          placeholder="Title, for example: For funders"
          aria-label="New positioning title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="pb-textarea"
          placeholder="What we say about ourselves, and to whom"
          aria-label="New positioning text"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="pb-row">
          <button
            type="button"
            className="pb-btn"
            disabled={!title.trim() || !text.trim()}
            onClick={() => {
              errRun.run(
                (e) =>
                  dispatchWith(
                    dispatch,
                    actions.addPositioning({
                      id: generateId(),
                      title: title.trim(),
                      text: text.trim(),
                    }),
                    e,
                  ),
                () => {
                  setTitle("");
                  setText("");
                  setAdding(false);
                },
              );
            }}
          >
            <Icon name="plus" />
            Add positioning
          </button>
          <button
            type="button"
            className="pb-btn pb-btn--ghost"
            onClick={() => setAdding(false)}
          >
            Cancel
          </button>
        </div>
        <ErrorLine message={errRun.error} />
      </div>
      ) : null}
    </div>
  );
}
