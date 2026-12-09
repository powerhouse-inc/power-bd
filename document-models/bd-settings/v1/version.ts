/**
 * Version 1 of the BD Settings model. To add version 2, copy this
 * directory to `v2`, set `version: 2` in its `definition.ts`, and list the
 * new version in `../family.ts` and in `../upgrades/index.ts`.
 */
import { bdSettingsModel } from "./definition.js";
import { bdSettingsTeam } from "./modules/team.js";
import { bdSettingsPreferences } from "./modules/preferences.js";

export const bdSettingsV1 = bdSettingsModel.version({
  modules: [bdSettingsTeam, bdSettingsPreferences],
});
