/**
 * Version 1 of the BD Settings document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The types and schemas, which read only ./definition.ts.
 * Written by ph migrate. New code can use BdSettingsV1 and
 * DocumentOf<typeof BdSettingsV1> from the model instead.
 */
import {
  BaseDocumentHeaderSchema,
  BaseDocumentStateSchema,
  type InputOf,
  type SourceOf,
} from "document-model";
import { z } from "zod";
import * as declared from "./definition.js";

export const bdSettingsDocumentType = "powerbd/settings";

type Mutable<T> = T extends readonly (infer TItem)[]
  ? Mutable<TItem>[]
  : T extends object
    ? { -readonly [K in keyof T]: Mutable<T[K]> }
    : T;

export type BdSettingsState = Mutable<
  SourceOf<typeof declared.BdSettingsState>
>;

export type TeamMember = Mutable<SourceOf<typeof declared.TeamMember>>;

export type Target = Mutable<SourceOf<typeof declared.Target>>;

export type TargetMetric = Mutable<SourceOf<typeof declared.TargetMetric>>;

export type Share = Mutable<SourceOf<typeof declared.Share>>;

export type AddTeamMemberInput = InputOf<typeof declared.AddTeamMemberInput>;

export type UpdateTeamMemberInput = InputOf<
  typeof declared.UpdateTeamMemberInput
>;

export type DeactivateTeamMemberInput = InputOf<
  typeof declared.DeactivateTeamMemberInput
>;

export type ReactivateTeamMemberInput = InputOf<
  typeof declared.ReactivateTeamMemberInput
>;

export type SetTimeZoneInput = InputOf<typeof declared.SetTimeZoneInput>;

export type SetDueWindowInput = InputOf<typeof declared.SetDueWindowInput>;

export type SetVaultDriveInput = InputOf<typeof declared.SetVaultDriveInput>;

export type SetRetentionInput = InputOf<typeof declared.SetRetentionInput>;

export type SetTargetInput = InputOf<typeof declared.SetTargetInput>;

export type RemoveTargetInput = InputOf<typeof declared.RemoveTargetInput>;

export type CreateShareInput = InputOf<typeof declared.CreateShareInput>;

export type RevokeShareInput = InputOf<typeof declared.RevokeShareInput>;

export const BdSettingsDocumentHeaderSchema = BaseDocumentHeaderSchema.extend({
  documentType: z.literal(bdSettingsDocumentType),
});

export const BdSettingsPHStateSchema = BaseDocumentStateSchema.extend({
  global: declared.BdSettingsState.validator,
});

export const BdSettingsDocumentSchema = z.object({
  header: BdSettingsDocumentHeaderSchema,
  state: BdSettingsPHStateSchema,
  initialState: BdSettingsPHStateSchema,
});

export type Maybe<T> = T | null | undefined;

export type InputMaybe<T> = T | null | undefined;

export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};

export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};

export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};

export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };

export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };

export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  Address: { input: `${string}:0x${string}`; output: `${string}:0x${string}` };
  Amount: {
    input: { unit?: string; value?: number };
    output: { unit?: string; value?: number };
  };
  Amount_Crypto: {
    input: { unit: string; value: string };
    output: { unit: string; value: string };
  };
  Amount_Currency: {
    input: { unit: string; value: string };
    output: { unit: string; value: string };
  };
  Amount_Fiat: {
    input: { unit: string; value: number };
    output: { unit: string; value: number };
  };
  Amount_Money: { input: number; output: number };
  Amount_Percentage: { input: number; output: number };
  Amount_Tokens: { input: number; output: number };
  AttachmentRef: {
    input: `attachment://v${number}:${string}`;
    output: `attachment://v${number}:${string}`;
  };
  Currency: { input: string; output: string };
  Date: { input: string; output: string };
  DateTime: { input: string; output: string };
  EmailAddress: { input: string; output: string };
  EthereumAddress: { input: string; output: string };
  OID: { input: string; output: string };
  OLabel: { input: string; output: string };
  PHID: { input: string; output: string };
  URL: { input: string; output: string };
  Unknown: { input: unknown; output: unknown };
  Upload: { input: File; output: File };
};

export function AddTeamMemberInputSchema(): z.ZodObject<
  Properties<AddTeamMemberInput>
