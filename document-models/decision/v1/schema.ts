/**
 * Version 1 of the Decision document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The types and schemas, which read only ./definition.ts.
 * Written by ph migrate. New code can use DecisionV1 and
 * DocumentOf<typeof DecisionV1> from the model instead.
 */
import {
  BaseDocumentHeaderSchema,
  BaseDocumentStateSchema,
  type InputOf,
  type SourceOf,
} from "document-model";
import { z } from "zod";
import * as declared from "./definition.js";

export const decisionDocumentType = "powerbd/decision";

type Mutable<T> = T extends readonly (infer TItem)[]
  ? Mutable<TItem>[]
  : T extends object
    ? { -readonly [K in keyof T]: Mutable<T[K]> }
    : T;

export type DecisionState = Mutable<SourceOf<typeof declared.DecisionState>>;

export type DecisionStatus = Mutable<SourceOf<typeof declared.DecisionStatus>>;

export type ReferenceKind = Mutable<SourceOf<typeof declared.ReferenceKind>>;

export type Reference = Mutable<SourceOf<typeof declared.Reference>>;

export type SetQuestionInput = InputOf<typeof declared.SetQuestionInput>;

export type SetDecisionOwnerInput = InputOf<
  typeof declared.SetDecisionOwnerInput
>;

export type SetDecideByInput = InputOf<typeof declared.SetDecideByInput>;

export type AnswerDecisionInput = InputOf<typeof declared.AnswerDecisionInput>;

export type ReopenDecisionInput = InputOf<typeof declared.ReopenDecisionInput>;

export type WithdrawDecisionInput = InputOf<
  typeof declared.WithdrawDecisionInput
>;

export type AddReferenceInput = InputOf<typeof declared.AddReferenceInput>;

export type RemoveReferenceInput = InputOf<
  typeof declared.RemoveReferenceInput
>;

export const DecisionDocumentHeaderSchema = BaseDocumentHeaderSchema.extend({
  documentType: z.literal(decisionDocumentType),
});

export const DecisionPHStateSchema = BaseDocumentStateSchema.extend({
  global: declared.DecisionState.validator,
});

export const DecisionDocumentSchema = z.object({
  header: DecisionDocumentHeaderSchema,
  state: DecisionPHStateSchema,
  initialState: DecisionPHStateSchema,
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

export function AddReferenceInputSchema(): z.ZodObject<
  Properties<AddReferenceInput>
> {
  return declared.AddReferenceInput.validator as unknown as z.ZodObject<
    Properties<AddReferenceInput>
  >;
}

export function AnswerDecisionInputSchema(): z.ZodObject<
  Properties<AnswerDecisionInput>
> {
  return declared.AnswerDecisionInput.validator as unknown as z.ZodObject<
    Properties<AnswerDecisionInput>
  >;
}

export function DecisionStateSchema(): z.ZodObject<Properties<DecisionState>> {
  return declared.DecisionState.validator as unknown as z.ZodObject<
    Properties<DecisionState>
  >;
}

export function ReferenceSchema(): z.ZodObject<Properties<Reference>> {
  return declared.Reference.validator as unknown as z.ZodObject<
    Properties<Reference>
  >;
}

export function RemoveReferenceInputSchema(): z.ZodObject<
  Properties<RemoveReferenceInput>
> {
  return declared.RemoveReferenceInput.validator as unknown as z.ZodObject<
    Properties<RemoveReferenceInput>
  >;
}

export function ReopenDecisionInputSchema(): z.ZodObject<
  Properties<ReopenDecisionInput>
> {
  return declared.ReopenDecisionInput.validator as unknown as z.ZodObject<
    Properties<ReopenDecisionInput>
  >;
}

export function SetDecideByInputSchema(): z.ZodObject<
  Properties<SetDecideByInput>
> {
  return declared.SetDecideByInput.validator as unknown as z.ZodObject<
    Properties<SetDecideByInput>
  >;
}

export function SetDecisionOwnerInputSchema(): z.ZodObject<
  Properties<SetDecisionOwnerInput>
> {
  return declared.SetDecisionOwnerInput.validator as unknown as z.ZodObject<
    Properties<SetDecisionOwnerInput>
  >;
}

export function SetQuestionInputSchema(): z.ZodObject<
  Properties<SetQuestionInput>
> {
  return declared.SetQuestionInput.validator as unknown as z.ZodObject<
    Properties<SetQuestionInput>
  >;
}

export function WithdrawDecisionInputSchema(): z.ZodObject<
  Properties<WithdrawDecisionInput>
> {
  return declared.WithdrawDecisionInput.validator as unknown as z.ZodObject<
    Properties<WithdrawDecisionInput>
  >;
}

export type definedNonNullAny = {};

export const isDefinedNonNullAny = (v: any): v is definedNonNullAny =>
  v !== undefined && v !== null;

export const definedNonNullAnySchema = z
  .any()
  .refine((v) => isDefinedNonNullAny(v));

export const DecisionStatusSchema = declared.DecisionStatus
  .validator as unknown as z.ZodEnum<{ [K in DecisionStatus]: K }>;

export const ReferenceKindSchema = declared.ReferenceKind
  .validator as unknown as z.ZodEnum<{ [K in ReferenceKind]: K }>;

type Properties<T> = Required<{ [K in keyof T]: z.ZodType<T[K]> }>;
