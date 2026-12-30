/**
 * Asking the server how far many documents are in one request, so that only
 * what is newer has to be read whole.
 */
import type { Revisions } from "../live-drive/live-drive.js";

/** One question about these documents, and what goes with it. */
export function revisionsQuery(ids: readonly string[]) {
  const asked = ids.map((_, i) => "$i" + i + ": String!").join(", ");
  const fields = ids
    .map((_, i) => "d" + i + ": document(idOrSlug: $i" + i + ") { ...How }")
    .join(" ");
  return {
    query:
      "query HowFar(" +
      asked +
      ") { " +
      fields +
      " } " +
      "fragment How on DocumentWithChildren " +
      "{ document { revisionsList { scope revision } } }",
    variables: Object.fromEntries(ids.map((id, i) => ["i" + i, id])),
  };
}

type ScopeRevision = { scope: string; revision: number };
type Found = { document?: { revisionsList?: ScopeRevision[] } } | null;

/** The answer, by document; one the server refused or no longer has is left out. Undefined when it gave none. */
export function revisionsFrom(
  ids: readonly string[],
  body: unknown,
): Map<string, Revisions> | undefined {
  const { data } = (body ?? {}) as { data?: Record<string, Found> | null };
  if (!data) return undefined;
  const answers = new Map(Object.entries(data));
  const found = new Map<string, Revisions>();
  ids.forEach((id, i) => {
    const list = answers.get("d" + i)?.document?.revisionsList;
    if (list)
      found.set(id, Object.fromEntries(list.map((r) => [r.scope, r.revision])));
  });
  return found;
}
