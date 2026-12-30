import { isMoving } from "../../from-server.js";
import { useSwitchboards } from "@powerhousedao/reactor-browser";
import { useEffect, useState } from "react";

/** Where a drive is kept, as the host's directory places it. */
export type DriveHome =
  /** On a server: `base` is its address. */
  | { kind: "server"; base: string }
  /** Only in this browser. */
  | { kind: "here" }
  /** The directory could not be asked. */
  | { kind: "unknown" };

type Directory = ReturnType<typeof useSwitchboards>;

const KEPT = "power-bd:drive-server:";
/** The server a drive was found on before, kept in this browser. */
function lastServer(driveId: string): string | undefined {
  try {
    return localStorage.getItem(KEPT + driveId) ?? undefined;
  } catch {
    return undefined;
  }
}
function keepServer(driveId: string, base: string) {
  try {
    localStorage.setItem(KEPT + driveId, base);
  } catch {
    /* without it, the next visit asks the directory alone */
  }
}

const MOVING_WAIT_MS = 100;
const MOVING_LOOKS = 100;
/**
 * Asks the directory of the host where a drive is kept. The directory knows a
 * drive by its sync, which is missing when the server could not be reached as
 * the page loaded. Such a drive is not kept here: what this browser holds of
 * it is old, and a change made to that would reach nobody.
 */
export async function placeDrive(
  directory: Directory,
  driveId: string,
  signal?: AbortSignal,
): Promise<DriveHome> {
  if (!directory) return { kind: "unknown" };
  try {
    for (let look = 1; ; look++) {
      const entry = await directory.locate(driveId, signal);
      if (entry) {
        keepServer(driveId, entry.base);
        return { kind: "server", base: entry.base };
      }
      const base = lastServer(driveId);
      if (base) return { kind: "server", base };
      if (!isMoving(driveId)) return { kind: "here" };
      if (look === MOVING_LOOKS || signal?.aborted) return { kind: "unknown" };
      await new Promise((done) => setTimeout(done, MOVING_WAIT_MS));
    }
  } catch {
    return { kind: "unknown" };
  }
}

/** Where this drive is kept, or undefined while it is being looked up. */
export function useDriveHome(
  driveId: string | undefined,
): DriveHome | undefined {
  const directory = useSwitchboards();
  const [found, setFound] = useState<{ driveId: string; home: DriveHome }>();
  useEffect(() => {
    if (!driveId) return;
    const ask = new AbortController();
    void placeDrive(directory, driveId, ask.signal).then((home) => {
      if (!ask.signal.aborted) setFound({ driveId, home });
    });
    return () => ask.abort();
  }, [directory, driveId]);
  return driveId && found?.driveId === driveId ? found.home : undefined;
}

/**
 * The address of the server that holds this drive, as the host's directory
 * places it ("" for the page's own origin when it can't), or undefined while
 * it is being looked up. The same lookup the chat uses for its service.
 */
export function useDriveSwitchboard(
  driveId: string | undefined,
): string | undefined {
  const home = useDriveHome(driveId);
  if (home === undefined) return undefined;
  return home.kind === "server" ? home.base : "";
}
