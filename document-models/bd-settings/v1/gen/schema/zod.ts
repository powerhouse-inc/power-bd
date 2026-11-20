/* eslint-disable @typescript-eslint/no-empty-object-type */
/* eslint-disable @typescript-eslint/no-unused-vars */
import * as z from "zod";
import type {
  AddTeamMemberInput,
  BdSettingsState,
  CreateShareInput,
  DeactivateTeamMemberInput,
  ReactivateTeamMemberInput,
  RemoveTargetInput,
  RevokeShareInput,
  SetDueWindowInput,
  SetRetentionInput,
  SetTargetInput,
  SetTimeZoneInput,
  SetVaultDriveInput,
  Share,
  Target,
  TargetMetric,
  TeamMember,
  UpdateTeamMemberInput,
} from "./types.js";

type Properties<T> = Required<{
  [K in keyof T]: z.ZodType<T[K]>;
}>;

type definedNonNullAny = {};

export const isDefinedNonNullAny = (v: any): v is definedNonNullAny =>
  v !== undefined && v !== null;

export const definedNonNullAnySchema = z
  .any()
  .refine((v) => isDefinedNonNullAny(v));

export const TargetMetricSchema = z.enum([
  "LEADS_WON",
  "MEETINGS_HELD",
  "PROPOSALS_SENT",
  "VALUE_PROPOSED",
]);

export function AddTeamMemberInputSchema(): z.ZodObject<
  Properties<AddTeamMemberInput>
> {
  return z.object({
    address: z
      .string()
      .regex(/^0x[a-fA-F0-9]{40}$/, {
        error: "Invalid Ethereum address format",
      }),
    id: z.string(),
    name: z.string(),
  });
}

export function BdSettingsStateSchema(): z.ZodObject<
  Properties<BdSettingsState>
> {
  return z.object({
    __typename: z.literal("BdSettingsState").optional(),
    dueWindowDays: z.number(),
    retentionMonths: z.number(),
    shares: z.array(z.lazy(() => ShareSchema())).nullish(),
    targets: z.array(z.lazy(() => TargetSchema())).nullish(),
    teamMembers: z.array(z.lazy(() => TeamMemberSchema())),
    timeZone: z.string().nullish(),
    vaultDriveId: z.string().nullish(),
  });
}

export function CreateShareInputSchema(): z.ZodObject<
  Properties<CreateShareInput>
> {
  return z.object({
    createdAt: z.iso.datetime(),
    createdBy: z
      .string()
      .regex(/^0x[a-fA-F0-9]{40}$/, {
        error: "Invalid Ethereum address format",
      })
      .nullish(),
    documentId: z.string(),
    documentType: z.string(),
    expiresAt: z.iso.datetime(),
    id: z.string(),
    secretHash: z.string(),
  });
}

export function DeactivateTeamMemberInputSchema(): z.ZodObject<
  Properties<DeactivateTeamMemberInput>
> {
  return z.object({
    id: z.string(),
  });
}

export function ReactivateTeamMemberInputSchema(): z.ZodObject<
  Properties<ReactivateTeamMemberInput>
> {
  return z.object({
    id: z.string(),
  });
}

export function RemoveTargetInputSchema(): z.ZodObject<
  Properties<RemoveTargetInput>
> {
  return z.object({
    id: z.string(),
  });
}

export function RevokeShareInputSchema(): z.ZodObject<
  Properties<RevokeShareInput>
> {
  return z.object({
    id: z.string(),
    revokedAt: z.iso.datetime(),
    revokedBy: z
      .string()
      .regex(/^0x[a-fA-F0-9]{40}$/, {
        error: "Invalid Ethereum address format",
      })
      .nullish(),
  });
}

export function SetDueWindowInputSchema(): z.ZodObject<
  Properties<SetDueWindowInput>
> {
  return z.object({
    days: z.number(),
  });
}

export function SetRetentionInputSchema(): z.ZodObject<
  Properties<SetRetentionInput>
> {
  return z.object({
    months: z.number(),
  });
}

export function SetTargetInputSchema(): z.ZodObject<
  Properties<SetTargetInput>
> {
  return z.object({
    id: z.string(),
    metric: TargetMetricSchema,
    quarter: z.string(),
    value: z.number(),
  });
}

export function SetTimeZoneInputSchema(): z.ZodObject<
  Properties<SetTimeZoneInput>
> {
  return z.object({
    timeZone: z.string(),
  });
}

export function SetVaultDriveInputSchema(): z.ZodObject<
  Properties<SetVaultDriveInput>
> {
  return z.object({
    driveId: z.string(),
  });
}

export function ShareSchema(): z.ZodObject<Properties<Share>> {
  return z.object({
    __typename: z.literal("Share").optional(),
    createdAt: z.iso.datetime(),
    createdBy: z
      .string()
      .regex(/^0x[a-fA-F0-9]{40}$/, {
        error: "Invalid Ethereum address format",
      })
      .nullish(),
    documentId: z.string(),
    documentType: z.string(),
    expiresAt: z.iso.datetime(),
    id: z.string(),
    revokedAt: z.iso.datetime().nullish(),
    revokedBy: z
      .string()
      .regex(/^0x[a-fA-F0-9]{40}$/, {
        error: "Invalid Ethereum address format",
      })
      .nullish(),
    secretHash: z.string(),
  });
}

export function TargetSchema(): z.ZodObject<Properties<Target>> {
  return z.object({
    __typename: z.literal("Target").optional(),
    id: z.string(),
    metric: TargetMetricSchema,
    quarter: z.string(),
    value: z.number(),
  });
}

export function TeamMemberSchema(): z.ZodObject<Properties<TeamMember>> {
  return z.object({
    __typename: z.literal("TeamMember").optional(),
    active: z.boolean(),
    address: z
      .string()
      .regex(/^0x[a-fA-F0-9]{40}$/, {
        error: "Invalid Ethereum address format",
      }),
    id: z.string(),
    name: z.string(),
  });
}

export function UpdateTeamMemberInputSchema(): z.ZodObject<
  Properties<UpdateTeamMemberInput>
> {
  return z.object({
    address: z
      .string()
      .regex(/^0x[a-fA-F0-9]{40}$/, {
        error: "Invalid Ethereum address format",
      })
      .nullish(),
    id: z.string(),
    name: z.string().nullish(),
  });
}
