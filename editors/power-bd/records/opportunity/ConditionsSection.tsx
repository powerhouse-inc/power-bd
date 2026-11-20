import { SourceText } from "./SourceText.js";
import type {
  AddConditionInput,
  ConditionKind,
  ConditionState,
} from "document-models/opportunity";
import { generateId } from "document-model";
import { useState, type CSSProperties } from "react";
import { VOCABULARY } from "../../../../design-system/vocabulary.js";
import { Icon } from "../../components/Icon.js";
import { VaultNoteChip } from "../../components/vault/VaultNoteLink.js";
import {
  ErrorLine,
  fmtDayIn,
  Section,
  useRun,
  type OnErrors,
} from "../../components/shared/relationship/common.js";
import { enumValue } from "../../kit/enums.js";
import {
  CONDITION_KINDS,
  CONDITION_STATES,
  conditionSummary,
} from "../../kit/funding/index.js";
import type { DecisionChoice } from "./types.js";

const KIND_VALUES = CONDITION_KINDS.map(([value]) => value);

/** The ring's fill is data, so it is the one inline style: a custom property. */
const ringStyle = (
  percent: number,
): CSSProperties & Record<"--pb-ring", number> => ({ "--pb-ring": percent });

export type Cond = {
  id: string;
  kind: ConditionKind;
  text: string;
  state: ConditionState;
  decisionIds: readonly string[];
  factNotes: readonly { id: string; title: string }[];
  source: string;
  checkedAt: string;
};

