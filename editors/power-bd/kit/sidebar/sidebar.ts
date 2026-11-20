/** Where the sidebar's state is kept between visits, per browser. */
export const SIDEBAR_KEY = "power-bd:sidebar";

export type SidebarState = "open" | "rail";

/** The state last chosen in this browser; open when nothing was chosen or storage can't be read. */
export function readSidebar(storage: Pick<Storage, "getItem"> | undefined): SidebarState {
  try {
    return storage?.getItem(SIDEBAR_KEY) === "rail" ? "rail" : "open";
  } catch {
    return "open";
  }
}

/** Keeps the choice for the next visit; a browser that refuses storage simply forgets it. */
export function writeSidebar(storage: Pick<Storage, "setItem"> | undefined, state: SidebarState): void {
  try {
    storage?.setItem(SIDEBAR_KEY, state);
  } catch {
    // Private windows may refuse storage: the sidebar still toggles, it just isn't remembered.
  }
}

/** ⌘\ or Ctrl+\ collapses and expands the sidebar, as in the editors people know. */
export function isSidebarShortcut(e: { key: string; metaKey: boolean; ctrlKey: boolean; altKey?: boolean }): boolean {
  return (e.metaKey || e.ctrlKey) && !e.altKey && e.key === "\\";
}

/** The toggle's words: what pressing it does. */
export const sidebarToggleLabel = (state: SidebarState): string =>
  state === "rail" ? "Expand the sidebar" : "Collapse the sidebar";

/** A place's name in the rail, where only its icon shows: "Leads, 15 open". */
export function railLabel(label: string, count: number | undefined): string {
  return count === undefined ? label : `${label}, ${count}`;
}
