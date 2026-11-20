import { describe, expect, it } from "vitest";
import { isSidebarShortcut, railLabel, readSidebar, SIDEBAR_KEY, sidebarToggleLabel, writeSidebar } from "./index.js";

const store = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
};
const refusing = {
  getItem: (): string | null => {
    throw new Error("denied");
  },
  setItem: (): void => {
    throw new Error("denied");
  },
};

describe("the sidebar", () => {
  it("opens expanded until someone collapses it, and remembers the choice", () => {
    const s = store();
    expect(readSidebar(s)).toBe("open");
    writeSidebar(s, "rail");
    expect(s.m.get(SIDEBAR_KEY)).toBe("rail");
    expect(readSidebar(s)).toBe("rail");
    writeSidebar(s, "open");
    expect(readSidebar(s)).toBe("open");
  });

  it("still works where storage is missing or refused", () => {
    expect(readSidebar(undefined)).toBe("open");
    expect(readSidebar(refusing)).toBe("open");
    expect(() => writeSidebar(refusing, "rail")).not.toThrow();
    expect(() => writeSidebar(undefined, "rail")).not.toThrow();
  });

  it("toggles on ⌘\\ or Ctrl+\\ only", () => {
    expect(isSidebarShortcut({ key: "\\", metaKey: true, ctrlKey: false })).toBe(true);
    expect(isSidebarShortcut({ key: "\\", metaKey: false, ctrlKey: true })).toBe(true);
    expect(isSidebarShortcut({ key: "\\", metaKey: false, ctrlKey: false })).toBe(false);
    expect(isSidebarShortcut({ key: "\\", metaKey: false, ctrlKey: true, altKey: true })).toBe(false);
    expect(isSidebarShortcut({ key: "k", metaKey: true, ctrlKey: false })).toBe(false);
  });

  it("names the toggle by what it does, and each place in the rail with its count", () => {
    expect(sidebarToggleLabel("open")).toBe("Collapse the sidebar");
    expect(sidebarToggleLabel("rail")).toBe("Expand the sidebar");
    expect(railLabel("Leads", 15)).toBe("Leads, 15");
    expect(railLabel("Calendar", undefined)).toBe("Calendar");
  });
});
