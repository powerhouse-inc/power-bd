import type { DocumentNode } from "graphql";
import { gql } from "graphql-tag";

export const schema: DocumentNode = gql`
  """
  SharedRecords Subgraph Queries
  """
  type SharedRecordsSubgraphQueries {
    """
    The path of a shared record's page under the package's routes, with
    ":drive" and ":secret" to fill in.
    """
    linkPath: String!
  }

  type Query {
    sharedRecords: SharedRecordsSubgraphQueries!
  }
`;
