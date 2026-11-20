import { sourceView } from "../funding/source.js";
import type { DocBlock, ProsePart, Span, TableRow } from "../proposal-render/blocks.js";
import type { SharedRecord } from "./snapshot.js";

/** Every value is written through this: nothing a person typed reaches the page as markup. */
export const esc = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

const SAFE_LINK = /^(https?:\/\/|mailto:)/i;
const link = (href: string, text: string) => `<a href="${esc(href)}" rel="noreferrer noopener">${esc(text)}</a>`;

function span(s: Span): string {
  let html = esc(s.text);
  if (s.code) html = `<code>${html}</code>`;
  if (s.em) html = `<em>${html}</em>`;
  if (s.strong) html = `<strong>${html}</strong>`;
  return s.href && SAFE_LINK.test(s.href) ? `<a href="${esc(s.href)}" rel="noreferrer noopener">${html}</a>` : html;
}
const spans = (list: readonly Span[]) => list.map(span).join("");

/** A plain value: a web address becomes a short link that opens it, anything else is shown as written. */
function value(text: string): string {
  const view = sourceView(text);
  return view.href ? link(view.href, view.text) : esc(text);
}

function prosePart(p: ProsePart): string {
  if (p.kind === "paragraph") return `<p>${spans(p.spans)}</p>`;
  if (p.kind === "heading") return `<h${p.level}>${spans(p.spans)}</h${p.level}>`;
  const tag = p.ordered ? "ol" : "ul";
  return `<${tag}>${p.items.map((i) => `<li>${spans(i)}</li>`).join("")}</${tag}>`;
}

/** A column of amounts is set to the right; one of dates or codes is kept on one line. */
const cellClass = (i: number, numeric: readonly number[], codes: readonly number[]) =>
  numeric.includes(i) ? ' class="num"' : codes.includes(i) ? ' class="code"' : "";

function row(r: TableRow, numeric: readonly number[], codes: readonly number[]): string {
  const cells = r.cells.map((c, i) => `<td${cellClass(i, numeric, codes)}>${value(c)}</td>`).join("");
  return `<tr${r.role ? ` class="${r.role}"` : ""}>${cells}</tr>`;
}

function block(b: DocBlock): string {
  switch (b.kind) {
    case "title":
      return `<h2>${esc(b.text)}</h2>`;
    case "fields":
      return b.rows.length === 0
        ? ""
        : `<dl>${b.rows.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${r.value === null ? "&nbsp;" : value(r.value)}</dd></div>`).join("")}</dl>`;
    case "contents":
      return `<nav aria-label="Contents"><ol>${b.items.map((i) => `<li><a href="#s-${esc(i.id)}">${esc(i.title)}</a></li>`).join("")}</ol></nav>`;
    case "heading":
      return `<h${b.level}${b.id ? ` id="s-${esc(b.id)}"` : ""}>${esc(b.text)}</h${b.level}>`;
    case "prose":
      return b.parts.map(prosePart).join("");
    case "paragraph":
      return `<p>${esc(b.text)}</p>`;
    case "list":
      return `<ul>${b.items.map((i) => `<li>${spans(i)}</li>`).join("")}</ul>`;
    case "ticks":
      return `<ul class="ticks">${b.items.map((i) => `<li>${spans(i)}</li>`).join("")}</ul>`;
    case "table":
      return `<div class="scroll"><table><thead><tr>${b.header.map((h, i) => `<th${cellClass(i, b.numeric, b.codes ?? [])}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => row(r, b.numeric, b.codes ?? [])).join("")}</tbody></table></div>`;
    case "figure":
      return `<p class="quiet">Picture: ${esc(b.caption || "untitled")}. Pictures are not shown on a shared page.</p>`;
  }
}

