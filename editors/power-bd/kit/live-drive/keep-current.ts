/**
 * Keeps a server drive's live copy current while minimizing load on a shared
 * Switchboard:
 * - While the tab is visible, listens to the change feed. Each time the feed
 *   is up again after it was lost (a dropped network, a server restart), the
 *   copy catches up: nobody told of what changed meanwhile.
 * - A slow safety net checks as well, sooner while the last read failed.
 * - When the tab stays hidden past a short grace window, closes the change feed
 *   and stops checking so background tabs cost the server nothing; returning to
 *   the tab reconnects and catches up once.
 * - Brief tab switches inside the grace window keep the feed open and trigger
 *   no refresh on return.
 * - The same when the person leaves for another app of Connect and comes back:
 *   nobody listened meanwhile, so the copy that was kept is read again at once.
 */

/** How often the server is checked while visible and the last read failed. */
export const FAILED_MS = 60_000;
/** How often the server is checked while visible and all looks well: for a feed that never comes up. */
export const SAFETY_NET_MS = 5 * 60_000;
/** How long a hidden tab keeps its change feed open before disconnecting. */
export const HIDE_CLOSE_MS = 30_000;
/** How often the visible tab checks whether a scheduled refresh is due. */
export const CHECK_MS = 15_000;

export interface KeepCurrentDeps {
  /** Opens the change feed; `onUp` hears each time it is connected. */
  listen: (onUp: () => void) => () => void;
  refresh: () => void;
  /** Whether the last read failed. */
  failed?: () => boolean;
  /** Whether the copy was read earlier and nothing has kept it current since. */
  left?: boolean;
  visible: () => boolean;
  onVisibility: (listener: () => void) => () => void;
  /** Hears when the network is back. */
  onOnline?: (listener: () => void) => () => void;
  now?: () => number;
  setInterval?: (fn: () => void, ms: number) => unknown;
  clearInterval?: (handle: unknown) => void;
  setTimeout?: (fn: () => void, ms: number) => unknown;
  clearTimeout?: (handle: unknown) => void;
}

export function keepCurrent({
  listen,
  refresh,
  failed = () => false,
  left = false,
  visible,
  onVisibility,
  onOnline = () => () => undefined,
  now = Date.now,
  setInterval: scheduleInterval = (fn, ms) => globalThis.setInterval(fn, ms),
  clearInterval: cancelInterval = (h) =>
    globalThis.clearInterval(h as ReturnType<typeof setInterval>),
  setTimeout: scheduleTimeout = (fn, ms) => globalThis.setTimeout(fn, ms),
  clearTimeout: cancelTimeout = (h) =>
    globalThis.clearTimeout(h as ReturnType<typeof setTimeout>),
}: KeepCurrentDeps): () => void {
  let lastRead = now();
  let stopFeed: (() => void) | undefined;
  let hideTimer: unknown;
  let hiddenAt: number | undefined;
  let pollTimer: unknown;
  let disposed = false;

  const read = () => {
    lastRead = now();
    refresh();
  };

  const openFeed = () => {
    stopFeed?.();
    // Whoever opens the feed reads at that moment; only a later connection missed something.
    let wasUp = false;
    stopFeed = listen(() => {
      if (wasUp) read();
      wasUp = true;
    });
  };

  const closeFeed = () => {
    stopFeed?.();
    stopFeed = undefined;
  };

  const startPoll = () => {
    if (pollTimer !== undefined) return;
    pollTimer = scheduleInterval(() => {
      if (!visible()) return;
      if (now() - lastRead >= (failed() ? FAILED_MS : SAFETY_NET_MS)) read();
    }, CHECK_MS);
  };

  const stopPoll = () => {
    if (pollTimer === undefined) return;
    cancelInterval(pollTimer);
    pollTimer = undefined;
  };

  const cancelHide = () => {
    if (hideTimer === undefined) return;
    cancelTimeout(hideTimer);
    hideTimer = undefined;
  };

  if (visible()) {
    openFeed();
    startPoll();
    if (left) read();
  }

  const stopVisibility = onVisibility(() => {
    if (disposed) return;
    if (visible()) {
      cancelHide();
      startPoll();
      // A sleeping computer runs no timers, so the feed may look open still.
      const slept = hiddenAt !== undefined && now() - hiddenAt >= HIDE_CLOSE_MS;
      hiddenAt = undefined;
      if (!stopFeed || slept) {
        openFeed();
        read();
      }
      return;
    }
    stopPoll();
    hiddenAt ??= now();
    if (stopFeed && hideTimer === undefined) {
      hideTimer = scheduleTimeout(() => {
        hideTimer = undefined;
        closeFeed();
      }, HIDE_CLOSE_MS);
    }
  });

  const stopOnline = onOnline(() => {
    if (disposed) return;
    if (visible()) {
      // The old connection may look open for minutes after the network changed.
      openFeed();
      read();
    } else {
      // Coming back to the tab opens a new one, and catches up.
      cancelHide();
      closeFeed();
    }
  });

  return () => {
    disposed = true;
    cancelHide();
    stopPoll();
    stopVisibility();
    stopOnline();
    closeFeed();
  };
}
