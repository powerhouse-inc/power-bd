/**
 * Version 1 of the Playbook model. To add version 2, copy this
 * directory to `v2`, set `version: 2` in its `definition.ts`, and list the
 * new version in `../family.ts` and in `../upgrades/index.ts`.
 */
import { playbookModel } from "./definition.js";
import { playbookPositioning } from "./modules/positioning.js";
import { playbookProofs } from "./modules/proofs.js";
import { playbookClaims } from "./modules/claims.js";

export const playbookV1 = playbookModel.version({
  modules: [playbookPositioning, playbookProofs, playbookClaims],
});
