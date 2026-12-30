import { useState } from "react";
import { stillTyped, type Typed } from "../../kit/live-drive/typed.js";

/** What a field that saves where it is edited shows: the typed text until the record has it, else the saved value. */
export function useTyped(saved: string) {
  const [typed, setTyped] = useState<Typed>();
  return {
    draft: stillTyped(typed, saved) ?? saved,
    type: (text: string) => setTyped({ text }),
    /** The text was sent to be saved. */
    sent: (text: string) => setTyped({ text, sentOver: saved }),
    /** Shows the saved value again. */
    reset: () => setTyped(undefined),
  };
}
