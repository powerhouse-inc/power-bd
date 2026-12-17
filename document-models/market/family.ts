/**
 * The Market document model. Each version is a named export, and
 * `Market` is the latest one.
 */
import { defineDocumentModelFamily, materialize } from "document-model";
import { marketUpgradeManifest as declaredUpgradeManifest } from "./upgrades/index.js";
import { marketV1 } from "./v1/version.js";

const family = materialize(
  defineDocumentModelFamily({
    versions: [marketV1],
    upgradeManifest: declaredUpgradeManifest,
  }),
);

export const MarketV1 = family.at(1);

export const Market = MarketV1;

export const marketUpgradeManifest = family.upgradeManifest;
