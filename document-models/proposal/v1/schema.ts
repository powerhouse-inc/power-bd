/**
 * Version 1 of the Proposal document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The types and schemas, which read only ./definition.ts.
 * Written by ph migrate. New code can use ProposalV1 and
 * DocumentOf<typeof ProposalV1> from the model instead.
 */
import {
  BaseDocumentHeaderSchema,
  BaseDocumentStateSchema,
  type InputOf,
  type SourceOf,
} from "document-model";
import { z } from "zod";
import * as declared from "./definition.js";

export const proposalDocumentType = "powerbd/proposal";

type Mutable<T> = T extends readonly (infer TItem)[]
  ? Mutable<TItem>[]
  : T extends object
    ? { -readonly [K in keyof T]: Mutable<T[K]> }
    : T;

export type ProposalState = Mutable<SourceOf<typeof declared.ProposalState>>;

export type Recipient = Mutable<SourceOf<typeof declared.Recipient>>;

export type VaultRef = Mutable<SourceOf<typeof declared.VaultRef>>;

export type FileRef = Mutable<SourceOf<typeof declared.FileRef>>;

export type ProposalStatus = Mutable<SourceOf<typeof declared.ProposalStatus>>;

export type ReferenceKind = Mutable<SourceOf<typeof declared.ReferenceKind>>;

export type Reference = Mutable<SourceOf<typeof declared.Reference>>;

export type Package = Mutable<SourceOf<typeof declared.Package>>;

export type Pricing = Mutable<SourceOf<typeof declared.Pricing>>;

export type RecurringPeriod = Mutable<
  SourceOf<typeof declared.RecurringPeriod>
>;

export type RateUnit = Mutable<SourceOf<typeof declared.RateUnit>>;

export type DeliverablePrice = Mutable<
  SourceOf<typeof declared.DeliverablePrice>
>;

export type Deliverable = Mutable<SourceOf<typeof declared.Deliverable>>;

export type Adjustment = Mutable<SourceOf<typeof declared.Adjustment>>;

export type Option = Mutable<SourceOf<typeof declared.Option>>;

export type PaymentTrigger = Mutable<SourceOf<typeof declared.PaymentTrigger>>;

export type PaymentStep = Mutable<SourceOf<typeof declared.PaymentStep>>;

export type Actor = Mutable<SourceOf<typeof declared.Actor>>;

export type UseCase = Mutable<SourceOf<typeof declared.UseCase>>;

export type BoundaryKind = Mutable<SourceOf<typeof declared.BoundaryKind>>;

export type Boundary = Mutable<SourceOf<typeof declared.Boundary>>;

export type SectionKind = Mutable<SourceOf<typeof declared.SectionKind>>;

export type Section = Mutable<SourceOf<typeof declared.Section>>;

export type ClauseKind = Mutable<SourceOf<typeof declared.ClauseKind>>;

export type Clause = Mutable<SourceOf<typeof declared.Clause>>;

export type AnnexKind = Mutable<SourceOf<typeof declared.AnnexKind>>;

export type Annex = Mutable<SourceOf<typeof declared.Annex>>;

export type FigureAnchorKind = Mutable<
  SourceOf<typeof declared.FigureAnchorKind>
>;

export type Figure = Mutable<SourceOf<typeof declared.Figure>>;

export type SetProposalDetailsInput = InputOf<
  typeof declared.SetProposalDetailsInput
>;

export type SetProposalPartiesInput = InputOf<
  typeof declared.SetProposalPartiesInput
>;

export type SetProposalPartiesRecipientInput = InputOf<
  typeof declared.SetProposalPartiesRecipientInput
>;

export type SetProposalPartiesContractingEntityInput = InputOf<
  typeof declared.SetProposalPartiesContractingEntityInput
>;

export type ApproveProposalInput = InputOf<
  typeof declared.ApproveProposalInput
>;

export type ReopenProposalInput = InputOf<typeof declared.ReopenProposalInput>;

export type MarkProposalSentInput = InputOf<
  typeof declared.MarkProposalSentInput
>;

export type MarkProposalSentCopyInput = InputOf<
  typeof declared.MarkProposalSentCopyInput
>;

export type SetSentCopyInput = InputOf<typeof declared.SetSentCopyInput>;

