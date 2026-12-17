/**
 * Version 1 of the Lead document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The types and schemas, which read only ./definition.ts.
 * Written by ph migrate. New code can use LeadV1 and
 * DocumentOf<typeof LeadV1> from the model instead.
 */
import {
  BaseDocumentHeaderSchema,
  BaseDocumentStateSchema,
  type InputOf,
  type SourceOf,
} from "document-model";
import { z } from "zod";
import * as declared from "./definition.js";

export const leadDocumentType = "powerbd/lead";

type Mutable<T> = T extends readonly (infer TItem)[]
  ? Mutable<TItem>[]
  : T extends object
    ? { -readonly [K in keyof T]: Mutable<T[K]> }
    : T;

export type LeadState = Mutable<SourceOf<typeof declared.LeadState>>;

export type LeadKind = Mutable<SourceOf<typeof declared.LeadKind>>;

export type LeadStatus = Mutable<SourceOf<typeof declared.LeadStatus>>;

export type Angle = Mutable<SourceOf<typeof declared.Angle>>;

export type Fit = Mutable<SourceOf<typeof declared.Fit>>;

export type Message = Mutable<SourceOf<typeof declared.Message>>;

export type MessageChannel = Mutable<SourceOf<typeof declared.MessageChannel>>;

export type MessageStatus = Mutable<SourceOf<typeof declared.MessageStatus>>;

export type PersonRef = Mutable<SourceOf<typeof declared.PersonRef>>;

export type VaultRef = Mutable<SourceOf<typeof declared.VaultRef>>;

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

export type LeadSource = Mutable<SourceOf<typeof declared.LeadSource>>;

export type DealRole = Mutable<SourceOf<typeof declared.DealRole>>;

export type InteractionOutcome = Mutable<
  SourceOf<typeof declared.InteractionOutcome>
>;

export type SetLeadDetailsInput = InputOf<typeof declared.SetLeadDetailsInput>;

export type SetOwnerInput = InputOf<typeof declared.SetOwnerInput>;

export type SetLeadSourceInput = InputOf<typeof declared.SetLeadSourceInput>;

export type SetExpectedCloseInput = InputOf<
  typeof declared.SetExpectedCloseInput
>;

export type SetLeadStatusInput = InputOf<typeof declared.SetLeadStatusInput>;

export type ParkLeadInput = InputOf<typeof declared.ParkLeadInput>;

export type UnparkLeadInput = InputOf<typeof declared.UnparkLeadInput>;

export type AddAngleInput = InputOf<typeof declared.AddAngleInput>;

export type UpdateAngleInput = InputOf<typeof declared.UpdateAngleInput>;

export type RemoveAngleInput = InputOf<typeof declared.RemoveAngleInput>;

export type DraftMessageInput = InputOf<typeof declared.DraftMessageInput>;

export type DraftMessageRecipientInput = InputOf<
  typeof declared.DraftMessageRecipientInput
>;

export type UpdateMessageInput = InputOf<typeof declared.UpdateMessageInput>;

export type UpdateMessageRecipientInput = InputOf<
  typeof declared.UpdateMessageRecipientInput
>;

export type ApproveMessageInput = InputOf<typeof declared.ApproveMessageInput>;

export type ReopenMessageInput = InputOf<typeof declared.ReopenMessageInput>;

export type MarkMessageSentInput = InputOf<
  typeof declared.MarkMessageSentInput
>;

export type DiscardMessageInput = InputOf<typeof declared.DiscardMessageInput>;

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

export type SetContactLinkDealRoleInput = InputOf<
  typeof declared.SetContactLinkDealRoleInput
>;

export type SetInteractionOutcomeInput = InputOf<
  typeof declared.SetInteractionOutcomeInput
>;

export const LeadDocumentHeaderSchema = BaseDocumentHeaderSchema.extend({
  documentType: z.literal(leadDocumentType),
});

export const LeadPHStateSchema = BaseDocumentStateSchema.extend({
  global: declared.LeadState.validator,
});

