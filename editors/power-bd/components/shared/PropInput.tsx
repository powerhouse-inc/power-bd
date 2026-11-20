import { useState } from "react";

/**
 * An input in a property row (`.pb-props`): saves where it is edited, on
 * leaving it or on Enter; Escape puts the saved value back. The row's key is
 * its label, so the input is named by `label` for screen readers.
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
  onCommit: (value: string) => void;
  placeholder?: string;
  className?: string;
  type?: "email" | "tel" | "url";
}) {
  const [edited, setEdited] = useState<string>();
  const draft = edited ?? value;
  const commit = () => {
    if (draft.trim() !== value) onCommit(draft.trim());
    setEdited(undefined);
  };
  return (
    <input
      className={`pb-input ${className}`.trim()}
      type={type}
      aria-label={label}
      placeholder={placeholder}
      value={draft}
      onChange={(e) => setEdited(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setEdited(undefined);
      }}
    />
  );
}
