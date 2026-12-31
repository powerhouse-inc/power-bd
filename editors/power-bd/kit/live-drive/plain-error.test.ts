import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VIEW_ONLY } from "../access/access.js";
import { isNoAnswer, plainError } from "./plain-error.js";

/** An error as the client of the server throws it: its message is a dump. */
const refused = (status: number, message?: string, code?: string) =>
  Object.assign(new Error("dump of request and response"), {
    response: {
      status,
      errors: message ? [{ message, extensions: { code } }] : undefined,
    },
  });

let logged: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => logged.mockRestore());

describe("what a person is told when a change was not saved", () => {
  it("names a lost connection, in the words of every browser", () => {
    for (const said of [
      "Failed to fetch",
      "Load failed",
      "NetworkError when attempting to fetch resource.",
    ])
      expect(plainError(new TypeError(said)).message).toBe(
        "We couldn't save this change. Check your connection and try again.",
      );
    expect(plainError(refused(502)).message).toBe(
      "We couldn't save this change. Please try again in a moment.",
    );
    expect(
      isNoAnswer(Object.assign(new Error("x"), { name: "AbortError" })),
    ).toBe(true);
  });

  it("says who may change a space, and that somebody is signed out", () => {
    expect(plainError(refused(200, "Forbidden", "FORBIDDEN")).message).toBe(
      VIEW_ONLY,
    );
    expect(plainError(refused(403)).message).toBe(VIEW_ONLY);
    const signedOut = "We couldn't save this change. Please sign in again.";
    expect(plainError(refused(401)).message).toBe(signedOut);
    expect(
      plainError(refused(200, "No token", "UNAUTHENTICATED")).message,
    ).toBe(signedOut);
  });

  it("gives a reason that is written for people without the dump around it", () => {
    expect(
      plainError(refused(200, "This name is taken. Choose another one."))
        .message,
    ).toBe("This name is taken. Choose another one.");
    expect(plainError(refused(500, "Job failed"), "delete this").message).toBe(
      "We couldn't delete this. Please try again.",
    );
    expect(plainError(refused(400)).message).toBe(
      "We couldn't save this change. Please try again.",
    );
  });

  it("leaves an error alone that is plain already", () => {
    const plain = new Error("This space has not loaded yet.");
    expect(plainError(plain)).toBe(plain);
    expect(logged).not.toHaveBeenCalled();
    expect(isNoAnswer(undefined)).toBe(false);
  });

  it("keeps the cause for whoever repairs it", () => {
    const error = refused(500, "Job failed");
    expect(plainError(error).cause).toBe(error);
    expect(logged).toHaveBeenCalledWith(
      "Couldn't save this change:",
      expect.objectContaining({ cause: error }),
    );
  });
});
