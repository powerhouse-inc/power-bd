/**
 * Version 1 of the Opportunity model. To add version 2, copy this
 * directory to `v2`, set `version: 2` in its `definition.ts`, and list the
 * new version in `../family.ts` and in `../upgrades/index.ts`.
 */
import { opportunityModel } from "./definition.js";
import { opportunityDetails } from "./modules/details.js";
import { opportunityStatus } from "./modules/status.js";
import { opportunityDates } from "./modules/dates.js";
import { opportunityConditions } from "./modules/conditions.js";
import { opportunityLimits } from "./modules/limits.js";
import { opportunitySubmissions } from "./modules/submissions.js";
import { opportunityConsortium } from "./modules/consortium.js";
import { opportunityRelationship } from "./modules/relationship.js";

export const opportunityV1 = opportunityModel.version({
  modules: [
    opportunityDetails,
    opportunityStatus,
    opportunityDates,
    opportunityConditions,
    opportunityLimits,
    opportunitySubmissions,
    opportunityConsortium,
    opportunityRelationship,
  ],
});
