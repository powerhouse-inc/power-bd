/**
 * Version 1 of the Lead model. To add version 2, copy this
 * directory to `v2`, set `version: 2` in its `definition.ts`, and list the
 * new version in `../family.ts` and in `../upgrades/index.ts`.
 */
import { leadModel } from "./definition.js";
import { leadDetails } from "./modules/details.js";
import { leadStatus } from "./modules/status.js";
import { leadAngles } from "./modules/angles.js";
import { leadMessages } from "./modules/messages.js";
import { leadRelationship } from "./modules/relationship.js";

export const leadV1 = leadModel.version({
  modules: [
    leadDetails,
    leadStatus,
    leadAngles,
    leadMessages,
    leadRelationship,
  ],
});
