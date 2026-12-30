/**
 * What a person is told when the server of a space refused a change or did not
 * answer. The client puts the whole request into its messages, and a lost
 * connection says "Failed to fetch".
 */
import { VIEW_ONLY } from "../access/access.js";

interface Answer {
  status?: number;
  errors?: { message?: string; extensions?: { code?: string } }[];
}
const answerOf = (error: unknown) =>
  (error as { response?: Answer } | undefined)?.response;

/** Whether the server never answered, so asking it something else is no use. */
export function isNoAnswer(error: unknown): boolean {
  const answer = answerOf(error);
  if (answer) return !answer.errors?.length && (answer.status ?? 0) >= 500;
  const { name, message } = (error ?? {}) as Partial<Error>;
  return (
    name === "AbortError" ||
    name === "TimeoutError" ||
    /fetch|load failed|network|timed? ?out|could not be reached/i.test(
      message ?? "",
    )
  );
}

export const NO_CONNECTION =
  "No connection to the server, so this was not saved. Try again when you are back online.";
const SIGNED_OUT =
  "You are signed out, so this was not saved. Sign in and try again.";

/** The error in plain words; one that is plain already stays as it is. */
export function plainError(error: unknown): Error {
  if (isNoAnswer(error)) return new Error(NO_CONNECTION);
  const answer = answerOf(error);
  if (!answer) return error instanceof Error ? error : new Error(String(error));
  const first = answer.errors?.at(0);
  const code = first?.extensions?.code;
  if (answer.status === 401 || code === "UNAUTHENTICATED")
    return new Error(SIGNED_OUT);
  if (answer.status === 403 || code === "FORBIDDEN")
    return new Error(VIEW_ONLY);
  return new Error(first?.message ?? "The server did not accept this change.");
}
