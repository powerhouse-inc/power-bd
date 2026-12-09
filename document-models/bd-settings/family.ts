/**
 * The BD Settings document model. Each version is a named export, and
 * `BdSettings` is the latest one.
 */
import { defineDocumentModelFamily, materialize } from "document-model";
import { bdSettingsUpgradeManifest as declaredUpgradeManifest } from "./upgrades/index.js";
import { bdSettingsV1 } from "./v1/version.js";

const family = materialize(
  defineDocumentModelFamily({
    versions: [bdSettingsV1],
    upgradeManifest: declaredUpgradeManifest,
  }),
);

export const BdSettingsV1 = family.at(1);

export const BdSettings = BdSettingsV1;

export const bdSettingsUpgradeManifest = family.upgradeManifest;
