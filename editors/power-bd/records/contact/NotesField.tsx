import { useTyped } from "../../components/shared/useTyped.js";

export function NotesField({
  value,
  onCommit,
}: {
  value: string;
  onCommit: (v: string) => void;
}) {
  const typed = useTyped(value);
  return (
    <textarea
      className="pb-textarea pb-textarea--short"
      rows={2}
      aria-label="Notes"
      placeholder="What the team should know about them"
      value={typed.draft}
      onChange={(e) => typed.type(e.target.value)}
      onBlur={() => {
        if (typed.draft === value) return typed.reset();
        typed.sent(typed.draft);
        onCommit(typed.draft);
      }}
    />
  );
}