/** The page's own styles: the design system's light and dark tokens, as a document. */
const STYLE = `
:root{--bg:#ffffff;--subtle:#fafbfb;--text:#343839;--second:#6c7275;--border:#e8e9ea;--strong:#d7d8d9;--link:#1a73d0;--tag:#eaecee;--tag-text:#3a3f44}
@media (prefers-color-scheme: dark){:root{--bg:#0e0e0d;--subtle:#121314;--text:#f3f5f7;--second:#9ea0a1;--border:#24272c;--strong:#3a3f47;--link:#329dff;--tag:#2a2d33;--tag-text:#d5d9de}}
*{box-sizing:border-box}
html{background:var(--bg);color:var(--text);font:15px/1.55 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-text-size-adjust:100%}
body{margin:0 auto;max-width:820px;padding:28px 24px 64px;overflow-wrap:break-word}
header{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:baseline;padding-bottom:14px;border-bottom:1px solid var(--border);color:var(--second);font-size:13px}
header strong{color:var(--text);font-weight:600}
h1{margin:26px 0 6px;font-size:30px;line-height:1.2;letter-spacing:-0.01em}
h2{margin:34px 0 8px;font-size:19px}
h3{margin:22px 0 6px;font-size:16px}
h4{margin:18px 0 4px;font-size:15px}
p{margin:0 0 10px;max-width:72ch}
a{color:var(--link);text-underline-offset:3px}
.tag{display:inline-block;padding:1px 8px;border-radius:4px;background:var(--tag);color:var(--tag-text);font-size:12px;font-weight:500}
dl{display:grid;gap:1px;margin:14px 0 0}
dl div{display:grid;grid-template-columns:170px minmax(0,1fr);gap:12px;padding:5px 0}
dt{color:var(--second)}
dd{margin:0}
.scroll{overflow-x:auto;margin:6px 0 10px}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{padding:7px 10px 7px 0;border-bottom:1px solid var(--border);text-align:left;vertical-align:top}
th{color:var(--second);font-weight:400;white-space:nowrap;border-top:1px solid var(--border)}
.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.code{white-space:nowrap}
tr.group td,tr.total td{font-weight:600}
ul,ol{margin:0 0 10px;padding-left:22px}
ul.ticks{list-style:"☐  "}
nav ol{color:var(--second)}
code{font-size:13px}
.quiet{color:var(--second);font-size:13px}
footer{margin-top:44px;padding-top:14px;border-top:1px solid var(--border);color:var(--second);font-size:13px}
@media (max-width:560px){body{padding:20px 16px 48px}h1{font-size:24px}dl div{grid-template-columns:1fr;gap:0}}
@media print{header,footer{color:#555}}
`.trim();

const page = (title: string, body: string) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><meta name="referrer" content="no-referrer"><title>${esc(title)}</title><style>${STYLE}</style></head><body>${body}</body></html>`;

const when = (iso: string, zone: string, withTime: boolean) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" as const } : {}),
    timeZone: zone,
  }).format(new Date(iso));

/** The read-only page an outsider opens: one record, as it is now. */
export function renderSharedPage(input: {
  record: SharedRecord;
  /** The team's space, by name. */
  space: string;
  /** When the record last changed, if known. */
  updatedAt: string | null;
  expiresAt: string;
  zone: string;
}): string {
  const { record, zone } = input;
  const changed = input.updatedAt ? ` Last changed ${when(input.updatedAt, zone, true)} (${esc(zone)}).` : "";
  return page(
    `${record.title} · ${record.kind}`,
    `<header><span>${esc(record.kind)}, shared by <strong>${esc(input.space)}</strong></span></header>` +
      `<h1>${esc(record.title)}</h1>` +
      (record.status ? `<p><span class="tag">${esc(record.status)}</span></p>` : "") +
      record.blocks.map(block).join("") +
      `<footer>This page shows the record as it is now, to read only.${changed} The link works until ${when(input.expiresAt, zone, false)}.</footer>`,
  );
}

/** One page for every link that does not open: stopped, run out or never made. */
export function renderGonePage(): string {
  return page(
    "This link no longer works",
    `<h1>This link no longer works</h1><p>It was stopped, it ran out, or it was never a link. Ask the person who sent it for a new one.</p>`,
  );
}

/** Sent with every answer: nothing is cached, indexed, framed or scripted, and no address leaks to where a link leads. */
export const SHARED_HEADERS: Readonly<Record<string, string>> = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};
