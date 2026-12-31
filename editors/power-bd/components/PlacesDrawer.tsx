import {
  useEffect,
  useRef,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import type { Stage } from "../phone/phone-sidebar.js";

/**
 * The places as a drawer over the page, on a phone and in a window as narrow.
 * How it comes and goes is the same in every app (phone/phone-sidebar.ts).
 */
export function PlacesDrawer({
  stage,
  area,
  opener,
  onClose,
  children,
}: {
  stage: NonNullable<Stage>;
  /** Where a swipe back closes it. */
  area: Ref<HTMLDivElement>;
  /** The button that opens it, which gets the focus back. */
  opener: RefObject<HTMLElement | null>;
  onClose: () => void;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const isOpen = stage === "open";
  useEffect(() => {
    if (isOpen) panel.current?.focus({ preventScroll: true });
  }, [isOpen]);
  useEffect(() => {
    const button = opener.current;
    // The drawer has gone by then, and the focus with it.
    return () => {
      if (document.activeElement === document.body)
        button?.focus({ preventScroll: true });
    };
  }, [opener]);
  return (
    <div
      ref={area}
      inert={!isOpen}
      data-app-sidebar={stage}
      className="pb-drawer"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <button
        type="button"
        data-app-dim=""
        tabIndex={-1}
        aria-label="Close the menu"
        onClick={onClose}
      />
      <div
        ref={panel}
        data-app-drawer=""
        tabIndex={-1}
        className="pb-drawer__panel"
      >
        {children}
      </div>
    </div>
  );
}
