/**
 * Version 1 of the Playbook document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The types and schemas, which read only ./definition.ts.
 * Written by ph migrate. New code can use PlaybookV1 and
 * DocumentOf<typeof PlaybookV1> from the model instead.
 */
import {
  BaseDocumentHeaderSchema,
  BaseDocumentStateSchema,
  type InputOf,
  type SourceOf,
} from "document-model";
import { z } from "zod";
import * as declared from "./definition.js";

export const playbookDocumentType = "powerbd/playbook";

type Mutable<T> = T extends readonly (infer TItem)[]
  ? Mutable<TItem>[]
  : T extends object
    ? { -readonly [K in keyof T]: Mutable<T[K]> }
    : T;

export type PlaybookState = Mutable<SourceOf<typeof declared.PlaybookState>>;

export type Positioning = Mutable<SourceOf<typeof declared.Positioning>>;

export type PositioningStatus = Mutable<
  SourceOf<typeof declared.PositioningStatus>
>;

export type ProofCase = Mutable<SourceOf<typeof declared.ProofCase>>;

export type NeverClaim = Mutable<SourceOf<typeof declared.NeverClaim>>;

export type VaultRef = Mutable<SourceOf<typeof declared.VaultRef>>;

export type AddPositioningInput = InputOf<typeof declared.AddPositioningInput>;

export type UpdatePositioningInput = InputOf<
  typeof declared.UpdatePositioningInput
>;

export type ApprovePositioningInput = InputOf<
  typeof declared.ApprovePositioningInput
>;

export type RetirePositioningInput = InputOf<
  typeof declared.RetirePositioningInput
>;

export type LinkPositioningComparableInput = InputOf<
  typeof declared.LinkPositioningComparableInput
>;

export type UnlinkPositioningComparableInput = InputOf<
  typeof declared.UnlinkPositioningComparableInput
>;

export type LinkPositioningProofInput = InputOf<
  typeof declared.LinkPositioningProofInput
>;

export type UnlinkPositioningProofInput = InputOf<
  typeof declared.UnlinkPositioningProofInput
>;

export type AddProofCaseInput = InputOf<typeof declared.AddProofCaseInput>;

export type UpdateProofCaseInput = InputOf<
  typeof declared.UpdateProofCaseInput
>;

export type RemoveProofCaseInput = InputOf<
  typeof declared.RemoveProofCaseInput
>;

export type AddProofEvidenceInput = InputOf<
  typeof declared.AddProofEvidenceInput
>;

export type RemoveProofEvidenceInput = InputOf<
  typeof declared.RemoveProofEvidenceInput
>;

export type LinkProofComparableInput = InputOf<
  typeof declared.LinkProofComparableInput
>;

export type UnlinkProofComparableInput = InputOf<
  typeof declared.UnlinkProofComparableInput
>;

export type AddNeverClaimInput = InputOf<typeof declared.AddNeverClaimInput>;

export type UpdateNeverClaimInput = InputOf<
  typeof declared.UpdateNeverClaimInput
>;

export type RemoveNeverClaimInput = InputOf<
  typeof declared.RemoveNeverClaimInput
>;

export const PlaybookDocumentHeaderSchema = BaseDocumentHeaderSchema.extend({
  documentType: z.literal(playbookDocumentType),
});

export const PlaybookPHStateSchema = BaseDocumentStateSchema.extend({
  global: declared.PlaybookState.validator,
});

