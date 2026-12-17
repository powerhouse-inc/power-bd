/**
 * Every version the Lead model publishes, and the upgrade into
 * each version after the first. Version N adds `vN.ts` beside this file with
 * the transition from version N-1, lists N in `supportedVersions`, and keys
 * the transition here as `vN`.
 */
import { latestVersionOf, type UpgradeManifest } from "document-model";

const supportedVersions = [1] as const;

export const leadUpgradeManifest: UpgradeManifest<typeof supportedVersions> = {
  documentType: "powerbd/lead",
  latestVersion: latestVersionOf(supportedVersions),
  supportedVersions,
  upgrades: {},
};

export { supportedVersions };
export const latestVersion = latestVersionOf(supportedVersions);
