import { sourceView } from "../../kit/funding/index.js";

/** Where a funder says so: a web address as a short link that opens it, anything else as written. */
export function SourceText({ source }: { source: string }) {
  const view = sourceView(source);
  return view.href ? (
    <a
      className="pb-link"
      href={view.href}
      target="_blank"
      rel="noreferrer"
      title={view.href}
    >
      {view.text}
    </a>
  ) : (
    <>{view.text}</>
  )
}
