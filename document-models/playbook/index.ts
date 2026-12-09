/**
 * The Playbook document model. Each version is a named export, and
 * Playbook is the latest one. The names the latest version's generated
 * code exported come from ./v1/index.ts. Written by ph migrate.
 */
export { Playbook, playbookUpgradeManifest, PlaybookV1 } from "./family.js";

export * from "./v1/index.js";
