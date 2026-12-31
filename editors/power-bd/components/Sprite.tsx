import { spriteMarkup } from "../../../design-system/icons.js";
import "../kit/design.js";

/**
 * One object for good: React writes the markup anew whenever it gets another
 * one, and then the browser makes every icon on the page again.
 */
const MARKUP = { __html: spriteMarkup() };

/** The design system's icon sprite. Insert once, inside `.pb-root`. */
export function Sprite() {
  return <span dangerouslySetInnerHTML={MARKUP} />;
}