export type SetSentCopyFileInput = InputOf<
  typeof declared.SetSentCopyFileInput
>;

export type RecordProposalAnswerInput = InputOf<
  typeof declared.RecordProposalAnswerInput
>;

export type SetSignedCopyInput = InputOf<typeof declared.SetSignedCopyInput>;

export type SetSignedCopyFileInput = InputOf<
  typeof declared.SetSignedCopyFileInput
>;

export type WithdrawProposalInput = InputOf<
  typeof declared.WithdrawProposalInput
>;

export type SupersedeProposalInput = InputOf<
  typeof declared.SupersedeProposalInput
>;

export type AddReferenceInput = InputOf<typeof declared.AddReferenceInput>;

export type RemoveReferenceInput = InputOf<
  typeof declared.RemoveReferenceInput
>;

export type AddPackageInput = InputOf<typeof declared.AddPackageInput>;

export type UpdatePackageInput = InputOf<typeof declared.UpdatePackageInput>;

export type RemovePackageInput = InputOf<typeof declared.RemovePackageInput>;

export type ReorderPackagesInput = InputOf<
  typeof declared.ReorderPackagesInput
>;

export type AddDeliverableInput = InputOf<typeof declared.AddDeliverableInput>;

export type UpdateDeliverableInput = InputOf<
  typeof declared.UpdateDeliverableInput
>;

export type SetDeliverablePriceInput = InputOf<
  typeof declared.SetDeliverablePriceInput
>;

export type RemoveDeliverableInput = InputOf<
  typeof declared.RemoveDeliverableInput
>;

export type ReorderDeliverablesInput = InputOf<
  typeof declared.ReorderDeliverablesInput
>;

export type AddOptionInput = InputOf<typeof declared.AddOptionInput>;

export type UpdateOptionInput = InputOf<typeof declared.UpdateOptionInput>;

export type RemoveOptionInput = InputOf<typeof declared.RemoveOptionInput>;

export type AddAdjustmentInput = InputOf<typeof declared.AddAdjustmentInput>;

export type RemoveAdjustmentInput = InputOf<
  typeof declared.RemoveAdjustmentInput
>;

export type AddPaymentStepInput = InputOf<typeof declared.AddPaymentStepInput>;

export type UpdatePaymentStepInput = InputOf<
  typeof declared.UpdatePaymentStepInput
>;

export type RemovePaymentStepInput = InputOf<
  typeof declared.RemovePaymentStepInput
>;

export type AddActorInput = InputOf<typeof declared.AddActorInput>;

export type UpdateActorInput = InputOf<typeof declared.UpdateActorInput>;

export type RemoveActorInput = InputOf<typeof declared.RemoveActorInput>;

export type AddUseCaseInput = InputOf<typeof declared.AddUseCaseInput>;

export type UpdateUseCaseInput = InputOf<typeof declared.UpdateUseCaseInput>;

export type RemoveUseCaseInput = InputOf<typeof declared.RemoveUseCaseInput>;

export type AddBoundaryInput = InputOf<typeof declared.AddBoundaryInput>;

export type UpdateBoundaryInput = InputOf<typeof declared.UpdateBoundaryInput>;

export type RemoveBoundaryInput = InputOf<typeof declared.RemoveBoundaryInput>;

export type AddSectionInput = InputOf<typeof declared.AddSectionInput>;

export type UpdateSectionInput = InputOf<typeof declared.UpdateSectionInput>;

export type RemoveSectionInput = InputOf<typeof declared.RemoveSectionInput>;

export type ReorderSectionsInput = InputOf<
  typeof declared.ReorderSectionsInput
>;

export type AddClauseInput = InputOf<typeof declared.AddClauseInput>;

export type UpdateClauseInput = InputOf<typeof declared.UpdateClauseInput>;

export type RemoveClauseInput = InputOf<typeof declared.RemoveClauseInput>;

export type ReorderClausesInput = InputOf<typeof declared.ReorderClausesInput>;

export type AddAnnexInput = InputOf<typeof declared.AddAnnexInput>;

export type UpdateAnnexInput = InputOf<typeof declared.UpdateAnnexInput>;

export type RemoveAnnexInput = InputOf<typeof declared.RemoveAnnexInput>;

export type AddFigureInput = InputOf<typeof declared.AddFigureInput>;

