import { SourceText } from "./SourceText.js";
import { VaultNotes } from "../../components/shared/VaultNotes.js";
import type {
  SetApplyingEntityEntityInput,
  SetAttemptLimitInput,
} from "document-models/opportunity";
import { Icon } from "../../components/Icon.js";
import { useState } from "react";
import {
  ErrorLine,
  fmtDayIn,
  Section,
  useRun,
  type OnErrors,
} from "../../components/shared/relationship/common.js";


export type Limit = {
  max: number;
  withdrawnCounts: boolean;
  source: string;
  checkedAt: string;
} | null;

/** The attempt limit, attempts left, and the entity that applies. */
export function AttemptsSection({
  limit,
  ourZone,
  left,
  entity,
  onSet,
  onClear,
  onEntity,
}: {
  ourZone: string;
  limit: Limit;
  left: number | null;
  entity: { id: string; title: string } | null;
  onSet: (l: SetAttemptLimitInput, e: OnErrors) => void;
  onClear: (e: OnErrors) => void;
  onEntity: (e: SetApplyingEntityEntityInput | null, er: OnErrors) => void;
}) {
  const run = useRun();
  const [max, setMax] = useState("");
  const [withdrawn, setWithdrawn] = useState(false);
  const [source, setSource] = useState("");
  const [setting, setSetting] = useState(false);
  return (
    <Section
      title="Attempts left"
      action={
        <button
          className="pb-btn pb-btn--ghost pb-btn--sm"
          aria-expanded={setting}
          onClick={() => setSetting(!setting)}
        >
          <Icon name={limit ? "edit" : "plus"} />
          {limit ? "Change the limit" : "Set a limit"}
        </button>
      }
    >
      {limit ? (
        <p>
          <strong>
            {left === null ? "Unknown" : `${left} of ${limit.max}`}
          </strong>{" "}
          <span className="pb-muted">
            attempts left
            {left === null
              ? ": name the applying entity to count them"
              : ""}.{" "}
            {limit.withdrawnCounts
              ? "A withdrawn application counts."
              : "A withdrawn application does not count."}
          </span>
          <span className="pb-faint pb-small">
            {" "}
            <SourceText source={limit.source} /> · checked{" "}
            {fmtDayIn(limit.checkedAt, ourZone)}
          </span>{" "}
          <button
            className="pb-btn pb-btn--ghost pb-btn--sm"
            onClick={() => run.run(onClear)}
          >
            Remove the limit
          </button>
        </p>
      ) : (
        <p className="pb-faint pb-small">No attempt limit recorded.</p>
      )}
      {setting ? (
      <div className="pb-row pb-wrap">
        <input
          className="pb-input pb-w-90"
          type="number"
          min={1}
          placeholder="Most"
          aria-label="Most attempts"
          value={max}
          onChange={(e) => setMax(e.target.value)}
        />
        <label className="pb-row pb-small">
          <input
            type="checkbox"
            className="pb-check"
            checked={withdrawn}
            onChange={(e) => setWithdrawn(e.target.checked)}
          />
          A withdrawn application counts
        </label>
        <input
          className="pb-input"
          placeholder="Where it says so"
          aria-label="Source of the limit"
          value={source}
          onChange={(e) => setSource(e.target.value)}
        />
        <button
          className="pb-btn pb-btn--sm"
          disabled={!max || !source.trim()}
          onClick={() =>
            run.run(
              (er) =>
                onSet(
                  {
                    max: Number(max),
                    withdrawnCounts: withdrawn,
                    source: source.trim(),
                    checkedAt: new Date().toISOString(),
                  },
                  er,
                ),
              () => setSetting(false),
            )
          }
        >
          {limit ? "Change the limit" : "Set the limit"}
        </button>
      </div>
      ) : null}
      <VaultNotes
        label="Applying entity"
        single
        notes={entity ? [entity] : []}
        onAdd={(note, done) => run.run((er) => onEntity(note, er), done)}
        onRemove={() => run.run((er) => onEntity(null, er))}
      />
      <ErrorLine message={run.error} />
    </Section>
  );
}
