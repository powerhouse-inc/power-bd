import { describe, expect, it } from "vitest";
import { fullViewLabel, fullViewUrl, isFullView } from "./index.js";

describe("full view", () => {
  it("is on when the address carries the mark Connect reads", () => {
    expect(isFullView("?embed=1")).toBe(true);
    expect(isFullView("?a=b&embed")).toBe(true);
    for (const off of ["", "?embed=0", "?embed=false", "?embedded=1"]) expect(isFullView(off)).toBe(false);
  });

  it("turns on and off in the address and keeps the rest of it", () => {
    const here = "https://bd.example/d/space/record?x=1#funding";
    expect(fullViewUrl(here, true)).toBe("https://bd.example/d/space/record?x=1&embed=1#funding");
    expect(fullViewUrl("https://bd.example/d/space?embed=1&x=1#leads", false)).toBe("https://bd.example/d/space?x=1#leads");
    expect(fullViewUrl(fullViewUrl(here, true), true)).toBe(fullViewUrl(here, true));
    expect(fullViewUrl(here, false)).toBe(here);
  });

  it("names the button by what it does", () => {
    expect(fullViewLabel(false)).toBe("Full view: hide Connect's menu");
    expect(fullViewLabel(true)).toBe("Show Connect's menu again");
  });
});
