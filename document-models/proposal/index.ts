/**
 * The Proposal document model. Each version is a named export, and
 * Proposal is the latest one. The names the latest version's generated
 * code exported come from ./v1/index.ts. Written by ph migrate.
 */
export { Proposal, proposalUpgradeManifest, ProposalV1 } from "./family.js";

export * from "./v1/index.js";
