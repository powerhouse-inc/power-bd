import { Icon } from "../../components/Icon.js";
import { useState } from "react";
import { ClaimCard } from "./ClaimCard.js";
import { ClaimForm } from "./ClaimForm.js";
import { generateId } from "document-model";
import { ErrorLine } from "../../components/shared/ErrorLine.js";
import { actions } from "document-models/playbook";
import type { PlaybookState } from "document-models/playbook";
import type { Dispatch } from "./run.js";
import { dispatchWith, useRun } from "../../components/shared/useRun.js";

export function NeverClaimsSection({
  state,
  dispatch,
}: {
  state: PlaybookState;
  dispatch: Dispatch;
}) {
  const errRun = useRun();
  const [adding, setAdding] = useState(false);
  return (
    <div className="pb-section">
      <div className="pb-section__head">
        <h2 className="pb-section__title">
          Never claim
          <span className="pb-count">{state.neverClaims.length}</span>
        </h2>
        <button
          type="button"
          className="pb-btn pb-btn--ghost pb-btn--sm"
          aria-expanded={adding}
          onClick={() => setAdding(!adding)}
        >
          <Icon name="plus" />
          Add a claim
        </button>
      </div>
      <p className="pb-faint pb-small pb-m-0">
        Things no message may say, with the phrases that would say them.
      </p>
      {state.neverClaims.map((c) => (
        <ClaimCard key={c.id} item={c} dispatch={dispatch} />
      ))}
      {adding ? (
      <ClaimForm
        submitLabel="Add to never-claim list"
        onCancel={() => setAdding(false)}
        onSubmit={(v, done) =>
          errRun.run(
            (e) =>
              dispatchWith(
                dispatch,
                actions.addNeverClaim({ id: generateId(), ...v }),
                e,
              ),
            () => {
              done();
              setAdding(false);
            },
          )
        }
      />
      ) : null}
      <ErrorLine message={errRun.error} />
    </div>
  );
}
