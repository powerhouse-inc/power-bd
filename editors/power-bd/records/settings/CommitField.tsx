import { useTyped } from "../../components/shared/useTyped.js";

/** A labelled input that saves where it is edited: on leaving it, or on Enter. */
export function CommitField({
  label,
  value,
  onCommit,
  error,
  help,
  suffix,
  inputMode,
  mono,
}: {
  label: string;
  value: string;
  /** Gives back "" when it does not take an empty value. */
  onCommit: (value: string) => unknown;
  error?: string;
  help?: string;
  suffix?: string;
  inputMode?: "numeric";
  mono?: boolean;
}) {
  const typed = useTyped(value);
  const commit = () => {
    const text = typed.draft.trim();
    if (text === value) return typed.reset();
    typed.sent(text);
    if (onCommit(text) === "") typed.reset();
  };
  return (
    <label className="pb-field">
      <span className="pb-field__label">{label}</span>
      <span className="pb-flex pb-flex--center pb-gap-8">
        <input
          className={`pb-input${error ? " is-invalid" : ""}${mono ? " pb-mono" : ""}${suffix ? " pb-maxw-160" : ""}`}
          value={typed.draft}
          inputMode={inputMode}
          aria-invalid={error ? true : undefined}
          onChange={(e) => typed.type(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") typed.reset();
          }}
        />
        {suffix && <span className="pb-muted pb-small">{suffix}</span>}
      </span>
      {help && !error && <span className="pb-field__help">{help}</span>}
      {error && <span className="pb-field__error">{error}</span>}
    </label>
  );
}
