import { type BaseSubgraph } from "@powerhousedao/reactor-api";
import { SHARED_ROUTE } from "./lib.js";

export const getResolvers = (
  _subgraph: BaseSubgraph,
): Record<string, unknown> => ({
  Query: {
    sharedRecords: () => ({}), // namespace resolver for nested queries
  },
  SharedRecordsSubgraphQueries: {
    linkPath: () => SHARED_ROUTE,
  },
});
