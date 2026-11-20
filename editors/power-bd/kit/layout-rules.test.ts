import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The layout rules of design-system/README.md ("Content of any length"),
 * checked against the code: text of any length must never widen a page.
 */
const ROOT = join(import.meta.dirname, "..", "..", "..");
const css = readFileSync(join(ROOT, "design-system", "components.css"), "utf8");

function tsxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? tsxFiles(join(dir, e.name))
      : e.name.endsWith(".tsx")
        ? [join(dir, e.name)]
        : [],
  );
}

/** The declarations of the first rule whose selector is exactly `selector`. */
const rule = (selector: string) =>
  css
    .split("}")
    .map((r) => r.split("{"))
    .find(([s]) =>
      s.split("*/").pop()?.split(",").some((one) => one.trim() === selector),
    )?.[1] ?? "";

describe("content of any length", () => {
  it("puts every table in a wrap that scrolls inside the page", () => {
    const bare: string[] = [];
    for (const file of tsxFiles(join(ROOT, "editors"))) {
      const lines = readFileSync(file, "utf8").split("\n");
      lines.forEach((line, i) => {
        if (!/<table className="pb-table\b/.test(line)) return;
        const before = lines.slice(Math.max(0, i - 3), i).join("\n");
        if (!before.includes("pb-table-wrap")) bare.push(`${file}:${i + 1}`);
      });
    }
    expect(bare).toEqual([]);
  });

  it("keeps the stacking parts to one column that can't grow past its parent", () => {
    for (const part of [".pb-section", ".pb-stack", ".pb-list", ".pb-list__main", ".pb-next__main"])
      expect(rule(part), part).toContain("grid-template-columns: minmax(0, 1fr)");
  });

  it("never squeezes a tag beside long text", () => {
    expect(css).toContain(".pb-tag { flex-shrink: 0; }");
    expect(css).toContain(".pb-page__head--row > .pb-page__title { min-width: 0; }");
  });

  it("breaks long words and holds a select to its container", () => {
    expect(rule(".pb-root")).toContain("overflow-wrap: break-word");
    expect(rule("select.pb-select")).toContain("max-width: 100%");
    expect(rule(".pb-select--inline")).toContain("max-width: min(100%, 320px)");
  });
});
