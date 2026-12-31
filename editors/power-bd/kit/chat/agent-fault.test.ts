import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { agentFault } from "./agent-fault.js";

let logged: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => logged.mockRestore());

it.each([
  [
    "OpenRouter did not accept this key (HTTP 400).",
    "OpenRouter didn't accept this key. Check it and try again.",
  ],
  [
    "No auth credentials found",
    "OpenRouter doesn't accept this key any more. Replace it in Set-up.",
  ],
  [
    "The AI provider could not be reached.",
    "We couldn't reach OpenRouter. Please try again in a moment.",
  ],
  [
    "The assistant needs the workflow runtime, which is not running on this host.",
    "The agent isn't available here yet.",
  ],
  [
    "The assistant answered HTTP 502.",
    "We couldn't reach the agent. Please try again in a moment.",
  ],
])("says what a person can do about %s", (said, plain) => {
  expect(agentFault(new Error(said), "reach the agent")).toBe(plain);
  expect(logged).toHaveBeenCalledOnce();
});

it("keeps what OpenRouter says to people", () => {
  const text = "Insufficient credits. Add more on your OpenRouter page.";
  expect(agentFault(text, "finish the answer")).toBe(text);
  expect(logged).not.toHaveBeenCalled();
});
