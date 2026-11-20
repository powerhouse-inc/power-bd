import { useSyncExternalStore } from "react";

/** The width under which the app lays out for a phone: the sidebar becomes a drawer. The same as the design system's small-screen rules. */
export const NARROW = "(max-width: 760px)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Whether the window is phone-sized now. */
export function useNarrow(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(NARROW).matches, () => false);
}