/** "Can we apply?": every condition with its state, source and checked day. */
export function ConditionsSection({
  items,
  ourZone,
  decisions,
  onOpenDecision,
  onAdd,
  onMark,
  onRemove,
  onDecisions,
}: {
  ourZone: string;
  items: readonly Cond[];
  decisions: readonly DecisionChoice[];
  onOpenDecision: (id: string) => void;
  onAdd: (c: AddConditionInput, e: OnErrors) => void;
  onMark: (
    id: string,
    state: ConditionState,
    checkedAt: string,
    e: OnErrors,
  ) => void;
  onRemove: (id: string, e: OnErrors) => void;
  onDecisions: (id: string, decisionIds: string[], e: OnErrors) => void;
}) {
  const sum = conditionSummary(items);
  const run = useRun();
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<ConditionKind>("ELIGIBILITY");
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [decisionId, setDecisionId] = useState("");
  const question = (id: string) =>
    decisions.find((d) => d.id === id)?.question || "A company decision";
  const closedAs = (id: string) => decisions.find((d) => d.id === id)?.closedAs;
  return (
    <Section
      title="Can we apply?"
      action={
        <>
          {items.length > 0 ? (
            <span className="pb-readiness pb-mr-8">
              <svg
                className={`pb-ring pb-ring--sm${sum.met === sum.total ? "" : " pb-ring--warn"}`}
                viewBox="0 0 36 36"
                style={ringStyle(sum.percent)}
                aria-hidden="true"
              >
                <circle className="pb-ring__track" cx="18" cy="18" r="15" />
                <circle className="pb-ring__value" cx="18" cy="18" r="15" />
              </svg>
              <span className="pb-small">
                <strong>
                  {sum.met} of {sum.total} conditions met
                </strong>
                {sum.waiting > 0 ? (
                  <span className="pb-muted">
                    {" "}
                    · {sum.waiting} wait on a decision
                  </span>
                ) : null}
              </span>
            </span>
          ) : null}
          <button
            className="pb-btn pb-btn--ghost pb-btn--sm"
            onClick={() => setAdding(!adding)}
          >
            <Icon name="plus" />
            Add
          </button>
        </>
      }
    >
      {items.length === 0 ? (
        <p className="pb-faint pb-small">
          No conditions yet. List who may apply and what the funder asks.
        </p>
      ) : (
        <ul className="pb-conds">
          {items.map((c) => {
            const st = VOCABULARY.conditionState.find(
              (t) => t.value === c.state,
            );
            const offered = decisions.filter(
              (d) => d.open && !c.decisionIds.includes(d.id),
            );
            const canAdd = offered.length > 0;
            return (
              <li key={c.id} className="pb-cond">
                <span className={`pb-tag pb-tag--${st?.tone} pb-tag--pick`}>
                  <select
                    className="pb-tag__select"
                    aria-label={`State of: ${c.text}`}
                    value={c.state}
                    onChange={(e) => {
                      const state = enumValue(CONDITION_STATES, e.target.value);
                      if (!state) return;
                      run.run((er) =>
                        onMark(c.id, state, new Date().toISOString(), er),
                      );
                    }}
                  >
                    {VOCABULARY.conditionState.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevron-down" />
                </span>
                <div className="pb-cond__main">
                  <p className="pb-cond__text">{c.text}</p>
                  <p className="pb-cond__meta">
                    {CONDITION_KINDS.find(([value]) => value === c.kind)?.[1]}
                    {" · "}
                    <SourceText source={c.source} />
                    {" · checked "}
                    {fmtDayIn(c.checkedAt, ourZone)}
                  </p>
                  {c.decisionIds.length + c.factNotes.length > 0 || canAdd ? (
                    <div className="pb-cond__relies">
                      {c.decisionIds.length + c.factNotes.length > 0 ? (
                        <span className="pb-cond__label">Relies on</span>
                      ) : null}
                      {c.decisionIds.map((id) => (
                        <span key={id} className="pb-ref">
                          <Icon name="decisions" />
                          <button
                            className="pb-link pb-ref__title"
                            onClick={() => onOpenDecision(id)}
                          >
                            {question(id)}
                          </button>
                          {closedAs(id) ? (
                            <span className="pb-ref__kind">{closedAs(id)}</span>
                          ) : null}
                          <button
                            className="pb-btn pb-btn--ghost pb-btn--sm pb-btn--icon"
                            aria-label={`Stop waiting on: ${question(id)}`}
                            onClick={() =>
                              run.run((er) =>
                                onDecisions(
                                  c.id,
                                  c.decisionIds.filter((d) => d !== id),
                                  er,
                                ),
                              )
                            }
                          >
                            <Icon name="close" />
                          </button>
                        </span>
                      ))}
                      {c.factNotes.map((n) => (
                        <VaultNoteChip key={n.id} note={n} />
                      ))}
                      {canAdd ? (
                        <select
                          className="pb-select pb-select--inline pb-select--quiet"
                          aria-label={`Add a decision to: ${c.text}`}
                          value=""
                          onChange={(e) =>
                            e.target.value
                              ? run.run((er) =>
                                  onDecisions(
                                    c.id,
                                    [...c.decisionIds, e.target.value],
                                    er,
                                  ),
                                )
                              : undefined
                          }
                        >
                          <option value="">
                            {c.decisionIds.length > 0
                              ? "Add another decision"
                              : "Relies on a decision…"}
                          </option>
                          {offered.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.question || "A company decision"}
                              </option>
                            ))}
                        </select>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                <button
                  className="pb-btn pb-btn--ghost pb-btn--sm pb-btn--icon pb-cond__remove"
                  aria-label={`Remove condition: ${c.text}`}
                  onClick={() => run.run((er) => onRemove(c.id, er))}
                >
                  <Icon name="trash" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <ErrorLine message={run.error} />
      {adding ? (
        <div className="pb-row pb-wrap pb-mt-8">
          <select
            className="pb-select pb-select--inline"
            aria-label="Kind of condition"
            value={kind}
            onChange={(e) =>
              setKind(enumValue(KIND_VALUES, e.target.value) ?? kind)
            }
          >
            {CONDITION_KINDS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <input
            className="pb-input pb-flex-1 pb-minw-220"
            placeholder="What the funder requires"
            aria-label="Condition"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <input
            className="pb-input pb-minw-200"
            placeholder="Where it says so"
            aria-label="Source"
            value={source}
            onChange={(e) => setSource(e.target.value)}
          />
          <select
            className="pb-select pb-select--inline"
            aria-label="Waits on decision"
            value={decisionId}
            onChange={(e) => setDecisionId(e.target.value)}
          >
            <option value="">Waits on no decision</option>
            {decisions
              .filter((d) => d.open)
              .map((d) => (
                <option key={d.id} value={d.id}>
                  {d.question || "A company decision"}
                </option>
              ))}
          </select>
          <button
            className="pb-btn pb-btn--sm"
            disabled={!text.trim() || !source.trim()}
            onClick={() =>
              run.run(
                (er) => {
                  onAdd(
                    {
                      id: generateId(),
                      kind,
                      text: text.trim(),
                      state: decisionId ? "WAITING_ON_DECISION" : "UNKNOWN",
                      decisionIds: decisionId ? [decisionId] : [],
                      source: source.trim(),
                      checkedAt: new Date().toISOString(),
                    },
                    er,
                  );
                },
                () => {
                  setText("");
                  setSource("");
                  setDecisionId("");
                },
              )
            }
          >
            Add condition
          </button>
        </div>
      ) : null}
    </Section>
  );
}
