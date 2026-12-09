/**
 * The Playbook document model. Each version is a named export, and
 * `Playbook` is the latest one.
 */
import { defineDocumentModelFamily, materialize } from "document-model";
import { playbookUpgradeManifest as declaredUpgradeManifest } from "./upgrades/index.js";
import { playbookV1 } from "./v1/version.js";

const family = materialize(
  defineDocumentModelFamily({
    versions: [playbookV1],
    upgradeManifest: declaredUpgradeManifest,
  }),
);

export const PlaybookV1 = family.at(1);

export const Playbook = PlaybookV1;

export const playbookUpgradeManifest = family.upgradeManifest;
