import type { MarketAction } from "document-models/market";
import { useState } from "react";
import type { OnErrors } from "../../components/shared/relationship/common.js";
import { useTyped } from "../../components/shared/useTyped.js";

/** Sends one market action; the reducer's message goes to `onErrors`. */
export type Send = (action: MarketAction, onErrors: OnErrors) => void;

/** The parts of the market's map a peek can show. */
export type Selected = { kind: "player"; id: string } | { kind: "us" } | null;

/**
 * A number edited where it is shown: saved on leaving the field or on Enter,
 * cleared (not counted) when emptied. Escape puts the stored value back.
 */
export function NumberCell({
  label,
  value,
  integer,
  disabled,
  onCommit,
}: {
  label: string;
  value: number | null | undefined;
  integer?: boolean;
  disabled?: boolean;
  onCommit: (value: number | null) => void;
}) {
  const stored = value == null ? "" : String(value);
  const typed = useTyped(stored);
  const [invalid, setInvalid] = useState(false);
  const reset = () => {
    typed.reset();
    setInvalid(false);
  };
  const commit = () => {
    const text = typed.draft.trim().replace(/[\s,]/g, "");
    if (text === stored) return reset();
    const n = text === "" ? null : Number(text);
    const ok =
      n === null || (Number.isFinite(n) && (!integer || Number.isInteger(n)));
    setInvalid(!ok);
    if (!ok) return;
    typed.sent(text);
    onCommit(n);
  };
  return (
    <input
      className={`pb-input pb-input--number${invalid ? " is-invalid" : ""}`}
      aria-label={label}
      aria-invalid={invalid || undefined}
      inputMode={integer ? "numeric" : "decimal"}
      placeholder="Not counted"
      value={typed.draft}
      disabled={disabled}
      title={invalid ? (integer ? "A whole number" : "A number") : undefined}
      onChange={(e) => typed.type(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") reset();
      }}
    />
  );
}
