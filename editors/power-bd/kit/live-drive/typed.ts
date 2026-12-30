/**
 * The text in a field that saves where it is edited. What somebody typed stays
 * until the record says something new: a refused change leaves it in the
 * field, to be tried again.
 */
export interface Typed {
  text: string;
  /** The saved value the text was sent to replace; not sent yet when absent. */
  sentOver?: string;
}

/** The typed text still to be shown, if any, beside this saved value. */
export function stillTyped(
  typed: Typed | undefined,
  saved: string,
): string | undefined {
  const isAnswered = typed?.sentOver !== undefined && typed.sentOver !== saved;
  return isAnswered ? undefined : typed?.text;
}
