/**
 * The Decision document model. Each version is a named export, and
 * `Decision` is the latest one.
 */
import { defineDocumentModelFamily, materialize } from "document-model";
import { decisionUpgradeManifest as declaredUpgradeManifest } from "./upgrades/index.js";
import { decisionV1 } from "./v1/version.js";

const family = materialize(
  defineDocumentModelFamily({
    versions: [decisionV1],
    upgradeManifest: declaredUpgradeManifest,
  }),
);

export const DecisionV1 = family.at(1);

export const Decision = DecisionV1;

export const decisionUpgradeManifest = family.upgradeManifest;
