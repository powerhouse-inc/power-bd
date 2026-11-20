import { useState } from "react";

export function NotesField({
  value,
  onCommit,
}: {
  value: string;
  onCommit: (v: string) => void;
}) {
  const [edited, setEdited] = useState<string>();
  return (
    <textarea
      className="pb-textarea pb-textarea--short"
      rows={2}
      aria-label="Notes"
      placeholder="What the team should know about them"
      value={edited ?? value}
      onChange={(e) => setEdited(e.target.value)}
      onBlur={() => {
        if (edited !== undefined && edited !== value) onCommit(edited);
        setEdited(undefined);
      }}
    />
  );
}
