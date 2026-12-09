/**
 * Version 1 of the BD Settings document model: its metadata, its state
 * types and its operations' inputs. Migrated from the stored specification by
 * ph migrate; with the modules, this file is now the model's source of truth.
 */
import { defineDocumentModel, ph } from "document-model";

export const TeamMember = ph.object("TeamMember", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String({ required: true }),
    address: ph.EthereumAddress({ required: true }),
    active: ph.Boolean({ required: true }),
  },
});

export const TargetMetric = ph.enum("TargetMetric", {
  values: ["MEETINGS_HELD", "PROPOSALS_SENT", "VALUE_PROPOSED", "LEADS_WON"],
});

export const Target = ph.object("Target", {
  fields: {
    id: ph.OID({ required: true }),
    quarter: ph.String({ required: true }),
    metric: ph.ref(TargetMetric, { required: true }),
    value: ph.Float({ required: true }),
  },
});

export const Share = ph.object("Share", {
  fields: {
    id: ph.OID({ required: true }),
    documentId: ph.PHID({ required: true }),
    documentType: ph.String({ required: true }),
    secretHash: ph.String({ required: true }),
    createdBy: ph.EthereumAddress(),
    createdAt: ph.DateTime({ required: true }),
    expiresAt: ph.DateTime({ required: true }),
    revokedBy: ph.EthereumAddress(),
    revokedAt: ph.DateTime(),
  },
});

export const BdSettingsState = ph.object("BdSettingsState", {
  fields: {
    teamMembers: ph.list(ph.ref(TeamMember, { required: true }), {
      required: true,
    }),
    timeZone: ph.String(),
    dueWindowDays: ph.Int({ required: true }),
    vaultDriveId: ph.PHID(),
    retentionMonths: ph.Int({ required: true }),
    targets: ph.list(ph.ref(Target, { required: true })),
    shares: ph.list(ph.ref(Share, { required: true })),
  },
});

export const AddTeamMemberInput = ph.input("AddTeamMemberInput", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String({ required: true }),
    address: ph.EthereumAddress({ required: true }),
  },
});

export const UpdateTeamMemberInput = ph.input("UpdateTeamMemberInput", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String(),
    address: ph.EthereumAddress(),
  },
});

export const DeactivateTeamMemberInput = ph.input("DeactivateTeamMemberInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const ReactivateTeamMemberInput = ph.input("ReactivateTeamMemberInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const SetTimeZoneInput = ph.input("SetTimeZoneInput", {
  fields: { timeZone: ph.String({ required: true }) },
});

export const SetDueWindowInput = ph.input("SetDueWindowInput", {
  fields: { days: ph.Int({ required: true }) },
});

export const SetVaultDriveInput = ph.input("SetVaultDriveInput", {
  fields: { driveId: ph.PHID({ required: true }) },
});

export const SetRetentionInput = ph.input("SetRetentionInput", {
  fields: { months: ph.Int({ required: true }) },
});

export const SetTargetInput = ph.input("SetTargetInput", {
  fields: {
    id: ph.OID({ required: true }),
    quarter: ph.String({ required: true }),
    metric: ph.ref(TargetMetric, { required: true }),
    value: ph.Float({ required: true }),
  },
});

export const RemoveTargetInput = ph.input("RemoveTargetInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const CreateShareInput = ph.input("CreateShareInput", {
  fields: {
    id: ph.OID({ required: true }),
    documentId: ph.PHID({ required: true }),
    documentType: ph.String({ required: true }),
    secretHash: ph.String({ required: true }),
    createdBy: ph.EthereumAddress(),
    createdAt: ph.DateTime({ required: true }),
    expiresAt: ph.DateTime({ required: true }),
  },
});

export const RevokeShareInput = ph.input("RevokeShareInput", {
  fields: {
    id: ph.OID({ required: true }),
    revokedBy: ph.EthereumAddress(),
    revokedAt: ph.DateTime({ required: true }),
  },
});

export const bdSettingsModel = defineDocumentModel({
  id: "powerbd/settings",
  name: "BD Settings",
  description:
    "The settings of a BD drive: the team list, our time zone, the due window, the vault drive that links point at, and the retention period. One per drive; it marks the drive as a BD drive.",
  extension: "",
  version: 1,
  author: { name: "Powerhouse", website: "https://powerhouse.inc" },

  scopes: {
    global: {
      schema: BdSettingsState,
      initialValue: {
        teamMembers: [],
        timeZone: null,
        dueWindowDays: 14,
        vaultDriveId: null,
        retentionMonths: 12,
        targets: [],
        shares: [],
      },
    },
  },
});
