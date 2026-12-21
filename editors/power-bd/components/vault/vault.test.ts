import { KnowledgeGraphSubgraph } from "@powerhousedao/knowledge-note/subgraphs";
import { expect, it } from "vitest";
import { KNOWLEDGE_GRAPH } from "./vault.js";

// The vault renamed its subgraph once, and every vault search then answered 404.
it("asks the vault under the name the installed Knowledge Note serves", () => {
  expect(KNOWLEDGE_GRAPH).toBe(
    KnowledgeGraphSubgraph.KnowledgeGraphSubgraph.subgraphName,
  );
});
