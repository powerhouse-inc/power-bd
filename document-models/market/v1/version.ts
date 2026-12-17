/**
 * Version 1 of the Market model. To add version 2, copy this
 * directory to `v2`, set `version: 2` in its `definition.ts`, and list the
 * new version in `../family.ts` and in `../upgrades/index.ts`.
 */
import { marketModel } from "./definition.js";
import { marketDetails } from "./modules/details.js";
import { marketSegments } from "./modules/segments.js";
import { marketFigures } from "./modules/figures.js";
import { marketMap } from "./modules/map.js";
import { marketApproval } from "./modules/approval.js";

export const marketV1 = marketModel.version({
  modules: [
    marketDetails,
    marketSegments,
    marketFigures,
    marketMap,
    marketApproval,
  ],
});
