import { isPlain, plainError } from "./plain-error.js";

const ID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{22}";
const NAMED = new RegExp(`^(?!The )(\\w[\\w -]*?) ${ID} (.+)$`, "s");
const ANY_ID = new RegExp(` ?${ID}`, "g");

/** "NextStep" → "next step", "Use case" → "use case" */
const inWords = (name: string) =>
  name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();

/**
 * Why a record refused a change, for the person who made it. A record gives
 * its reason without a full stop, and names what it looked for by its id:
 * "Only a draft can be edited", "NextStep 1b9d6bcd-… not found".
 */
export function plainRefusal(
  reason: string,
  what = "save this change",
): string {
  let text = reason.trim();
  const named = NAMED.exec(text);
  if (named) {
    const [, name, rest] = named;
    const it = `This ${inWords(name)}`;
    text = rest.startsWith("not found")
      ? `${it} is no longer here`
      : rest === "already exists"
        ? `${it} is already here`
        : `${it} ${rest}`;
  }
  text = text.replace(ANY_ID, "");
  const sentence = /[.!?…]$/.test(text) ? text : `${text}.`;
  return isPlain(sentence) ? sentence : plainError(new Error(reason), what);
}
