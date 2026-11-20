import { describe, expect, it } from "vitest";
import { sourceView } from "./source.js";

describe("how a source is shown", () => {
  it("shows a web address as a short link to the full address", () => {
    expect(sourceView(" https://www.larkspur.example/grants/ ")).toEqual({
      text: "larkspur.example/grants",
      href: "https://www.larkspur.example/grants/",
    });
  });

  it("cuts a long address and keeps the full one behind the link", () => {
    const long = `https://larkspur.example/${"a".repeat(80)}?round=2#rules`;
    const view = sourceView(long);
    expect(view.text).toHaveLength(48);
    expect(view.text.endsWith("…")).toBe(true);
    expect(view.href).toBe(long);
  });

  it("shows anything else as written, never as a link", () => {
    expect(sourceView("Call guide, section 3")).toEqual({ text: "Call guide, section 3", href: null });
    expect(sourceView("javascript:alert(1)").href).toBeNull();
    expect(sourceView("see https://larkspur.example and the guide").href).toBeNull();
    expect(sourceView("https://exa mple").href).toBeNull();
    expect(sourceView("http://[bad").href).toBeNull();
  });
});
