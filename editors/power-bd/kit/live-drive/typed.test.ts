import { describe, expect, it } from "vitest";
import { stillTyped } from "./typed.js";

describe("the text in a field that saves on leaving it", () => {
  it("is the saved one until somebody types", () => {
    expect(stillTyped(undefined, "Acme")).toBeUndefined();
  });

  it("stays while it is typed, also when somebody else saves the field", () => {
    expect(stillTyped({ text: "Acme G" }, "Acme")).toBe("Acme G");
    expect(stillTyped({ text: "Acme G" }, "Other")).toBe("Acme G");
  });

  it("stays after it was sent, and for good when it is refused", () => {
    expect(stillTyped({ text: "Acme GmbH", sentOver: "Acme" }, "Acme")).toBe(
      "Acme GmbH",
    );
  });

  it("gives way to what the record says once it was saved", () => {
    const sent = { text: "Acme GmbH ", sentOver: "Acme" };
    expect(stillTyped(sent, "Acme GmbH")).toBeUndefined();
  });
});
