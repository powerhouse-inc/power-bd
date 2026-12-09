/**
 * Version 1 of the Investor List document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The types and schemas, which read only ./definition.ts.
 * Written by ph migrate. New code can use InvestorListV1 and
 * DocumentOf<typeof InvestorListV1> from the model instead.
 */
import {
  BaseDocumentHeaderSchema,
  BaseDocumentStateSchema,
  type InputOf,
  type SourceOf,
} from "document-model";
import { z } from "zod";
import * as declared from "./definition.js";

export const investorListDocumentType = "powerbd/investor-list";

type Mutable<T> = T extends readonly (infer TItem)[]
  ? Mutable<TItem>[]
  : T extends object
    ? { -readonly [K in keyof T]: Mutable<T[K]> }
    : T;

export type InvestorListState = Mutable<
  SourceOf<typeof declared.InvestorListState>
>;

export type InvestorRow = Mutable<SourceOf<typeof declared.InvestorRow>>;

export type InvestorRowState = Mutable<
  SourceOf<typeof declared.InvestorRowState>
>;

export type VaultRef = Mutable<SourceOf<typeof declared.VaultRef>>;

export type AddRowsInput = InputOf<typeof declared.AddRowsInput>;

export type AddRowsRowInput = InputOf<typeof declared.AddRowsRowInput>;

export type UpdateRowInput = InputOf<typeof declared.UpdateRowInput>;

export type ShortlistRowInput = InputOf<typeof declared.ShortlistRowInput>;

export type ExcludeRowInput = InputOf<typeof declared.ExcludeRowInput>;

export type RelistRowInput = InputOf<typeof declared.RelistRowInput>;

export type SetRowThesisInput = InputOf<typeof declared.SetRowThesisInput>;

export type SetRowThesisNoteInput = InputOf<
  typeof declared.SetRowThesisNoteInput
>;

export type LinkRowComparableInput = InputOf<
  typeof declared.LinkRowComparableInput
>;

export type UnlinkRowComparableInput = InputOf<
  typeof declared.UnlinkRowComparableInput
>;

export type MarkRowEngagedInput = InputOf<typeof declared.MarkRowEngagedInput>;

export type RemoveRowInput = InputOf<typeof declared.RemoveRowInput>;

export const InvestorListDocumentHeaderSchema = BaseDocumentHeaderSchema.extend(
  { documentType: z.literal(investorListDocumentType) },
);

export const InvestorListPHStateSchema = BaseDocumentStateSchema.extend({
  global: declared.InvestorListState.validator,
});

export const InvestorListDocumentSchema = z.object({
  header: InvestorListDocumentHeaderSchema,
  state: InvestorListPHStateSchema,
  initialState: InvestorListPHStateSchema,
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

export function AddRowsInputSchema(): z.ZodObject<Properties<AddRowsInput>> {
  return declared.AddRowsInput.validator as unknown as z.ZodObject<
    Properties<AddRowsInput>
  >;
}

export function AddRowsRowInputSchema(): z.ZodObject<
  Properties<AddRowsRowInput>
> {
  return declared.AddRowsRowInput.validator as unknown as z.ZodObject<
    Properties<AddRowsRowInput>
  >;
}

export function ExcludeRowInputSchema(): z.ZodObject<
  Properties<ExcludeRowInput>
> {
  return declared.ExcludeRowInput.validator as unknown as z.ZodObject<
    Properties<ExcludeRowInput>
  >;
}

export function InvestorListStateSchema(): z.ZodObject<
  Properties<InvestorListState>
> {
  return declared.InvestorListState.validator as unknown as z.ZodObject<
    Properties<InvestorListState>
  >;
}

export function InvestorRowSchema(): z.ZodObject<Properties<InvestorRow>> {
  return declared.InvestorRow.validator as unknown as z.ZodObject<
    Properties<InvestorRow>
  >;
}

export function LinkRowComparableInputSchema(): z.ZodObject<
  Properties<LinkRowComparableInput>
> {
  return declared.LinkRowComparableInput.validator as unknown as z.ZodObject<
    Properties<LinkRowComparableInput>
  >;
}

export function MarkRowEngagedInputSchema(): z.ZodObject<
  Properties<MarkRowEngagedInput>
> {
  return declared.MarkRowEngagedInput.validator as unknown as z.ZodObject<
    Properties<MarkRowEngagedInput>
  >;
}

export function RelistRowInputSchema(): z.ZodObject<
  Properties<RelistRowInput>
> {
  return declared.RelistRowInput.validator as unknown as z.ZodObject<
    Properties<RelistRowInput>
  >;
}

export function RemoveRowInputSchema(): z.ZodObject<
  Properties<RemoveRowInput>
> {
  return declared.RemoveRowInput.validator as unknown as z.ZodObject<
    Properties<RemoveRowInput>
  >;
}

export function SetRowThesisInputSchema(): z.ZodObject<
  Properties<SetRowThesisInput>
> {
  return declared.SetRowThesisInput.validator as unknown as z.ZodObject<
    Properties<SetRowThesisInput>
  >;
}

export function SetRowThesisNoteInputSchema(): z.ZodObject<
  Properties<SetRowThesisNoteInput>
> {
  return declared.SetRowThesisNoteInput.validator as unknown as z.ZodObject<
    Properties<SetRowThesisNoteInput>
  >;
}

export function ShortlistRowInputSchema(): z.ZodObject<
  Properties<ShortlistRowInput>
> {
  return declared.ShortlistRowInput.validator as unknown as z.ZodObject<
    Properties<ShortlistRowInput>
  >;
}

export function UnlinkRowComparableInputSchema(): z.ZodObject<
  Properties<UnlinkRowComparableInput>
> {
  return declared.UnlinkRowComparableInput.validator as unknown as z.ZodObject<
    Properties<UnlinkRowComparableInput>
  >;
}

export function UpdateRowInputSchema(): z.ZodObject<
  Properties<UpdateRowInput>
> {
  return declared.UpdateRowInput.validator as unknown as z.ZodObject<
    Properties<UpdateRowInput>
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

export const InvestorRowStateSchema = declared.InvestorRowState
  .validator as unknown as z.ZodEnum<{ [K in InvestorRowState]: K }>;

type Properties<T> = Required<{ [K in keyof T]: z.ZodType<T[K]> }>;
