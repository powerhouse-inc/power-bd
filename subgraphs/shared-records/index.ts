import { offerAssistant } from "./assistant.js";
import { registerSharedRoute, SHARED_ROUTE } from "./lib.js";
import {
  Subgraph,
  type SchemaBuilder,
  type ScopedRouteHandle,
  type SubgraphSchemaEntry,
} from "@powerhousedao/reactor-api";
import { ph } from "document-model";
import { SharedRecordsSubgraphQueries } from "./schema.js";

/**
 * Serves a record shared by link: one public page, read with the server's own
 * access and held to the link's own space (see `answerShared`). The GraphQL
 * side only tells a client where that page lives.
 */
export class SharedRecordsSubgraph extends Subgraph {
  static override readonly subgraphName = "shared-records";
  readonly #sharedRecords = () => ({});

  readonly #sharedRecordsSubgraphQueriesLinkPath = () => SHARED_ROUTE;
  /** The public page's route, released on disconnect so a reload can register it again. */
  #route: ScopedRouteHandle | undefined;

  override onSetup(): Promise<void> {
    offerAssistant();
    try {
      this.#route = registerSharedRoute(
        this.http,
        (id) => this.readClient.get(id),
        (ids) => this.readClient.getMany([...ids]),
        (driveId, id) => this.#isChildOf(driveId, id),
        (driveId) => this.#childrenOf(driveId),
      );
    } catch (error) {
      // A server without package routes still serves the rest; sharing then has no page.
      console.warn(
        `[shared-records] the shared page is not served: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    return Promise.resolve();
  }

  /** Whether a document lies in a drive, from the same relationships as `#childrenOf`. */
  async #isChildOf(driveId: string, id: string): Promise<boolean> {
    try {
      let page = await this.readClient.getIncomingRelationshipEdges(
        id,
        "child",
        undefined,
        { cursor: "", limit: 100 },
      );
      for (;;) {
        // The lookup also takes a slug, so the edge must name this very id.
        if (
          page.results.some((e) => e.sourceId === driveId && e.targetId === id)
        )
          return true;
        if (!page.next) return false;
        page = await page.next();
      }
    } catch (error) {
      // A deleted document that the drive still lists.
      if (error instanceof Error && error.name === "DocumentNotFoundError")
        return false;
      throw error;
    }
  }

  /** The ids of a drive's documents, from the relationships that decide who may read them. */
  async #childrenOf(driveId: string): Promise<ReadonlySet<string>> {
    const ids = new Set<string>();
    let page = await this.readClient.getOutgoingRelationshipEdges(
      driveId,
      "child",
      undefined,
      { cursor: "", limit: 5000 },
    );
    for (;;) {
      for (const { targetId } of page.results) ids.add(targetId);
      if (!page.next) return ids;
      page = await page.next();
    }
  }

  override onDisconnect(): Promise<void> {
    this.#route?.dispose();
    this.#route = undefined;
    return Promise.resolve();
  }

  static override getSchema(
    schema: SchemaBuilder<SharedRecordsSubgraph>,
  ): readonly SubgraphSchemaEntry<SharedRecordsSubgraph>[] {
    return [
      schema.query("sharedRecords", {
        type: ph.ref(SharedRecordsSubgraphQueries, { required: true }),
        resolve: ({ subgraph }) => subgraph.#sharedRecords(),
      }),
      schema.field(SharedRecordsSubgraphQueries, "linkPath", {
        description:
          'The path of a shared record\'s page under the package\'s routes, with\n":drive" and ":secret" to fill in.',
        type: ph.String({ required: true }),
        resolve: ({ subgraph }) =>
          subgraph.#sharedRecordsSubgraphQueriesLinkPath(),
      }),
    ];
  }
}
