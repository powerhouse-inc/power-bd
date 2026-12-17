/**
 * The Lead document model. Each version is a named export, and
 * `Lead` is the latest one.
 */
import { defineDocumentModelFamily, materialize } from "document-model";
import { leadUpgradeManifest as declaredUpgradeManifest } from "./upgrades/index.js";
import { leadV1 } from "./v1/version.js";

const family = materialize(
  defineDocumentModelFamily({
    versions: [leadV1],
    upgradeManifest: declaredUpgradeManifest,
  }),
);

export const LeadV1 = family.at(1);

export const Lead = LeadV1;

export const leadUpgradeManifest = family.upgradeManifest;
