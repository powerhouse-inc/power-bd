/**
 * Version 1 of the Opportunity document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The types and schemas, which read only ./definition.ts.
 * Written by ph migrate. New code can use OpportunityV1 and
 * DocumentOf<typeof OpportunityV1> from the model instead.
 */
import {
  BaseDocumentHeaderSchema,
  BaseDocumentStateSchema,
  type InputOf,
  type SourceOf,
} from "document-model";
import { z } from "zod";
import * as declared from "./definition.js";

export const opportunityDocumentType = "powerbd/opportunity";

type Mutable<T> = T extends readonly (infer TItem)[]
  ? Mutable<TItem>[]
  : T extends object
    ? { -readonly [K in keyof T]: Mutable<T[K]> }
    : T;

export type OpportunityState = Mutable<
  SourceOf<typeof declared.OpportunityState>
>;

export type VaultRef = Mutable<SourceOf<typeof declared.VaultRef>>;

export type Instrument = Mutable<SourceOf<typeof declared.Instrument>>;

export type Fit = Mutable<SourceOf<typeof declared.Fit>>;

export type OpportunityStatus = Mutable<
  SourceOf<typeof declared.OpportunityStatus>
>;

export type Blocked = Mutable<SourceOf<typeof declared.Blocked>>;

export type GoNoGo = Mutable<SourceOf<typeof declared.GoNoGo>>;

export type GoNoGoDecision = Mutable<SourceOf<typeof declared.GoNoGoDecision>>;

export type StepKind = Mutable<SourceOf<typeof declared.StepKind>>;

export type Step = Mutable<SourceOf<typeof declared.Step>>;

export type ConditionKind = Mutable<SourceOf<typeof declared.ConditionKind>>;

export type ConditionState = Mutable<SourceOf<typeof declared.ConditionState>>;

export type Condition = Mutable<SourceOf<typeof declared.Condition>>;

export type AttemptLimit = Mutable<SourceOf<typeof declared.AttemptLimit>>;

export type SubmissionResult = Mutable<
  SourceOf<typeof declared.SubmissionResult>
>;

export type SubmissionOutcome = Mutable<
  SourceOf<typeof declared.SubmissionOutcome>
>;

export type Submission = Mutable<SourceOf<typeof declared.Submission>>;

export type PartnerStatus = Mutable<SourceOf<typeof declared.PartnerStatus>>;

export type Partner = Mutable<SourceOf<typeof declared.Partner>>;

export type PersonRef = Mutable<SourceOf<typeof declared.PersonRef>>;

export type NextStep = Mutable<SourceOf<typeof declared.NextStep>>;

export type InteractionKind = Mutable<
  SourceOf<typeof declared.InteractionKind>
>;

export type InteractionStatus = Mutable<
  SourceOf<typeof declared.InteractionStatus>
>;

export type Interaction = Mutable<SourceOf<typeof declared.Interaction>>;

export type ContactLink = Mutable<SourceOf<typeof declared.ContactLink>>;

export type ReferenceKind = Mutable<SourceOf<typeof declared.ReferenceKind>>;

export type Reference = Mutable<SourceOf<typeof declared.Reference>>;

export type ConfidentialItem = Mutable<
  SourceOf<typeof declared.ConfidentialItem>
>;

export type InteractionOutcome = Mutable<
  SourceOf<typeof declared.InteractionOutcome>
>;

export type SetOpportunityDetailsInput = InputOf<
  typeof declared.SetOpportunityDetailsInput
>;

export type SetOpportunityDetailsProgrammeInput = InputOf<
  typeof declared.SetOpportunityDetailsProgrammeInput
>;

export type SetOwnerInput = InputOf<typeof declared.SetOwnerInput>;

export type SetFitInput = InputOf<typeof declared.SetFitInput>;

export type SetFitReasoningInput = InputOf<
  typeof declared.SetFitReasoningInput
>;

export type SetOpportunityStatusInput = InputOf<
  typeof declared.SetOpportunityStatusInput
>;

export type DecideGoNoGoInput = InputOf<typeof declared.DecideGoNoGoInput>;

export type SetBlockedInput = InputOf<typeof declared.SetBlockedInput>;

export type ClearBlockedInput = InputOf<typeof declared.ClearBlockedInput>;

export type SetDecideByInput = InputOf<typeof declared.SetDecideByInput>;

export type SetExpectedOpeningInput = InputOf<
  typeof declared.SetExpectedOpeningInput
