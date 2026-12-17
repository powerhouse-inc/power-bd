/**
 * The Proposal document model. Each version is a named export, and
 * `Proposal` is the latest one.
 */
import { defineDocumentModelFamily, materialize } from "document-model";
import { proposalUpgradeManifest as declaredUpgradeManifest } from "./upgrades/index.js";
import { proposalV1 } from "./v1/version.js";

const family = materialize(
  defineDocumentModelFamily({
    versions: [proposalV1],
    upgradeManifest: declaredUpgradeManifest,
  }),
);

export const ProposalV1 = family.at(1);

export const Proposal = ProposalV1;

export const proposalUpgradeManifest = family.upgradeManifest;