export type AddFigureFileInput = InputOf<typeof declared.AddFigureFileInput>;

export type UpdateFigureInput = InputOf<typeof declared.UpdateFigureInput>;

export type UpdateFigureFileInput = InputOf<
  typeof declared.UpdateFigureFileInput
>;

export type RemoveFigureInput = InputOf<typeof declared.RemoveFigureInput>;

export type ReorderFiguresInput = InputOf<typeof declared.ReorderFiguresInput>;

export const ProposalDocumentHeaderSchema = BaseDocumentHeaderSchema.extend({
  documentType: z.literal(proposalDocumentType),
});

export const ProposalPHStateSchema = BaseDocumentStateSchema.extend({
  global: declared.ProposalState.validator,
});

export const ProposalDocumentSchema = z.object({
  header: ProposalDocumentHeaderSchema,
  state: ProposalPHStateSchema,
  initialState: ProposalPHStateSchema,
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

export function ActorSchema(): z.ZodObject<Properties<Actor>> {
  return declared.Actor.validator as unknown as z.ZodObject<Properties<Actor>>;
}

export function AddActorInputSchema(): z.ZodObject<Properties<AddActorInput>> {
  return declared.AddActorInput.validator as unknown as z.ZodObject<
    Properties<AddActorInput>
  >;
}

export function AddAdjustmentInputSchema(): z.ZodObject<
  Properties<AddAdjustmentInput>
> {
  return declared.AddAdjustmentInput.validator as unknown as z.ZodObject<
    Properties<AddAdjustmentInput>
  >;
}

export function AddAnnexInputSchema(): z.ZodObject<Properties<AddAnnexInput>> {
  return declared.AddAnnexInput.validator as unknown as z.ZodObject<
    Properties<AddAnnexInput>
  >;
}

export function AddBoundaryInputSchema(): z.ZodObject<
  Properties<AddBoundaryInput>
> {
  return declared.AddBoundaryInput.validator as unknown as z.ZodObject<
    Properties<AddBoundaryInput>
  >;
}

export function AddClauseInputSchema(): z.ZodObject<
  Properties<AddClauseInput>
> {
  return declared.AddClauseInput.validator as unknown as z.ZodObject<
    Properties<AddClauseInput>
  >;
}

export function AddDeliverableInputSchema(): z.ZodObject<
  Properties<AddDeliverableInput>
> {
  return declared.AddDeliverableInput.validator as unknown as z.ZodObject<
    Properties<AddDeliverableInput>
  >;
}

export function AddFigureFileInputSchema(): z.ZodObject<
  Properties<AddFigureFileInput>
> {
  return declared.AddFigureFileInput.validator as unknown as z.ZodObject<
    Properties<AddFigureFileInput>
  >;
}

export function AddFigureInputSchema(): z.ZodObject<
  Properties<AddFigureInput>
> {
  return declared.AddFigureInput.validator as unknown as z.ZodObject<
    Properties<AddFigureInput>
  >;
}

export function AddOptionInputSchema(): z.ZodObject<
  Properties<AddOptionInput>
> {
  return declared.AddOptionInput.validator as unknown as z.ZodObject<
    Properties<AddOptionInput>
  >;
}

export function AddPackageInputSchema(): z.ZodObject<
  Properties<AddPackageInput>
> {
  return declared.AddPackageInput.validator as unknown as z.ZodObject<
    Properties<AddPackageInput>
  >;
}

export function AddPaymentStepInputSchema(): z.ZodObject<
  Properties<AddPaymentStepInput>
> {
  return declared.AddPaymentStepInput.validator as unknown as z.ZodObject<
    Properties<AddPaymentStepInput>
  >;
}

export function AddReferenceInputSchema(): z.ZodObject<
  Properties<AddReferenceInput>
> {
  return declared.AddReferenceInput.validator as unknown as z.ZodObject<
    Properties<AddReferenceInput>
  >;
}

export function AddSectionInputSchema(): z.ZodObject<
  Properties<AddSectionInput>
> {
  return declared.AddSectionInput.validator as unknown as z.ZodObject<
    Properties<AddSectionInput>
  >;
}

export function AddUseCaseInputSchema(): z.ZodObject<
  Properties<AddUseCaseInput>
> {
  return declared.AddUseCaseInput.validator as unknown as z.ZodObject<
    Properties<AddUseCaseInput>
  >;
}

export function AdjustmentSchema(): z.ZodObject<Properties<Adjustment>> {
  return declared.Adjustment.validator as unknown as z.ZodObject<
    Properties<Adjustment>
  >;
}

export function AnnexSchema(): z.ZodObject<Properties<Annex>> {
  return declared.Annex.validator as unknown as z.ZodObject<Properties<Annex>>;
}

export function ApproveProposalInputSchema(): z.ZodObject<
  Properties<ApproveProposalInput>
> {
  return declared.ApproveProposalInput.validator as unknown as z.ZodObject<
    Properties<ApproveProposalInput>
  >;
}

export function BoundarySchema(): z.ZodObject<Properties<Boundary>> {
  return declared.Boundary.validator as unknown as z.ZodObject<
    Properties<Boundary>
  >;
}

export function ClauseSchema(): z.ZodObject<Properties<Clause>> {
  return declared.Clause.validator as unknown as z.ZodObject<
    Properties<Clause>
  >;
}

export function DeliverableSchema(): z.ZodObject<Properties<Deliverable>> {
  return declared.Deliverable.validator as unknown as z.ZodObject<
    Properties<Deliverable>
  >;
}

export function DeliverablePriceSchema(): z.ZodObject<
  Properties<DeliverablePrice>
> {
  return declared.DeliverablePrice.validator as unknown as z.ZodObject<
    Properties<DeliverablePrice>
  >;
}

export function FigureSchema(): z.ZodObject<Properties<Figure>> {
  return declared.Figure.validator as unknown as z.ZodObject<
    Properties<Figure>
  >;
}

export function FileRefSchema(): z.ZodObject<Properties<FileRef>> {
  return declared.FileRef.validator as unknown as z.ZodObject<
    Properties<FileRef>
  >;
}

export function MarkProposalSentCopyInputSchema(): z.ZodObject<
  Properties<MarkProposalSentCopyInput>
> {
  return declared.MarkProposalSentCopyInput.validator as unknown as z.ZodObject<
    Properties<MarkProposalSentCopyInput>
  >;
}

export function MarkProposalSentInputSchema(): z.ZodObject<
  Properties<MarkProposalSentInput>
> {
  return declared.MarkProposalSentInput.validator as unknown as z.ZodObject<
    Properties<MarkProposalSentInput>
  >;
}

export function OptionSchema(): z.ZodObject<Properties<Option>> {
  return declared.Option.validator as unknown as z.ZodObject<
    Properties<Option>
  >;
}

export function PackageSchema(): z.ZodObject<Properties<Package>> {
  return declared.Package.validator as unknown as z.ZodObject<
    Properties<Package>
  >;
}

export function PaymentStepSchema(): z.ZodObject<Properties<PaymentStep>> {
  return declared.PaymentStep.validator as unknown as z.ZodObject<
    Properties<PaymentStep>
  >;
}

export function ProposalStateSchema(): z.ZodObject<Properties<ProposalState>> {
  return declared.ProposalState.validator as unknown as z.ZodObject<
    Properties<ProposalState>
  >;
}

export function RecipientSchema(): z.ZodObject<Properties<Recipient>> {
  return declared.Recipient.validator as unknown as z.ZodObject<
    Properties<Recipient>
  >;
}

export function RecordProposalAnswerInputSchema(): z.ZodObject<
  Properties<RecordProposalAnswerInput>
> {
  return declared.RecordProposalAnswerInput.validator as unknown as z.ZodObject<
    Properties<RecordProposalAnswerInput>
  >;
}

export function ReferenceSchema(): z.ZodObject<Properties<Reference>> {
  return declared.Reference.validator as unknown as z.ZodObject<
    Properties<Reference>
  >;
}

export function RemoveActorInputSchema(): z.ZodObject<
  Properties<RemoveActorInput>
> {
  return declared.RemoveActorInput.validator as unknown as z.ZodObject<
    Properties<RemoveActorInput>
  >;
}

export function RemoveAdjustmentInputSchema(): z.ZodObject<
  Properties<RemoveAdjustmentInput>
> {
  return declared.RemoveAdjustmentInput.validator as unknown as z.ZodObject<
    Properties<RemoveAdjustmentInput>
  >;
}

export function RemoveAnnexInputSchema(): z.ZodObject<
  Properties<RemoveAnnexInput>
> {
  return declared.RemoveAnnexInput.validator as unknown as z.ZodObject<
    Properties<RemoveAnnexInput>
  >;
}

export function RemoveBoundaryInputSchema(): z.ZodObject<
  Properties<RemoveBoundaryInput>
> {
  return declared.RemoveBoundaryInput.validator as unknown as z.ZodObject<
    Properties<RemoveBoundaryInput>
  >;
}

export function RemoveClauseInputSchema(): z.ZodObject<
  Properties<RemoveClauseInput>
> {
  return declared.RemoveClauseInput.validator as unknown as z.ZodObject<
    Properties<RemoveClauseInput>
  >;
}

export function RemoveDeliverableInputSchema(): z.ZodObject<
  Properties<RemoveDeliverableInput>
> {
  return declared.RemoveDeliverableInput.validator as unknown as z.ZodObject<
    Properties<RemoveDeliverableInput>
  >;
}

export function RemoveFigureInputSchema(): z.ZodObject<
  Properties<RemoveFigureInput>
> {
  return declared.RemoveFigureInput.validator as unknown as z.ZodObject<
    Properties<RemoveFigureInput>
  >;
}

export function RemoveOptionInputSchema(): z.ZodObject<
  Properties<RemoveOptionInput>
> {
  return declared.RemoveOptionInput.validator as unknown as z.ZodObject<
    Properties<RemoveOptionInput>
  >;
}

export function RemovePackageInputSchema(): z.ZodObject<
  Properties<RemovePackageInput>
> {
  return declared.RemovePackageInput.validator as unknown as z.ZodObject<
    Properties<RemovePackageInput>
  >;
}

export function RemovePaymentStepInputSchema(): z.ZodObject<
  Properties<RemovePaymentStepInput>
> {
  return declared.RemovePaymentStepInput.validator as unknown as z.ZodObject<
    Properties<RemovePaymentStepInput>
  >;
}

export function RemoveReferenceInputSchema(): z.ZodObject<
  Properties<RemoveReferenceInput>
> {
  return declared.RemoveReferenceInput.validator as unknown as z.ZodObject<
    Properties<RemoveReferenceInput>
  >;
}

export function RemoveSectionInputSchema(): z.ZodObject<
  Properties<RemoveSectionInput>
> {
  return declared.RemoveSectionInput.validator as unknown as z.ZodObject<
    Properties<RemoveSectionInput>
  >;
}

export function RemoveUseCaseInputSchema(): z.ZodObject<
  Properties<RemoveUseCaseInput>
> {
  return declared.RemoveUseCaseInput.validator as unknown as z.ZodObject<
    Properties<RemoveUseCaseInput>
  >;
}

export function ReopenProposalInputSchema(): z.ZodObject<
  Properties<ReopenProposalInput>
> {
  return declared.ReopenProposalInput.validator as unknown as z.ZodObject<
    Properties<ReopenProposalInput>
  >;
}

export function ReorderClausesInputSchema(): z.ZodObject<
  Properties<ReorderClausesInput>
> {
  return declared.ReorderClausesInput.validator as unknown as z.ZodObject<
    Properties<ReorderClausesInput>
  >;
}

export function ReorderDeliverablesInputSchema(): z.ZodObject<
  Properties<ReorderDeliverablesInput>
> {
  return declared.ReorderDeliverablesInput.validator as unknown as z.ZodObject<
    Properties<ReorderDeliverablesInput>
  >;
}

export function ReorderFiguresInputSchema(): z.ZodObject<
  Properties<ReorderFiguresInput>
> {
  return declared.ReorderFiguresInput.validator as unknown as z.ZodObject<
    Properties<ReorderFiguresInput>
  >;
}

export function ReorderPackagesInputSchema(): z.ZodObject<
  Properties<ReorderPackagesInput>
> {
  return declared.ReorderPackagesInput.validator as unknown as z.ZodObject<
    Properties<ReorderPackagesInput>
  >;
}

export function ReorderSectionsInputSchema(): z.ZodObject<
  Properties<ReorderSectionsInput>
> {
  return declared.ReorderSectionsInput.validator as unknown as z.ZodObject<
    Properties<ReorderSectionsInput>
  >;
}

export function SectionSchema(): z.ZodObject<Properties<Section>> {
  return declared.Section.validator as unknown as z.ZodObject<
    Properties<Section>
  >;
}

export function SetDeliverablePriceInputSchema(): z.ZodObject<
  Properties<SetDeliverablePriceInput>
> {
  return declared.SetDeliverablePriceInput.validator as unknown as z.ZodObject<
    Properties<SetDeliverablePriceInput>
  >;
}

export function SetProposalDetailsInputSchema(): z.ZodObject<
  Properties<SetProposalDetailsInput>
> {
  return declared.SetProposalDetailsInput.validator as unknown as z.ZodObject<
    Properties<SetProposalDetailsInput>
  >;
}

export function SetProposalPartiesContractingEntityInputSchema(): z.ZodObject<
  Properties<SetProposalPartiesContractingEntityInput>
> {
  return declared.SetProposalPartiesContractingEntityInput
    .validator as unknown as z.ZodObject<
    Properties<SetProposalPartiesContractingEntityInput>
  >;
}

export function SetProposalPartiesInputSchema(): z.ZodObject<
  Properties<SetProposalPartiesInput>
> {
  return declared.SetProposalPartiesInput.validator as unknown as z.ZodObject<
    Properties<SetProposalPartiesInput>
  >;
}

export function SetProposalPartiesRecipientInputSchema(): z.ZodObject<
  Properties<SetProposalPartiesRecipientInput>
> {
  return declared.SetProposalPartiesRecipientInput
    .validator as unknown as z.ZodObject<
    Properties<SetProposalPartiesRecipientInput>
  >;
}

export function SetSentCopyFileInputSchema(): z.ZodObject<
  Properties<SetSentCopyFileInput>
> {
  return declared.SetSentCopyFileInput.validator as unknown as z.ZodObject<
    Properties<SetSentCopyFileInput>
  >;
}

export function SetSentCopyInputSchema(): z.ZodObject<
  Properties<SetSentCopyInput>
> {
  return declared.SetSentCopyInput.validator as unknown as z.ZodObject<
    Properties<SetSentCopyInput>
  >;
}

export function SetSignedCopyFileInputSchema(): z.ZodObject<
  Properties<SetSignedCopyFileInput>
> {
  return declared.SetSignedCopyFileInput.validator as unknown as z.ZodObject<
    Properties<SetSignedCopyFileInput>
  >;
}

export function SetSignedCopyInputSchema(): z.ZodObject<
  Properties<SetSignedCopyInput>
> {
  return declared.SetSignedCopyInput.validator as unknown as z.ZodObject<
    Properties<SetSignedCopyInput>
  >;
}

export function SupersedeProposalInputSchema(): z.ZodObject<
  Properties<SupersedeProposalInput>
> {
  return declared.SupersedeProposalInput.validator as unknown as z.ZodObject<
    Properties<SupersedeProposalInput>
  >;
}

export function UpdateActorInputSchema(): z.ZodObject<
  Properties<UpdateActorInput>
> {
  return declared.UpdateActorInput.validator as unknown as z.ZodObject<
    Properties<UpdateActorInput>
  >;
}

export function UpdateAnnexInputSchema(): z.ZodObject<
  Properties<UpdateAnnexInput>
> {
  return declared.UpdateAnnexInput.validator as unknown as z.ZodObject<
    Properties<UpdateAnnexInput>
  >;
}

export function UpdateBoundaryInputSchema(): z.ZodObject<
  Properties<UpdateBoundaryInput>
> {
  return declared.UpdateBoundaryInput.validator as unknown as z.ZodObject<
    Properties<UpdateBoundaryInput>
  >;
}

export function UpdateClauseInputSchema(): z.ZodObject<
  Properties<UpdateClauseInput>
> {
  return declared.UpdateClauseInput.validator as unknown as z.ZodObject<
    Properties<UpdateClauseInput>
  >;
}

export function UpdateDeliverableInputSchema(): z.ZodObject<
  Properties<UpdateDeliverableInput>
> {
  return declared.UpdateDeliverableInput.validator as unknown as z.ZodObject<
    Properties<UpdateDeliverableInput>
  >;
}

export function UpdateFigureFileInputSchema(): z.ZodObject<
  Properties<UpdateFigureFileInput>
> {
  return declared.UpdateFigureFileInput.validator as unknown as z.ZodObject<
    Properties<UpdateFigureFileInput>
  >;
}

export function UpdateFigureInputSchema(): z.ZodObject<
  Properties<UpdateFigureInput>
> {
  return declared.UpdateFigureInput.validator as unknown as z.ZodObject<
    Properties<UpdateFigureInput>
  >;
}

export function UpdateOptionInputSchema(): z.ZodObject<
  Properties<UpdateOptionInput>
> {
  return declared.UpdateOptionInput.validator as unknown as z.ZodObject<
    Properties<UpdateOptionInput>
  >;
}

export function UpdatePackageInputSchema(): z.ZodObject<
  Properties<UpdatePackageInput>
> {
  return declared.UpdatePackageInput.validator as unknown as z.ZodObject<
    Properties<UpdatePackageInput>
  >;
}

export function UpdatePaymentStepInputSchema(): z.ZodObject<
  Properties<UpdatePaymentStepInput>
> {
  return declared.UpdatePaymentStepInput.validator as unknown as z.ZodObject<
    Properties<UpdatePaymentStepInput>
  >;
}

export function UpdateSectionInputSchema(): z.ZodObject<
  Properties<UpdateSectionInput>
> {
  return declared.UpdateSectionInput.validator as unknown as z.ZodObject<
    Properties<UpdateSectionInput>
  >;
}

export function UpdateUseCaseInputSchema(): z.ZodObject<
  Properties<UpdateUseCaseInput>
> {
  return declared.UpdateUseCaseInput.validator as unknown as z.ZodObject<
    Properties<UpdateUseCaseInput>
  >;
}

export function UseCaseSchema(): z.ZodObject<Properties<UseCase>> {
  return declared.UseCase.validator as unknown as z.ZodObject<
    Properties<UseCase>
  >;
}

export function VaultRefSchema(): z.ZodObject<Properties<VaultRef>> {
  return declared.VaultRef.validator as unknown as z.ZodObject<
    Properties<VaultRef>
  >;
}

export function WithdrawProposalInputSchema(): z.ZodObject<
  Properties<WithdrawProposalInput>
> {
  return declared.WithdrawProposalInput.validator as unknown as z.ZodObject<
    Properties<WithdrawProposalInput>
  >;
}

export type definedNonNullAny = {};

export const isDefinedNonNullAny = (v: any): v is definedNonNullAny =>
  v !== undefined && v !== null;

export const definedNonNullAnySchema = z
  .any()
  .refine((v) => isDefinedNonNullAny(v));

export const AnnexKindSchema = declared.AnnexKind
  .validator as unknown as z.ZodEnum<{ [K in AnnexKind]: K }>;

export const BoundaryKindSchema = declared.BoundaryKind
  .validator as unknown as z.ZodEnum<{ [K in BoundaryKind]: K }>;

export const ClauseKindSchema = declared.ClauseKind
  .validator as unknown as z.ZodEnum<{ [K in ClauseKind]: K }>;

export const FigureAnchorKindSchema = declared.FigureAnchorKind
  .validator as unknown as z.ZodEnum<{ [K in FigureAnchorKind]: K }>;

export const PaymentTriggerSchema = declared.PaymentTrigger
  .validator as unknown as z.ZodEnum<{ [K in PaymentTrigger]: K }>;

export const PricingSchema = declared.Pricing
  .validator as unknown as z.ZodEnum<{ [K in Pricing]: K }>;

export const ProposalStatusSchema = declared.ProposalStatus
  .validator as unknown as z.ZodEnum<{ [K in ProposalStatus]: K }>;

export const RateUnitSchema = declared.RateUnit
  .validator as unknown as z.ZodEnum<{ [K in RateUnit]: K }>;

export const RecurringPeriodSchema = declared.RecurringPeriod
  .validator as unknown as z.ZodEnum<{ [K in RecurringPeriod]: K }>;

export const ReferenceKindSchema = declared.ReferenceKind
  .validator as unknown as z.ZodEnum<{ [K in ReferenceKind]: K }>;

export const SectionKindSchema = declared.SectionKind
  .validator as unknown as z.ZodEnum<{ [K in SectionKind]: K }>;

type Properties<T> = Required<{ [K in keyof T]: z.ZodType<T[K]> }>;
