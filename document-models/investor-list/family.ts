/**
 * The Investor List document model. Each version is a named export, and
 * `InvestorList` is the latest one.
 */
import { defineDocumentModelFamily, materialize } from "document-model";
import { investorListUpgradeManifest as declaredUpgradeManifest } from "./upgrades/index.js";
import { investorListV1 } from "./v1/version.js";

const family = materialize(
  defineDocumentModelFamily({
    versions: [investorListV1],
    upgradeManifest: declaredUpgradeManifest,
  }),
);

export const InvestorListV1 = family.at(1);

export const InvestorList = InvestorListV1;

export const investorListUpgradeManifest = family.upgradeManifest;
