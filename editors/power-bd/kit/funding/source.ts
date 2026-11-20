export type SourceView = { text: string; href: string | null };

const MAX = 48;

/**
 * How a source is shown: a web address becomes a short link (no scheme, no
 * "www.", cut after 48 characters) that opens the full address; anything else
 * is shown as written. Only http and https addresses become links.
 */
export function sourceView(source: string): SourceView {
  const written = source.trim();
  if (!/^https?:\/\/\S+$/i.test(written)) return { text: written, href: null };
  let url: URL;
  try {
    url = new URL(written);
  } catch {
    return { text: written, href: null };
  }
  const rest = `${url.pathname}${url.search}${url.hash}`.replace(/\/$/, "");
  const short = `${url.host.replace(/^www\./, "")}${rest}`;
  return {
    text: short.length > MAX ? `${short.slice(0, MAX - 1)}…` : short,
    href: url.href,
  };
}
