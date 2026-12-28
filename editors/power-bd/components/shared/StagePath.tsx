import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * The stages of a record, one step each. On a phone they don't all fit and the
 * path scrolls sideways, so it moves to the stage the record is at.
 */
export function StagePath({
  at,
  children,
}: {
  at: string;
  children: ReactNode;
}) {
  const path = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    const reached = path.current?.querySelectorAll(".is-done, .is-current");
    const step = reached?.[reached.length - 1];
    if (!path.current || !step) return;
    const all = path.current.getBoundingClientRect();
    const one = step.getBoundingClientRect();
    path.current.scrollLeft +=
      one.left + one.width / 2 - (all.left + all.width / 2);
  }, [at]);
  return (
    <ol ref={path} className="pb-path pb-mt-6 pb-mb-8">
      {children}
    </ol>
  );
}