export const LeadDocumentSchema = z.object({
  header: LeadDocumentHeaderSchema,
  state: LeadPHStateSchema,
  initialState: LeadPHStateSchema,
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

export function AddAngleInputSchema(): z.ZodObject<Properties<AddAngleInput>> {
  return declared.AddAngleInput.validator as unknown as z.ZodObject<
    Properties<AddAngleInput>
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

export function AddReferenceInputSchema(): z.ZodObject<
  Properties<AddReferenceInput>
> {
  return declared.AddReferenceInput.validator as unknown as z.ZodObject<
    Properties<AddReferenceInput>
  >;
}

export function AngleSchema(): z.ZodObject<Properties<Angle>> {
  return declared.Angle.validator as unknown as z.ZodObject<Properties<Angle>>;
}

export function ApproveMessageInputSchema(): z.ZodObject<
  Properties<ApproveMessageInput>
> {
  return declared.ApproveMessageInput.validator as unknown as z.ZodObject<
    Properties<ApproveMessageInput>
  >;
}

export function CompleteNextStepInputSchema(): z.ZodObject<
  Properties<CompleteNextStepInput>
> {
  return declared.CompleteNextStepInput.validator as unknown as z.ZodObject<
    Properties<CompleteNextStepInput>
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

export function DiscardMessageInputSchema(): z.ZodObject<
  Properties<DiscardMessageInput>
> {
  return declared.DiscardMessageInput.validator as unknown as z.ZodObject<
    Properties<DiscardMessageInput>
  >;
}

export function DraftMessageInputSchema(): z.ZodObject<
  Properties<DraftMessageInput>
> {
  return declared.DraftMessageInput.validator as unknown as z.ZodObject<
    Properties<DraftMessageInput>
  >;
}

export function DraftMessageRecipientInputSchema(): z.ZodObject<
  Properties<DraftMessageRecipientInput>
> {
  return declared.DraftMessageRecipientInput
    .validator as unknown as z.ZodObject<
    Properties<DraftMessageRecipientInput>
  >;
}

export function InteractionSchema(): z.ZodObject<Properties<Interaction>> {
  return declared.Interaction.validator as unknown as z.ZodObject<
    Properties<Interaction>
  >;
}

export function LeadStateSchema(): z.ZodObject<Properties<LeadState>> {
  return declared.LeadState.validator as unknown as z.ZodObject<
    Properties<LeadState>
  >;
}

export function LinkContactInputSchema(): z.ZodObject<
  Properties<LinkContactInput>
> {
  return declared.LinkContactInput.validator as unknown as z.ZodObject<
    Properties<LinkContactInput>
  >;
}

export function MarkMessageSentInputSchema(): z.ZodObject<
  Properties<MarkMessageSentInput>
> {
  return declared.MarkMessageSentInput.validator as unknown as z.ZodObject<
    Properties<MarkMessageSentInput>
  >;
}

export function MessageSchema(): z.ZodObject<Properties<Message>> {
  return declared.Message.validator as unknown as z.ZodObject<
    Properties<Message>
  >;
}

export function NextStepSchema(): z.ZodObject<Properties<NextStep>> {
  return declared.NextStep.validator as unknown as z.ZodObject<
    Properties<NextStep>
  >;
}

export function ParkLeadInputSchema(): z.ZodObject<Properties<ParkLeadInput>> {
  return declared.ParkLeadInput.validator as unknown as z.ZodObject<
    Properties<ParkLeadInput>
  >;
}

export function PersonRefSchema(): z.ZodObject<Properties<PersonRef>> {
  return declared.PersonRef.validator as unknown as z.ZodObject<
    Properties<PersonRef>
  >;
}

export function ReferenceSchema(): z.ZodObject<Properties<Reference>> {
  return declared.Reference.validator as unknown as z.ZodObject<
    Properties<Reference>
  >;
}

export function RemoveAngleInputSchema(): z.ZodObject<
  Properties<RemoveAngleInput>
> {
  return declared.RemoveAngleInput.validator as unknown as z.ZodObject<
    Properties<RemoveAngleInput>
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

export function RemoveReferenceInputSchema(): z.ZodObject<
  Properties<RemoveReferenceInput>
> {
  return declared.RemoveReferenceInput.validator as unknown as z.ZodObject<
    Properties<RemoveReferenceInput>
  >;
}

export function ReopenMessageInputSchema(): z.ZodObject<
  Properties<ReopenMessageInput>
> {
  return declared.ReopenMessageInput.validator as unknown as z.ZodObject<
    Properties<ReopenMessageInput>
  >;
}

export function ReopenNextStepInputSchema(): z.ZodObject<
  Properties<ReopenNextStepInput>
> {
  return declared.ReopenNextStepInput.validator as unknown as z.ZodObject<
    Properties<ReopenNextStepInput>
  >;
}

export function SetContactLinkDealRoleInputSchema(): z.ZodObject<
  Properties<SetContactLinkDealRoleInput>
> {
  return declared.SetContactLinkDealRoleInput
    .validator as unknown as z.ZodObject<
    Properties<SetContactLinkDealRoleInput>
  >;
}

export function SetExpectedCloseInputSchema(): z.ZodObject<
  Properties<SetExpectedCloseInput>
> {
  return declared.SetExpectedCloseInput.validator as unknown as z.ZodObject<
    Properties<SetExpectedCloseInput>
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

export function SetLeadDetailsInputSchema(): z.ZodObject<
  Properties<SetLeadDetailsInput>
> {
  return declared.SetLeadDetailsInput.validator as unknown as z.ZodObject<
    Properties<SetLeadDetailsInput>
  >;
}

export function SetLeadSourceInputSchema(): z.ZodObject<
  Properties<SetLeadSourceInput>
> {
  return declared.SetLeadSourceInput.validator as unknown as z.ZodObject<
    Properties<SetLeadSourceInput>
  >;
}

export function SetLeadStatusInputSchema(): z.ZodObject<
  Properties<SetLeadStatusInput>
> {
  return declared.SetLeadStatusInput.validator as unknown as z.ZodObject<
    Properties<SetLeadStatusInput>
  >;
}

export function SetOwnerInputSchema(): z.ZodObject<Properties<SetOwnerInput>> {
  return declared.SetOwnerInput.validator as unknown as z.ZodObject<
    Properties<SetOwnerInput>
  >;
}

export function UnlinkContactInputSchema(): z.ZodObject<
  Properties<UnlinkContactInput>
> {
  return declared.UnlinkContactInput.validator as unknown as z.ZodObject<
    Properties<UnlinkContactInput>
  >;
}

export function UnparkLeadInputSchema(): z.ZodObject<
  Properties<UnparkLeadInput>
> {
  return declared.UnparkLeadInput.validator as unknown as z.ZodObject<
    Properties<UnparkLeadInput>
  >;
}

export function UpdateAngleInputSchema(): z.ZodObject<
  Properties<UpdateAngleInput>
> {
  return declared.UpdateAngleInput.validator as unknown as z.ZodObject<
    Properties<UpdateAngleInput>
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

export function UpdateMessageInputSchema(): z.ZodObject<
  Properties<UpdateMessageInput>
> {
  return declared.UpdateMessageInput.validator as unknown as z.ZodObject<
    Properties<UpdateMessageInput>
  >;
}

export function UpdateMessageRecipientInputSchema(): z.ZodObject<
  Properties<UpdateMessageRecipientInput>
> {
  return declared.UpdateMessageRecipientInput
    .validator as unknown as z.ZodObject<
    Properties<UpdateMessageRecipientInput>
  >;
}

export function UpdateNextStepInputSchema(): z.ZodObject<
  Properties<UpdateNextStepInput>
> {
  return declared.UpdateNextStepInput.validator as unknown as z.ZodObject<
    Properties<UpdateNextStepInput>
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

export const DealRoleSchema = declared.DealRole
  .validator as unknown as z.ZodEnum<{ [K in DealRole]: K }>;

export const FitSchema = declared.Fit.validator as unknown as z.ZodEnum<{
  [K in Fit]: K;
}>;

export const InteractionKindSchema = declared.InteractionKind
  .validator as unknown as z.ZodEnum<{ [K in InteractionKind]: K }>;

export const InteractionOutcomeSchema = declared.InteractionOutcome
  .validator as unknown as z.ZodEnum<{ [K in InteractionOutcome]: K }>;

export const InteractionStatusSchema = declared.InteractionStatus
  .validator as unknown as z.ZodEnum<{ [K in InteractionStatus]: K }>;

export const LeadKindSchema = declared.LeadKind
  .validator as unknown as z.ZodEnum<{ [K in LeadKind]: K }>;

export const LeadSourceSchema = declared.LeadSource
  .validator as unknown as z.ZodEnum<{ [K in LeadSource]: K }>;

export const LeadStatusSchema = declared.LeadStatus
  .validator as unknown as z.ZodEnum<{ [K in LeadStatus]: K }>;

export const MessageChannelSchema = declared.MessageChannel
  .validator as unknown as z.ZodEnum<{ [K in MessageChannel]: K }>;

export const MessageStatusSchema = declared.MessageStatus
  .validator as unknown as z.ZodEnum<{ [K in MessageStatus]: K }>;

export const ReferenceKindSchema = declared.ReferenceKind
  .validator as unknown as z.ZodEnum<{ [K in ReferenceKind]: K }>;

type Properties<T> = Required<{ [K in keyof T]: z.ZodType<T[K]> }>;
