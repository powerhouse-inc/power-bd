/**
 * Version 1 of the Market document model, under the names
 * its generated code exported, for the editors, processors and tests that
 * use them. The types and schemas, which read only ./definition.ts.
 * Written by ph migrate. New code can use MarketV1 and
 * DocumentOf<typeof MarketV1> from the model instead.
 */
import {
  BaseDocumentHeaderSchema,
  BaseDocumentStateSchema,
  type InputOf,
  type SourceOf,
} from "document-model";
import { z } from "zod";
import * as declared from "./definition.js";

export const marketDocumentType = "powerbd/market";

type Mutable<T> = T extends readonly (infer TItem)[]
  ? Mutable<TItem>[]
  : T extends object
    ? { -readonly [K in keyof T]: Mutable<T[K]> }
    : T;

export type MarketState = Mutable<SourceOf<typeof declared.MarketState>>;

export type SizeStatus = Mutable<SourceOf<typeof declared.SizeStatus>>;

export type SegmentFigure = Mutable<SourceOf<typeof declared.SegmentFigure>>;

export type Segment = Mutable<SourceOf<typeof declared.Segment>>;

export type PublishedFigure = Mutable<
  SourceOf<typeof declared.PublishedFigure>
>;

export type Source = Mutable<SourceOf<typeof declared.Source>>;

export type MapAxes = Mutable<SourceOf<typeof declared.MapAxes>>;

export type Axis = Mutable<SourceOf<typeof declared.Axis>>;

export type Player = Mutable<SourceOf<typeof declared.Player>>;

export type VaultRef = Mutable<SourceOf<typeof declared.VaultRef>>;

export type OurPosition = Mutable<SourceOf<typeof declared.OurPosition>>;

export type SetMarketDetailsInput = InputOf<
  typeof declared.SetMarketDetailsInput
>;

export type AddSegmentInput = InputOf<typeof declared.AddSegmentInput>;

export type UpdateSegmentInput = InputOf<typeof declared.UpdateSegmentInput>;

export type SetSegmentSourceInput = InputOf<
  typeof declared.SetSegmentSourceInput
>;

export type LinkSegmentOrganisationInput = InputOf<
  typeof declared.LinkSegmentOrganisationInput
>;

export type UnlinkSegmentOrganisationInput = InputOf<
  typeof declared.UnlinkSegmentOrganisationInput
>;

export type RemoveSegmentInput = InputOf<typeof declared.RemoveSegmentInput>;

export type AddPublishedFigureInput = InputOf<
  typeof declared.AddPublishedFigureInput
>;

export type RemovePublishedFigureInput = InputOf<
  typeof declared.RemovePublishedFigureInput
>;

export type SetAxesInput = InputOf<typeof declared.SetAxesInput>;

export type PlacePlayerInput = InputOf<typeof declared.PlacePlayerInput>;

export type MovePlayerInput = InputOf<typeof declared.MovePlayerInput>;

export type SetPlayerNoteInput = InputOf<typeof declared.SetPlayerNoteInput>;

export type LinkPlayerEvidenceInput = InputOf<
  typeof declared.LinkPlayerEvidenceInput
>;

export type UnlinkPlayerEvidenceInput = InputOf<
  typeof declared.UnlinkPlayerEvidenceInput
>;

export type RemovePlayerInput = InputOf<typeof declared.RemovePlayerInput>;

export type SetOurPositionInput = InputOf<typeof declared.SetOurPositionInput>;

export type ApproveSizeInput = InputOf<typeof declared.ApproveSizeInput>;

export type ReopenSizeInput = InputOf<typeof declared.ReopenSizeInput>;

export const MarketDocumentHeaderSchema = BaseDocumentHeaderSchema.extend({
  documentType: z.literal(marketDocumentType),
});

export const MarketPHStateSchema = BaseDocumentStateSchema.extend({
  global: declared.MarketState.validator,
});