> {
  return declared.AddTeamMemberInput.validator as unknown as z.ZodObject<
    Properties<AddTeamMemberInput>
  >;
}

export function BdSettingsStateSchema(): z.ZodObject<
  Properties<BdSettingsState>
> {
  return declared.BdSettingsState.validator as unknown as z.ZodObject<
    Properties<BdSettingsState>
  >;
}

export function CreateShareInputSchema(): z.ZodObject<
  Properties<CreateShareInput>
> {
  return declared.CreateShareInput.validator as unknown as z.ZodObject<
    Properties<CreateShareInput>
  >;
}

export function DeactivateTeamMemberInputSchema(): z.ZodObject<
  Properties<DeactivateTeamMemberInput>
> {
  return declared.DeactivateTeamMemberInput.validator as unknown as z.ZodObject<
    Properties<DeactivateTeamMemberInput>
  >;
}

export function ReactivateTeamMemberInputSchema(): z.ZodObject<
  Properties<ReactivateTeamMemberInput>
> {
  return declared.ReactivateTeamMemberInput.validator as unknown as z.ZodObject<
    Properties<ReactivateTeamMemberInput>
  >;
}

export function RemoveTargetInputSchema(): z.ZodObject<
  Properties<RemoveTargetInput>
> {
  return declared.RemoveTargetInput.validator as unknown as z.ZodObject<
    Properties<RemoveTargetInput>
  >;
}

export function RevokeShareInputSchema(): z.ZodObject<
  Properties<RevokeShareInput>
> {
  return declared.RevokeShareInput.validator as unknown as z.ZodObject<
    Properties<RevokeShareInput>
  >;
}

export function SetDueWindowInputSchema(): z.ZodObject<
  Properties<SetDueWindowInput>
> {
  return declared.SetDueWindowInput.validator as unknown as z.ZodObject<
    Properties<SetDueWindowInput>
  >;
}

export function SetRetentionInputSchema(): z.ZodObject<
  Properties<SetRetentionInput>
> {
  return declared.SetRetentionInput.validator as unknown as z.ZodObject<
    Properties<SetRetentionInput>
  >;
}

export function SetTargetInputSchema(): z.ZodObject<
  Properties<SetTargetInput>
> {
  return declared.SetTargetInput.validator as unknown as z.ZodObject<
    Properties<SetTargetInput>
  >;
}

export function SetTimeZoneInputSchema(): z.ZodObject<
  Properties<SetTimeZoneInput>
> {
  return declared.SetTimeZoneInput.validator as unknown as z.ZodObject<
    Properties<SetTimeZoneInput>
  >;
}

export function SetVaultDriveInputSchema(): z.ZodObject<
  Properties<SetVaultDriveInput>
> {
  return declared.SetVaultDriveInput.validator as unknown as z.ZodObject<
    Properties<SetVaultDriveInput>
  >;
}

export function ShareSchema(): z.ZodObject<Properties<Share>> {
  return declared.Share.validator as unknown as z.ZodObject<Properties<Share>>;
}

export function TargetSchema(): z.ZodObject<Properties<Target>> {
  return declared.Target.validator as unknown as z.ZodObject<
    Properties<Target>
  >;
}

export function TeamMemberSchema(): z.ZodObject<Properties<TeamMember>> {
  return declared.TeamMember.validator as unknown as z.ZodObject<
    Properties<TeamMember>
  >;
}

export function UpdateTeamMemberInputSchema(): z.ZodObject<
  Properties<UpdateTeamMemberInput>
> {
  return declared.UpdateTeamMemberInput.validator as unknown as z.ZodObject<
    Properties<UpdateTeamMemberInput>
  >;
}

export type definedNonNullAny = {};

export const isDefinedNonNullAny = (v: any): v is definedNonNullAny =>
  v !== undefined && v !== null;

export const definedNonNullAnySchema = z
  .any()
  .refine((v) => isDefinedNonNullAny(v));

export const TargetMetricSchema = declared.TargetMetric
  .validator as unknown as z.ZodEnum<{ [K in TargetMetric]: K }>;

type Properties<T> = Required<{ [K in keyof T]: z.ZodType<T[K]> }>;
