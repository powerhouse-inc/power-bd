import { describe, expect, it } from "vitest";
import { VIEW_ONLY } from "../access/access.js";
import { isNoAnswer, NO_CONNECTION, plainError } from "./plain-error.js";

/** An error as the client of the server throws it: its message is a dump. */
const refused = (status: number, message?: string, code?: string) =>
  Object.assign(new Error("dump of request and response"), {
    response: {
      status,
      errors: message ? [{ message, extensions: { code } }] : undefined,
    },
  });

describe("what a person is told when a change was not saved", () => {
  it("names a lost connection, in the words of every browser", () => {
    for (const said of [
      "Failed to fetch",
      "Load failed",
      "NetworkError when attempting to fetch resource.",
    ])
      expect(plainError(new TypeError(said)).message).toBe(NO_CONNECTION);
    expect(plainError(refused(502)).message).toBe(NO_CONNECTION);
    expect(
      isNoAnswer(Object.assign(new Error("x"), { name: "AbortError" })),
    ).toBe(true);
  });

  it("says who may change a space, and that somebody is signed out", () => {
    expect(plainError(refused(200, "Forbidden", "FORBIDDEN")).message).toBe(
      VIEW_ONLY,
    );
    expect(plainError(refused(403)).message).toBe(VIEW_ONLY);
    expect(plainError(refused(401)).message).toMatch(/^You are signed out/);
    expect(
      plainError(refused(200, "No token", "UNAUTHENTICATED")).message,
    ).toMatch(/^You are signed out/);
  });

  it("gives the reason of the server without the dump around it", () => {
    expect(plainError(refused(200, "Name required")).message).toBe(
      "Name required",
    );
    expect(plainError(refused(500, "Name required")).message).toBe(
      "Name required",
    );
    expect(plainError(refused(400)).message).toBe(
      "The server did not accept this change.",
    );
  });

  it("leaves an error alone that is plain already", () => {
    const plain = new Error("This space has not loaded yet.");
    expect(plainError(plain)).toBe(plain);
    expect(plainError("odd").message).toBe("odd");
    expect(isNoAnswer(undefined)).toBe(false);
  });
});
