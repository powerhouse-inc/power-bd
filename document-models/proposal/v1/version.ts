/**
 * Version 1 of the Proposal model. To add version 2, copy this
 * directory to `v2`, set `version: 2` in its `definition.ts`, and list the
 * new version in `../family.ts` and in `../upgrades/index.ts`.
 */
import { proposalModel } from "./definition.js";
import { proposalDetails } from "./modules/details.js";
import { proposalStatus } from "./modules/status.js";
import { proposalReferences } from "./modules/references.js";
import { proposalPackages } from "./modules/packages.js";
import { proposalDeliverables } from "./modules/deliverables.js";
import { proposalOptions } from "./modules/options.js";
import { proposalPayment } from "./modules/payment.js";
import { proposalScope } from "./modules/scope.js";
import { proposalContent } from "./modules/content.js";

export const proposalV1 = proposalModel.version({
  modules: [
    proposalDetails,
    proposalStatus,
    proposalReferences,
    proposalPackages,
    proposalDeliverables,
    proposalOptions,
    proposalPayment,
    proposalScope,
    proposalContent,
  ],
});
