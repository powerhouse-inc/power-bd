import type { RouterHistory } from "@tanstack/react-router";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef } from "react";
import { backOf } from "../phone/back.js";

/** Connect's history; missing only where the app is drawn without Connect around it. */
const useHistory = (): RouterHistory | undefined =>
  (useRouter({ warn: false }) as { history: RouterHistory } | null)?.history;

/**
 * Calls `onMove` when Back or Forward led to another address. An open drawer
 * has an entry of its own with the page's address, so that Back closes it:
 * a step out of that one moves nothing, and a record just asked for stays.
 */
export function useSteps(onMove: () => void): void {
  const history = useHistory();
  const move = useRef(onMove);
  useLayoutEffect(() => {
    move.current = onMove;
  });
  useEffect(() => {
    let address = history?.location.href;
    let stayed = false;
    // Connect's router hears of a step before the app's own listener does.
    const unsubscribe = history?.subscribe(({ location, action }) => {
      if (action.type !== "PUSH" && action.type !== "REPLACE")
        stayed = location.href === address;
      address = location.href;
    });
    const onPop = () => {
      const moved = !stayed;
      stayed = false;
      if (moved) move.current();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      unsubscribe?.();
      window.removeEventListener("popstate", onPop);
    };
  }, [history]);
}

/**
 * Closes the drawer, then goes on. Its entry in the history leaves first:
 * otherwise Back would lead to the place somebody just left twice.
 */
export function useLeaveDrawer(): (then: () => void) => void {
  const history = useHistory();
  return (then) => (history ? backOf(history).clear(then) : then());
}