>;

export type AddStepInput = InputOf<typeof declared.AddStepInput>;

export type UpdateStepInput = InputOf<typeof declared.UpdateStepInput>;

export type RemoveStepInput = InputOf<typeof declared.RemoveStepInput>;

export type TargetCutOffInput = InputOf<typeof declared.TargetCutOffInput>;

export type AddConditionInput = InputOf<typeof declared.AddConditionInput>;

export type AddConditionFactNoteInput = InputOf<
  typeof declared.AddConditionFactNoteInput
>;

export type UpdateConditionInput = InputOf<
  typeof declared.UpdateConditionInput
>;

export type UpdateConditionFactNoteInput = InputOf<
  typeof declared.UpdateConditionFactNoteInput
>;

export type RemoveConditionInput = InputOf<
  typeof declared.RemoveConditionInput
>;

export type MarkConditionInput = InputOf<typeof declared.MarkConditionInput>;

export type SetAttemptLimitInput = InputOf<
  typeof declared.SetAttemptLimitInput
>;

export type ClearAttemptLimitInput = InputOf<
  typeof declared.ClearAttemptLimitInput
>;

export type SetApplyingEntityInput = InputOf<
  typeof declared.SetApplyingEntityInput
>;

export type SetApplyingEntityEntityInput = InputOf<
  typeof declared.SetApplyingEntityEntityInput
>;

export type MarkSubmissionInput = InputOf<typeof declared.MarkSubmissionInput>;

export type RecordSubmissionOutcomeInput = InputOf<
  typeof declared.RecordSubmissionOutcomeInput
>;

export type SetCoordinatorInput = InputOf<typeof declared.SetCoordinatorInput>;

export type AddPartnerInput = InputOf<typeof declared.AddPartnerInput>;

export type UpdatePartnerInput = InputOf<typeof declared.UpdatePartnerInput>;

export type RemovePartnerInput = InputOf<typeof declared.RemovePartnerInput>;

export type AddNextStepInput = InputOf<typeof declared.AddNextStepInput>;

export type UpdateNextStepInput = InputOf<typeof declared.UpdateNextStepInput>;

export type CompleteNextStepInput = InputOf<
  typeof declared.CompleteNextStepInput
>;

export type ReopenNextStepInput = InputOf<typeof declared.ReopenNextStepInput>;

export type RemoveNextStepInput = InputOf<typeof declared.RemoveNextStepInput>;

export type AddInteractionInput = InputOf<typeof declared.AddInteractionInput>;

export type AddInteractionPersonInput = InputOf<
  typeof declared.AddInteractionPersonInput
>;

export type AddInteractionNotesSourceInput = InputOf<
  typeof declared.AddInteractionNotesSourceInput
>;

export type UpdateInteractionInput = InputOf<
  typeof declared.UpdateInteractionInput
>;

export type UpdateInteractionPersonInput = InputOf<
  typeof declared.UpdateInteractionPersonInput
>;

export type UpdateInteractionNotesSourceInput = InputOf<
  typeof declared.UpdateInteractionNotesSourceInput
>;

export type RemoveInteractionInput = InputOf<
  typeof declared.RemoveInteractionInput
>;

export type LinkContactInput = InputOf<typeof declared.LinkContactInput>;

export type UnlinkContactInput = InputOf<typeof declared.UnlinkContactInput>;

export type AddReferenceInput = InputOf<typeof declared.AddReferenceInput>;

export type RemoveReferenceInput = InputOf<
  typeof declared.RemoveReferenceInput
>;

export type AddConfidentialItemInput = InputOf<
  typeof declared.AddConfidentialItemInput
>;

export type RemoveConfidentialItemInput = InputOf<
  typeof declared.RemoveConfidentialItemInput
>;

export type SetInteractionOutcomeInput = InputOf<
  typeof declared.SetInteractionOutcomeInput
>;

export const OpportunityDocumentHeaderSchema = BaseDocumentHeaderSchema.extend({
  documentType: z.literal(opportunityDocumentType),
});

export const OpportunityPHStateSchema = BaseDocumentStateSchema.extend({
  global: declared.OpportunityState.validator,
});

