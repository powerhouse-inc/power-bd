/**
 * Full view: the app without the host's own menu around it. Connect hides its
 * menu when the address carries `?embed=1` and keeps the mark as the person
 * moves around, so full view is that mark on the address.
 */
const MARK = "embed";

/** Whether the address asks for full view, as Connect reads it: any value but "0" and "false". */
export function isFullView(search: string): boolean {
  const value = new URLSearchParams(search).get(MARK);
  return value !== null && value !== "0" && value !== "false";
}

/** The same address with full view on or off; everything else in it stays. */
export function fullViewUrl(href: string, on: boolean): string {
  const url = new URL(href);
  if (on) url.searchParams.set(MARK, "1");
  else url.searchParams.delete(MARK);
  return url.href;
}

/** The button's words: what pressing it does. */
export const fullViewLabel = (on: boolean): string => (on ? "Show Connect's menu again" : "Full view: hide Connect's menu");
