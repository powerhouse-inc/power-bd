import type { BaseSubgraph } from "@powerhousedao/reactor-api";
import {
  answerShared,
  SHARED_HEADERS,
  SHARED_PATH,
  type ServedDocument,
} from "../../editors/power-bd/kit/share/index.js";

/** The public page's path under the package's routes: the drive, then the link's secret. */
export const SHARED_ROUTE = `${SHARED_PATH}/:drive/:secret`;

/** Registers the one public route. Whoever calls needs no account: the secret is the key. */
export function registerSharedRoute(
  http: BaseSubgraph["http"],
  read: (id: string) => Promise<unknown>,
): void {
  http.get(SHARED_ROUTE, { auth: "public" }, async (_request, ctx) => {
    const answer = await answerShared(
      { get: async (id) => (await read(id)) as ServedDocument | undefined },
      ctx.params.drive ?? "",
      ctx.params.secret ?? "",
      new Date().toISOString(),
    );
    return new Response(answer.html, {
      status: answer.status,
      headers: SHARED_HEADERS,
    });
  });
}
