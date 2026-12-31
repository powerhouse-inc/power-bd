import type { ScopedRouteHandle, Subgraph } from "@powerhousedao/reactor-api";
import {
  answerShared,
  sharedFormat,
  sharedHeaders,
  sharedPeriod,
  SHARED_PATH,
  type ServedDocument,
} from "../../editors/power-bd/kit/share/index.js";

/** The public page's path under the package's routes: the drive, then the link's secret. */
export const SHARED_ROUTE = `${SHARED_PATH}/:drive/:secret`;

/**
 * Registers the one public route and returns its handle, for the subgraph to
 * dispose. Whoever calls needs no account: the secret is the key.
 */
export function registerSharedRoute(
  http: Subgraph["http"],
  read: (id: string) => Promise<unknown>,
  readMany: (ids: readonly string[]) => Promise<readonly unknown[]>,
  isChildOf: (driveId: string, id: string) => Promise<boolean>,
  childrenOf: (driveId: string) => Promise<ReadonlySet<string>>,
): ScopedRouteHandle {
  return http.get(SHARED_ROUTE, { auth: "public" }, async (request, ctx) => {
    const answer = await answerShared(
      {
        get: async (id) => (await read(id)) as ServedDocument | undefined,
        getMany: async (ids) =>
          (await readMany(ids)) as (ServedDocument | null | undefined)[],
        isChildOf,
        childrenOf,
      },
      ctx.params.drive ?? "",
      ctx.params.secret ?? "",
      new Date().toISOString(),
      // "?format=md" gives the record as Markdown, "?format=ai" adds the lines an AI needs first.
      sharedFormat(new URL(request.url).searchParams.get("format")),
      // A shared report has three periods; "?period=" chooses one.
      sharedPeriod(new URL(request.url).searchParams.get("period")),
    );
    return new Response(answer.html, {
      status: answer.status,
      headers: sharedHeaders(answer.contentType),
    });
  });
}
