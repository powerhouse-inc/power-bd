/**
 * Version 1 of the Investor List model. To add version 2, copy this
 * directory to `v2`, set `version: 2` in its `definition.ts`, and list the
 * new version in `../family.ts` and in `../upgrades/index.ts`.
 */
import { investorListModel } from "./definition.js";
import { investorListRows } from "./modules/rows.js";

export const investorListV1 = investorListModel.version({
  modules: [investorListRows],
});
