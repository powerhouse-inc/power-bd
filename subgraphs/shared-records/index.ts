import { BaseSubgraph } from "@powerhousedao/reactor-api";
import type { DocumentNode } from "graphql";
import { getResolvers } from "./resolvers.js";
import { schema } from "./schema.js";
import { registerSharedRoute } from "./lib.js";

/**
 * Serves a record shared by link: one public page, read with the server's own
 * access and held to the link's own space (see `answerShared`). The GraphQL
 * side only tells a client where that page lives.
 */
export class SharedRecordsSubgraph extends BaseSubgraph {
  name = "shared-records";
  typeDefs: DocumentNode = schema;
  resolvers = getResolvers(this);
  additionalContextFields = {};
  async onSetup() {
    try {
      registerSharedRoute(this.http, (id) => this.readClient.get(id));
    } catch (error) {
      // A server without package routes still serves the rest; sharing then has no page.
      console.warn(`[shared-records] the shared page is not served: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  async onDisconnect() {}
}
