/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type { UpgradeManifest } from "document-model";
import { leadUpgradeManifest } from "document-models/lead/upgrades";
import { marketUpgradeManifest } from "document-models/market/upgrades";
import { opportunityUpgradeManifest } from "document-models/opportunity/upgrades";
import { proposalUpgradeManifest } from "document-models/proposal/upgrades";
import * as codeFirstSource0 from "./bd-settings/index.js";
import * as codeFirstSource1 from "./contact/index.js";
import * as codeFirstSource2 from "./decision/index.js";
import * as codeFirstSource3 from "./investor-list/index.js";
import * as codeFirstSource4 from "./playbook/index.js";

export const upgradeManifests: UpgradeManifest<readonly number[]>[] = [
  leadUpgradeManifest,
  marketUpgradeManifest,
  opportunityUpgradeManifest,
  proposalUpgradeManifest,
  codeFirstSource0.bdSettingsUpgradeManifest,
  codeFirstSource1.contactUpgradeManifest,
  codeFirstSource2.decisionUpgradeManifest,
  codeFirstSource3.investorListUpgradeManifest,
  codeFirstSource4.playbookUpgradeManifest,
];