export const PlaybookDocumentSchema = z.object({
  header: PlaybookDocumentHeaderSchema,
  state: PlaybookPHStateSchema,
  initialState: PlaybookPHStateSchema,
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

export function AddNeverClaimInputSchema(): z.ZodObject<
  Properties<AddNeverClaimInput>
> {
  return declared.AddNeverClaimInput.validator as unknown as z.ZodObject<
    Properties<AddNeverClaimInput>
  >;
}

export function AddPositioningInputSchema(): z.ZodObject<
  Properties<AddPositioningInput>
> {
  return declared.AddPositioningInput.validator as unknown as z.ZodObject<
    Properties<AddPositioningInput>
  >;
}

export function AddProofCaseInputSchema(): z.ZodObject<
  Properties<AddProofCaseInput>
> {
  return declared.AddProofCaseInput.validator as unknown as z.ZodObject<
    Properties<AddProofCaseInput>
  >;
}

export function AddProofEvidenceInputSchema(): z.ZodObject<
  Properties<AddProofEvidenceInput>
> {
  return declared.AddProofEvidenceInput.validator as unknown as z.ZodObject<
    Properties<AddProofEvidenceInput>
  >;
}

export function ApprovePositioningInputSchema(): z.ZodObject<
  Properties<ApprovePositioningInput>
> {
  return declared.ApprovePositioningInput.validator as unknown as z.ZodObject<
    Properties<ApprovePositioningInput>
  >;
}

export function LinkPositioningComparableInputSchema(): z.ZodObject<
  Properties<LinkPositioningComparableInput>
> {
  return declared.LinkPositioningComparableInput
    .validator as unknown as z.ZodObject<
    Properties<LinkPositioningComparableInput>
  >;
}

export function LinkPositioningProofInputSchema(): z.ZodObject<
  Properties<LinkPositioningProofInput>
> {
  return declared.LinkPositioningProofInput.validator as unknown as z.ZodObject<
    Properties<LinkPositioningProofInput>
  >;
}

export function LinkProofComparableInputSchema(): z.ZodObject<
  Properties<LinkProofComparableInput>
> {
  return declared.LinkProofComparableInput.validator as unknown as z.ZodObject<
    Properties<LinkProofComparableInput>
  >;
}

export function NeverClaimSchema(): z.ZodObject<Properties<NeverClaim>> {
  return declared.NeverClaim.validator as unknown as z.ZodObject<
    Properties<NeverClaim>
  >;
}

export function PlaybookStateSchema(): z.ZodObject<Properties<PlaybookState>> {
  return declared.PlaybookState.validator as unknown as z.ZodObject<
    Properties<PlaybookState>
  >;
}

export function PositioningSchema(): z.ZodObject<Properties<Positioning>> {
  return declared.Positioning.validator as unknown as z.ZodObject<
    Properties<Positioning>
  >;
}

export function ProofCaseSchema(): z.ZodObject<Properties<ProofCase>> {
  return declared.ProofCase.validator as unknown as z.ZodObject<
    Properties<ProofCase>
  >;
}

export function RemoveNeverClaimInputSchema(): z.ZodObject<
  Properties<RemoveNeverClaimInput>
> {
  return declared.RemoveNeverClaimInput.validator as unknown as z.ZodObject<
    Properties<RemoveNeverClaimInput>
  >;
}

export function RemoveProofCaseInputSchema(): z.ZodObject<
  Properties<RemoveProofCaseInput>
> {
  return declared.RemoveProofCaseInput.validator as unknown as z.ZodObject<
    Properties<RemoveProofCaseInput>
  >;
}

export function RemoveProofEvidenceInputSchema(): z.ZodObject<
  Properties<RemoveProofEvidenceInput>
> {
  return declared.RemoveProofEvidenceInput.validator as unknown as z.ZodObject<
    Properties<RemoveProofEvidenceInput>
  >;
}

export function RetirePositioningInputSchema(): z.ZodObject<
  Properties<RetirePositioningInput>
> {
  return declared.RetirePositioningInput.validator as unknown as z.ZodObject<
    Properties<RetirePositioningInput>
  >;
}

export function UnlinkPositioningComparableInputSchema(): z.ZodObject<
  Properties<UnlinkPositioningComparableInput>
> {
  return declared.UnlinkPositioningComparableInput
    .validator as unknown as z.ZodObject<
    Properties<UnlinkPositioningComparableInput>
  >;
}

export function UnlinkPositioningProofInputSchema(): z.ZodObject<
  Properties<UnlinkPositioningProofInput>
> {
  return declared.UnlinkPositioningProofInput
    .validator as unknown as z.ZodObject<
    Properties<UnlinkPositioningProofInput>
  >;
}

export function UnlinkProofComparableInputSchema(): z.ZodObject<
  Properties<UnlinkProofComparableInput>
> {
  return declared.UnlinkProofComparableInput
    .validator as unknown as z.ZodObject<
    Properties<UnlinkProofComparableInput>
  >;
}

export function UpdateNeverClaimInputSchema(): z.ZodObject<
  Properties<UpdateNeverClaimInput>
> {
  return declared.UpdateNeverClaimInput.validator as unknown as z.ZodObject<
    Properties<UpdateNeverClaimInput>
  >;
}

export function UpdatePositioningInputSchema(): z.ZodObject<
  Properties<UpdatePositioningInput>
> {
  return declared.UpdatePositioningInput.validator as unknown as z.ZodObject<
    Properties<UpdatePositioningInput>
  >;
}

export function UpdateProofCaseInputSchema(): z.ZodObject<
  Properties<UpdateProofCaseInput>
> {
  return declared.UpdateProofCaseInput.validator as unknown as z.ZodObject<
    Properties<UpdateProofCaseInput>
  >;
}

export function VaultRefSchema(): z.ZodObject<Properties<VaultRef>> {
  return declared.VaultRef.validator as unknown as z.ZodObject<
    Properties<VaultRef>
  >;
}

export type definedNonNullAny = {};

export const isDefinedNonNullAny = (v: any): v is definedNonNullAny =>
  v !== undefined && v !== null;

export const definedNonNullAnySchema = z
  .any()
  .refine((v) => isDefinedNonNullAny(v));

export const PositioningStatusSchema = declared.PositioningStatus
  .validator as unknown as z.ZodEnum<{ [K in PositioningStatus]: K }>;

type Properties<T> = Required<{ [K in keyof T]: z.ZodType<T[K]> }>;
