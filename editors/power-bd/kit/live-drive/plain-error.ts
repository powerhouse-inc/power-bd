/**
 * What a person is told when the server of a space refused a change or did not
 * answer. The client puts the whole request into its messages, and a lost
 * connection says "Failed to fetch".
 */
import { VIEW_ONLY } from "../access/access.js";
import { plainError as inPlainWords } from "../plain-words/plain-error.js";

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

/** The error in plain words; one that is plain already stays as it is. */
export function plainError(error: unknown, what = "save this change"): Error {
  const answer = answerOf(error);
  const first = answer?.errors?.at(0);
  if (answer?.status === 403 || first?.extensions?.code === "FORBIDDEN")
    return new Error(VIEW_ONLY, { cause: error });
  const said = inPlainWords(
    answer
      ? {
          message: first?.message ?? `Answered ${answer.status}`,
          status: answer.status,
          extensions: first?.extensions,
          cause: error,
        }
      : error,
    what,
  );
  return error instanceof Error && error.message === said
    ? error
    : new Error(said, { cause: error });
}
