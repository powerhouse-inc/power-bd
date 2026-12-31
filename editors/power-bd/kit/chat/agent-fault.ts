import { plainError } from "../plain-words/plain-error.js";

/** What the agent's service and OpenRouter say, and what a person can do about it. */
const SAID: readonly (readonly [RegExp, string])[] = [
  [
    /did not accept this key/i,
    "OpenRouter didn't accept this key. Check it and try again.",
  ],
  [
    /no auth credentials found|^user not found/i,
    "OpenRouter doesn't accept this key any more. Replace it in Set-up.",
  ],
  [/no OpenRouter key yet/i, "The agent has no key yet. Add one in Set-up."],
  [/no demo key/i, "There is no included key any more. Add your own."],
  [
    /AI provider (could not be reached|answered HTTP 5)/i,
    "We couldn't reach OpenRouter. Please try again in a moment.",
  ],
  [/workflow runtime/i, "The agent isn't available here yet."],
  [/this host's admins/i, "Only admins can use the agent here."],
];

const textOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

/** Why the agent, or its key, didn't do what the person asked for. */
export function agentFault(error: unknown, what: string): string {
  const said = SAID.find(([pattern]) => pattern.test(textOf(error)))?.[1];
  if (!said) return plainError(error, what);
  console.error(`Couldn't ${what}:`, error);
  return said;
}
