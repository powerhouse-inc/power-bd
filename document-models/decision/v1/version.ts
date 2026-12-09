/**
 * Version 1 of the Decision model. To add version 2, copy this
 * directory to `v2`, set `version: 2` in its `definition.ts`, and list the
 * new version in `../family.ts` and in `../upgrades/index.ts`.
 */
import { decisionModel } from "./definition.js";
import { decisionDetails } from "./modules/details.js";
import { decisionStatus } from "./modules/status.js";
import { decisionReferences } from "./modules/references.js";

export const decisionV1 = decisionModel.version({
  modules: [decisionDetails, decisionStatus, decisionReferences],
});
