import { useTyped } from "./useTyped.js";

/**
 * An input in a property row (`.pb-props`): saves where it is edited, on
 * leaving it or on Enter; Escape puts the saved value back. What is refused
 * stays in the input. The key of the row is its label, so the input is named
 * by `label` for screen readers.
 */
export function PropInput({
  label,
  value,
  onCommit,
  placeholder = "Not set",
  className = "",
  type,
}: {
  label: string;
  value: string;
  /** Gives back "" when it does not take an empty value. */
  onCommit: (value: string) => unknown;
  placeholder?: string;
  className?: string;
  type?: "email" | "tel" | "url";
}) {
  const typed = useTyped(value);
  const commit = () => {
    const text = typed.draft.trim();
    if (text === value) return typed.reset();
    typed.sent(text);
    if (onCommit(text) === "") typed.reset();
  };
  return (
    <input
      className={`pb-input ${className}`.trim()}
      type={type}
      aria-label={label}
      placeholder={placeholder}
      value={typed.draft}
      onChange={(e) => typed.type(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") typed.reset();
      }}
    />
  );
}
