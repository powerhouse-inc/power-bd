/**
 * The Opportunity document model. Each version is a named export, and
 * Opportunity is the latest one. The names the latest version's generated
 * code exported come from ./v1/index.ts. Written by ph migrate.
 */
export {
  Opportunity,
  opportunityUpgradeManifest,
  OpportunityV1,
} from "./family.js";

export * from "./v1/index.js";