export const MarketDocumentSchema = z.object({
  header: MarketDocumentHeaderSchema,
  state: MarketPHStateSchema,
  initialState: MarketPHStateSchema,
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

export function AddPublishedFigureInputSchema(): z.ZodObject<
  Properties<AddPublishedFigureInput>
> {
  return declared.AddPublishedFigureInput.validator as unknown as z.ZodObject<
    Properties<AddPublishedFigureInput>
  >;
}

export function AddSegmentInputSchema(): z.ZodObject<
  Properties<AddSegmentInput>
> {
  return declared.AddSegmentInput.validator as unknown as z.ZodObject<
    Properties<AddSegmentInput>
  >;
}

export function ApproveSizeInputSchema(): z.ZodObject<
  Properties<ApproveSizeInput>
> {
  return declared.ApproveSizeInput.validator as unknown as z.ZodObject<
    Properties<ApproveSizeInput>
  >;
}

export function AxisSchema(): z.ZodObject<Properties<Axis>> {
  return declared.Axis.validator as unknown as z.ZodObject<Properties<Axis>>;
}

export function LinkPlayerEvidenceInputSchema(): z.ZodObject<
  Properties<LinkPlayerEvidenceInput>
> {
  return declared.LinkPlayerEvidenceInput.validator as unknown as z.ZodObject<
    Properties<LinkPlayerEvidenceInput>
  >;
}

export function LinkSegmentOrganisationInputSchema(): z.ZodObject<
  Properties<LinkSegmentOrganisationInput>
> {
  return declared.LinkSegmentOrganisationInput
    .validator as unknown as z.ZodObject<
    Properties<LinkSegmentOrganisationInput>
  >;
}

export function MapAxesSchema(): z.ZodObject<Properties<MapAxes>> {
  return declared.MapAxes.validator as unknown as z.ZodObject<
    Properties<MapAxes>
  >;
}

export function MarketStateSchema(): z.ZodObject<Properties<MarketState>> {
  return declared.MarketState.validator as unknown as z.ZodObject<
    Properties<MarketState>
  >;
}

export function MovePlayerInputSchema(): z.ZodObject<
  Properties<MovePlayerInput>
> {
  return declared.MovePlayerInput.validator as unknown as z.ZodObject<
    Properties<MovePlayerInput>
  >;
}

export function OurPositionSchema(): z.ZodObject<Properties<OurPosition>> {
  return declared.OurPosition.validator as unknown as z.ZodObject<
    Properties<OurPosition>
  >;
}

export function PlacePlayerInputSchema(): z.ZodObject<
  Properties<PlacePlayerInput>
> {
  return declared.PlacePlayerInput.validator as unknown as z.ZodObject<
    Properties<PlacePlayerInput>
  >;
}

export function PlayerSchema(): z.ZodObject<Properties<Player>> {
  return declared.Player.validator as unknown as z.ZodObject<
    Properties<Player>
  >;
}

export function PublishedFigureSchema(): z.ZodObject<
  Properties<PublishedFigure>
> {
  return declared.PublishedFigure.validator as unknown as z.ZodObject<
    Properties<PublishedFigure>
  >;
}

export function RemovePlayerInputSchema(): z.ZodObject<
  Properties<RemovePlayerInput>
> {
  return declared.RemovePlayerInput.validator as unknown as z.ZodObject<
    Properties<RemovePlayerInput>
  >;
}

export function RemovePublishedFigureInputSchema(): z.ZodObject<
  Properties<RemovePublishedFigureInput>
> {
  return declared.RemovePublishedFigureInput
    .validator as unknown as z.ZodObject<
    Properties<RemovePublishedFigureInput>
  >;
}

export function RemoveSegmentInputSchema(): z.ZodObject<
  Properties<RemoveSegmentInput>
> {
  return declared.RemoveSegmentInput.validator as unknown as z.ZodObject<
    Properties<RemoveSegmentInput>
  >;
}

export function ReopenSizeInputSchema(): z.ZodObject<
  Properties<ReopenSizeInput>
> {
  return declared.ReopenSizeInput.validator as unknown as z.ZodObject<
    Properties<ReopenSizeInput>
  >;
}

export function SegmentSchema(): z.ZodObject<Properties<Segment>> {
  return declared.Segment.validator as unknown as z.ZodObject<
    Properties<Segment>
  >;
}

export function SetAxesInputSchema(): z.ZodObject<Properties<SetAxesInput>> {
  return declared.SetAxesInput.validator as unknown as z.ZodObject<
    Properties<SetAxesInput>
  >;
}

export function SetMarketDetailsInputSchema(): z.ZodObject<
  Properties<SetMarketDetailsInput>
> {
  return declared.SetMarketDetailsInput.validator as unknown as z.ZodObject<
    Properties<SetMarketDetailsInput>
  >;
}

export function SetOurPositionInputSchema(): z.ZodObject<
  Properties<SetOurPositionInput>
> {
  return declared.SetOurPositionInput.validator as unknown as z.ZodObject<
    Properties<SetOurPositionInput>
  >;
}

export function SetPlayerNoteInputSchema(): z.ZodObject<
  Properties<SetPlayerNoteInput>
> {
  return declared.SetPlayerNoteInput.validator as unknown as z.ZodObject<
    Properties<SetPlayerNoteInput>
  >;
}

export function SetSegmentSourceInputSchema(): z.ZodObject<
  Properties<SetSegmentSourceInput>
> {
  return declared.SetSegmentSourceInput.validator as unknown as z.ZodObject<
    Properties<SetSegmentSourceInput>
  >;
}

export function SourceSchema(): z.ZodObject<Properties<Source>> {
  return declared.Source.validator as unknown as z.ZodObject<
    Properties<Source>
  >;
}

export function UnlinkPlayerEvidenceInputSchema(): z.ZodObject<
  Properties<UnlinkPlayerEvidenceInput>
> {
  return declared.UnlinkPlayerEvidenceInput.validator as unknown as z.ZodObject<
    Properties<UnlinkPlayerEvidenceInput>
  >;
}

export function UnlinkSegmentOrganisationInputSchema(): z.ZodObject<
  Properties<UnlinkSegmentOrganisationInput>
> {
  return declared.UnlinkSegmentOrganisationInput
    .validator as unknown as z.ZodObject<
    Properties<UnlinkSegmentOrganisationInput>
  >;
}

export function UpdateSegmentInputSchema(): z.ZodObject<
  Properties<UpdateSegmentInput>
> {
  return declared.UpdateSegmentInput.validator as unknown as z.ZodObject<
    Properties<UpdateSegmentInput>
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

export const SegmentFigureSchema = declared.SegmentFigure
  .validator as unknown as z.ZodEnum<{ [K in SegmentFigure]: K }>;

export const SizeStatusSchema = declared.SizeStatus
  .validator as unknown as z.ZodEnum<{ [K in SizeStatus]: K }>;

type Properties<T> = Required<{ [K in keyof T]: z.ZodType<T[K]> }>;