export const OpportunityDocumentSchema = z.object({
  header: OpportunityDocumentHeaderSchema,
  state: OpportunityPHStateSchema,
  initialState: OpportunityPHStateSchema,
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

export function AddConditionFactNoteInputSchema(): z.ZodObject<
  Properties<AddConditionFactNoteInput>
> {
  return declared.AddConditionFactNoteInput.validator as unknown as z.ZodObject<
    Properties<AddConditionFactNoteInput>
  >;
}

export function AddConditionInputSchema(): z.ZodObject<
  Properties<AddConditionInput>
> {
  return declared.AddConditionInput.validator as unknown as z.ZodObject<
    Properties<AddConditionInput>
  >;
}

export function AddConfidentialItemInputSchema(): z.ZodObject<
  Properties<AddConfidentialItemInput>
> {
  return declared.AddConfidentialItemInput.validator as unknown as z.ZodObject<
    Properties<AddConfidentialItemInput>
  >;
}

export function AddInteractionInputSchema(): z.ZodObject<
  Properties<AddInteractionInput>
> {
  return declared.AddInteractionInput.validator as unknown as z.ZodObject<
    Properties<AddInteractionInput>
  >;
}

export function AddInteractionNotesSourceInputSchema(): z.ZodObject<
  Properties<AddInteractionNotesSourceInput>
> {
  return declared.AddInteractionNotesSourceInput
    .validator as unknown as z.ZodObject<
    Properties<AddInteractionNotesSourceInput>
  >;
}

export function AddInteractionPersonInputSchema(): z.ZodObject<
  Properties<AddInteractionPersonInput>
> {
  return declared.AddInteractionPersonInput.validator as unknown as z.ZodObject<
    Properties<AddInteractionPersonInput>
  >;
}

export function AddNextStepInputSchema(): z.ZodObject<
  Properties<AddNextStepInput>
> {
  return declared.AddNextStepInput.validator as unknown as z.ZodObject<
    Properties<AddNextStepInput>
  >;
}

export function AddPartnerInputSchema(): z.ZodObject<
  Properties<AddPartnerInput>
> {
  return declared.AddPartnerInput.validator as unknown as z.ZodObject<
    Properties<AddPartnerInput>
  >;
}

export function AddReferenceInputSchema(): z.ZodObject<
  Properties<AddReferenceInput>
> {
  return declared.AddReferenceInput.validator as unknown as z.ZodObject<
    Properties<AddReferenceInput>
  >;
}

export function AddStepInputSchema(): z.ZodObject<Properties<AddStepInput>> {
  return declared.AddStepInput.validator as unknown as z.ZodObject<
    Properties<AddStepInput>
  >;
}

export function AttemptLimitSchema(): z.ZodObject<Properties<AttemptLimit>> {
  return declared.AttemptLimit.validator as unknown as z.ZodObject<
    Properties<AttemptLimit>
  >;
}

export function BlockedSchema(): z.ZodObject<Properties<Blocked>> {
  return declared.Blocked.validator as unknown as z.ZodObject<
    Properties<Blocked>
  >;
}

export function ClearAttemptLimitInputSchema(): z.ZodObject<
  Properties<ClearAttemptLimitInput>
> {
  return declared.ClearAttemptLimitInput.validator as unknown as z.ZodObject<
    Properties<ClearAttemptLimitInput>
  >;
}

export function ClearBlockedInputSchema(): z.ZodObject<
  Properties<ClearBlockedInput>
> {
  return declared.ClearBlockedInput.validator as unknown as z.ZodObject<
    Properties<ClearBlockedInput>
  >;
}

export function CompleteNextStepInputSchema(): z.ZodObject<
  Properties<CompleteNextStepInput>
> {
  return declared.CompleteNextStepInput.validator as unknown as z.ZodObject<
    Properties<CompleteNextStepInput>
  >;
}

export function ConditionSchema(): z.ZodObject<Properties<Condition>> {
  return declared.Condition.validator as unknown as z.ZodObject<
    Properties<Condition>
  >;
}

export function ConfidentialItemSchema(): z.ZodObject<
  Properties<ConfidentialItem>
> {
  return declared.ConfidentialItem.validator as unknown as z.ZodObject<
    Properties<ConfidentialItem>
  >;
}

export function ContactLinkSchema(): z.ZodObject<Properties<ContactLink>> {
  return declared.ContactLink.validator as unknown as z.ZodObject<
    Properties<ContactLink>
  >;
}

export function DecideGoNoGoInputSchema(): z.ZodObject<
  Properties<DecideGoNoGoInput>
> {
  return declared.DecideGoNoGoInput.validator as unknown as z.ZodObject<
    Properties<DecideGoNoGoInput>
  >;
}

export function GoNoGoDecisionSchema(): z.ZodObject<
  Properties<GoNoGoDecision>
> {
  return declared.GoNoGoDecision.validator as unknown as z.ZodObject<
    Properties<GoNoGoDecision>
  >;
}

export function InteractionSchema(): z.ZodObject<Properties<Interaction>> {
  return declared.Interaction.validator as unknown as z.ZodObject<
    Properties<Interaction>
  >;
}

export function LinkContactInputSchema(): z.ZodObject<
  Properties<LinkContactInput>
> {
  return declared.LinkContactInput.validator as unknown as z.ZodObject<
    Properties<LinkContactInput>
  >;
}

export function MarkConditionInputSchema(): z.ZodObject<
  Properties<MarkConditionInput>
> {
  return declared.MarkConditionInput.validator as unknown as z.ZodObject<
    Properties<MarkConditionInput>
  >;
}

export function MarkSubmissionInputSchema(): z.ZodObject<
  Properties<MarkSubmissionInput>
> {
  return declared.MarkSubmissionInput.validator as unknown as z.ZodObject<
    Properties<MarkSubmissionInput>
  >;
}

export function NextStepSchema(): z.ZodObject<Properties<NextStep>> {
  return declared.NextStep.validator as unknown as z.ZodObject<
    Properties<NextStep>
  >;
}

export function OpportunityStateSchema(): z.ZodObject<
  Properties<OpportunityState>
> {
  return declared.OpportunityState.validator as unknown as z.ZodObject<
    Properties<OpportunityState>
  >;
}

export function PartnerSchema(): z.ZodObject<Properties<Partner>> {
  return declared.Partner.validator as unknown as z.ZodObject<
    Properties<Partner>
  >;
}

export function PersonRefSchema(): z.ZodObject<Properties<PersonRef>> {
  return declared.PersonRef.validator as unknown as z.ZodObject<
    Properties<PersonRef>
  >;
}

export function RecordSubmissionOutcomeInputSchema(): z.ZodObject<
  Properties<RecordSubmissionOutcomeInput>
> {
  return declared.RecordSubmissionOutcomeInput
    .validator as unknown as z.ZodObject<
    Properties<RecordSubmissionOutcomeInput>
  >;
}

export function ReferenceSchema(): z.ZodObject<Properties<Reference>> {
  return declared.Reference.validator as unknown as z.ZodObject<
    Properties<Reference>
  >;
}

export function RemoveConditionInputSchema(): z.ZodObject<
  Properties<RemoveConditionInput>
> {
  return declared.RemoveConditionInput.validator as unknown as z.ZodObject<
    Properties<RemoveConditionInput>
  >;
}

export function RemoveConfidentialItemInputSchema(): z.ZodObject<
  Properties<RemoveConfidentialItemInput>
> {
  return declared.RemoveConfidentialItemInput
    .validator as unknown as z.ZodObject<
    Properties<RemoveConfidentialItemInput>
  >;
}

export function RemoveInteractionInputSchema(): z.ZodObject<
  Properties<RemoveInteractionInput>
> {
  return declared.RemoveInteractionInput.validator as unknown as z.ZodObject<
    Properties<RemoveInteractionInput>
  >;
}

export function RemoveNextStepInputSchema(): z.ZodObject<
  Properties<RemoveNextStepInput>
> {
  return declared.RemoveNextStepInput.validator as unknown as z.ZodObject<
    Properties<RemoveNextStepInput>
  >;
}

export function RemovePartnerInputSchema(): z.ZodObject<
  Properties<RemovePartnerInput>
> {
  return declared.RemovePartnerInput.validator as unknown as z.ZodObject<
    Properties<RemovePartnerInput>
  >;
}

export function RemoveReferenceInputSchema(): z.ZodObject<
  Properties<RemoveReferenceInput>
> {
  return declared.RemoveReferenceInput.validator as unknown as z.ZodObject<
    Properties<RemoveReferenceInput>
  >;
}

export function RemoveStepInputSchema(): z.ZodObject<
  Properties<RemoveStepInput>
> {
  return declared.RemoveStepInput.validator as unknown as z.ZodObject<
    Properties<RemoveStepInput>
  >;
}

export function ReopenNextStepInputSchema(): z.ZodObject<
  Properties<ReopenNextStepInput>
> {
  return declared.ReopenNextStepInput.validator as unknown as z.ZodObject<
    Properties<ReopenNextStepInput>
  >;
}

export function SetApplyingEntityEntityInputSchema(): z.ZodObject<
  Properties<SetApplyingEntityEntityInput>
> {
  return declared.SetApplyingEntityEntityInput
    .validator as unknown as z.ZodObject<
    Properties<SetApplyingEntityEntityInput>
  >;
}

export function SetApplyingEntityInputSchema(): z.ZodObject<
  Properties<SetApplyingEntityInput>
> {
  return declared.SetApplyingEntityInput.validator as unknown as z.ZodObject<
    Properties<SetApplyingEntityInput>
  >;
}

export function SetAttemptLimitInputSchema(): z.ZodObject<
  Properties<SetAttemptLimitInput>
> {
  return declared.SetAttemptLimitInput.validator as unknown as z.ZodObject<
    Properties<SetAttemptLimitInput>
  >;
}

export function SetBlockedInputSchema(): z.ZodObject<
  Properties<SetBlockedInput>
> {
  return declared.SetBlockedInput.validator as unknown as z.ZodObject<
    Properties<SetBlockedInput>
  >;
}

export function SetCoordinatorInputSchema(): z.ZodObject<
  Properties<SetCoordinatorInput>
> {
  return declared.SetCoordinatorInput.validator as unknown as z.ZodObject<
    Properties<SetCoordinatorInput>
  >;
}

export function SetDecideByInputSchema(): z.ZodObject<
  Properties<SetDecideByInput>
> {
  return declared.SetDecideByInput.validator as unknown as z.ZodObject<
    Properties<SetDecideByInput>
  >;
}

export function SetExpectedOpeningInputSchema(): z.ZodObject<
  Properties<SetExpectedOpeningInput>
> {
  return declared.SetExpectedOpeningInput.validator as unknown as z.ZodObject<
    Properties<SetExpectedOpeningInput>
  >;
}

export function SetFitInputSchema(): z.ZodObject<Properties<SetFitInput>> {
  return declared.SetFitInput.validator as unknown as z.ZodObject<
    Properties<SetFitInput>
  >;
}

export function SetFitReasoningInputSchema(): z.ZodObject<
  Properties<SetFitReasoningInput>
> {
  return declared.SetFitReasoningInput.validator as unknown as z.ZodObject<
    Properties<SetFitReasoningInput>
  >;
}

export function SetInteractionOutcomeInputSchema(): z.ZodObject<
  Properties<SetInteractionOutcomeInput>
> {
  return declared.SetInteractionOutcomeInput
    .validator as unknown as z.ZodObject<
    Properties<SetInteractionOutcomeInput>
  >;
}

export function SetOpportunityDetailsInputSchema(): z.ZodObject<
  Properties<SetOpportunityDetailsInput>
> {
  return declared.SetOpportunityDetailsInput
    .validator as unknown as z.ZodObject<
    Properties<SetOpportunityDetailsInput>
  >;
}

export function SetOpportunityDetailsProgrammeInputSchema(): z.ZodObject<
  Properties<SetOpportunityDetailsProgrammeInput>
> {
  return declared.SetOpportunityDetailsProgrammeInput
    .validator as unknown as z.ZodObject<
    Properties<SetOpportunityDetailsProgrammeInput>
  >;
}

export function SetOpportunityStatusInputSchema(): z.ZodObject<
  Properties<SetOpportunityStatusInput>
> {
  return declared.SetOpportunityStatusInput.validator as unknown as z.ZodObject<
    Properties<SetOpportunityStatusInput>
  >;
}

export function SetOwnerInputSchema(): z.ZodObject<Properties<SetOwnerInput>> {
  return declared.SetOwnerInput.validator as unknown as z.ZodObject<
    Properties<SetOwnerInput>
  >;
}

export function StepSchema(): z.ZodObject<Properties<Step>> {
  return declared.Step.validator as unknown as z.ZodObject<Properties<Step>>;
}

export function SubmissionSchema(): z.ZodObject<Properties<Submission>> {
  return declared.Submission.validator as unknown as z.ZodObject<
    Properties<Submission>
  >;
}

export function SubmissionOutcomeSchema(): z.ZodObject<
  Properties<SubmissionOutcome>
> {
  return declared.SubmissionOutcome.validator as unknown as z.ZodObject<
    Properties<SubmissionOutcome>
  >;
}

export function TargetCutOffInputSchema(): z.ZodObject<
  Properties<TargetCutOffInput>
> {
  return declared.TargetCutOffInput.validator as unknown as z.ZodObject<
    Properties<TargetCutOffInput>
  >;
}

export function UnlinkContactInputSchema(): z.ZodObject<
  Properties<UnlinkContactInput>
> {
  return declared.UnlinkContactInput.validator as unknown as z.ZodObject<
    Properties<UnlinkContactInput>
  >;
}

export function UpdateConditionFactNoteInputSchema(): z.ZodObject<
  Properties<UpdateConditionFactNoteInput>
> {
  return declared.UpdateConditionFactNoteInput
    .validator as unknown as z.ZodObject<
    Properties<UpdateConditionFactNoteInput>
  >;
}

export function UpdateConditionInputSchema(): z.ZodObject<
  Properties<UpdateConditionInput>
> {
  return declared.UpdateConditionInput.validator as unknown as z.ZodObject<
    Properties<UpdateConditionInput>
  >;
}

export function UpdateInteractionInputSchema(): z.ZodObject<
  Properties<UpdateInteractionInput>
> {
  return declared.UpdateInteractionInput.validator as unknown as z.ZodObject<
    Properties<UpdateInteractionInput>
  >;
}

export function UpdateInteractionNotesSourceInputSchema(): z.ZodObject<
  Properties<UpdateInteractionNotesSourceInput>
> {
  return declared.UpdateInteractionNotesSourceInput
    .validator as unknown as z.ZodObject<
    Properties<UpdateInteractionNotesSourceInput>
  >;
}

export function UpdateInteractionPersonInputSchema(): z.ZodObject<
  Properties<UpdateInteractionPersonInput>
> {
  return declared.UpdateInteractionPersonInput
    .validator as unknown as z.ZodObject<
    Properties<UpdateInteractionPersonInput>
  >;
}

export function UpdateNextStepInputSchema(): z.ZodObject<
  Properties<UpdateNextStepInput>
> {
  return declared.UpdateNextStepInput.validator as unknown as z.ZodObject<
    Properties<UpdateNextStepInput>
  >;
}

export function UpdatePartnerInputSchema(): z.ZodObject<
  Properties<UpdatePartnerInput>
> {
  return declared.UpdatePartnerInput.validator as unknown as z.ZodObject<
    Properties<UpdatePartnerInput>
  >;
}

export function UpdateStepInputSchema(): z.ZodObject<
  Properties<UpdateStepInput>
> {
  return declared.UpdateStepInput.validator as unknown as z.ZodObject<
    Properties<UpdateStepInput>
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

export const ConditionKindSchema = declared.ConditionKind
  .validator as unknown as z.ZodEnum<{ [K in ConditionKind]: K }>;

export const ConditionStateSchema = declared.ConditionState
  .validator as unknown as z.ZodEnum<{ [K in ConditionState]: K }>;

export const FitSchema = declared.Fit.validator as unknown as z.ZodEnum<{
  [K in Fit]: K;
}>;

export const GoNoGoSchema = declared.GoNoGo.validator as unknown as z.ZodEnum<{
  [K in GoNoGo]: K;
}>;

export const InstrumentSchema = declared.Instrument
  .validator as unknown as z.ZodEnum<{ [K in Instrument]: K }>;

export const InteractionKindSchema = declared.InteractionKind
  .validator as unknown as z.ZodEnum<{ [K in InteractionKind]: K }>;

export const InteractionOutcomeSchema = declared.InteractionOutcome
  .validator as unknown as z.ZodEnum<{ [K in InteractionOutcome]: K }>;

export const InteractionStatusSchema = declared.InteractionStatus
  .validator as unknown as z.ZodEnum<{ [K in InteractionStatus]: K }>;

export const OpportunityStatusSchema = declared.OpportunityStatus
  .validator as unknown as z.ZodEnum<{ [K in OpportunityStatus]: K }>;

export const PartnerStatusSchema = declared.PartnerStatus
  .validator as unknown as z.ZodEnum<{ [K in PartnerStatus]: K }>;

export const ReferenceKindSchema = declared.ReferenceKind
  .validator as unknown as z.ZodEnum<{ [K in ReferenceKind]: K }>;

export const StepKindSchema = declared.StepKind
  .validator as unknown as z.ZodEnum<{ [K in StepKind]: K }>;

export const SubmissionResultSchema = declared.SubmissionResult
  .validator as unknown as z.ZodEnum<{ [K in SubmissionResult]: K }>;

type Properties<T> = Required<{ [K in keyof T]: z.ZodType<T[K]> }>;
