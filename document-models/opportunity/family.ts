/**
 * The Opportunity document model. Each version is a named export, and
 * `Opportunity` is the latest one.
 */
import { defineDocumentModelFamily, materialize } from "document-model";
import { opportunityUpgradeManifest as declaredUpgradeManifest } from "./upgrades/index.js";
import { opportunityV1 } from "./v1/version.js";

const family = materialize(
  defineDocumentModelFamily({
    versions: [opportunityV1],
    upgradeManifest: declaredUpgradeManifest,
  }),
);

export const OpportunityV1 = family.at(1);

export const Opportunity = OpportunityV1;

export const opportunityUpgradeManifest = family.upgradeManifest;
