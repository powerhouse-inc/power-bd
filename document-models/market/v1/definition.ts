/**
 * Version 1 of the Market document model: its metadata, its state
 * types and its operations' inputs. Migrated from the stored specification by
 * ph migrate; with the modules, this file is now the model's source of truth.
 */
import { defineDocumentModel, ph } from "document-model";

export const Source = ph.object("Source", {
  description: "A source for a number: a vault note, a web page, or both.",
  fields: {
    title: ph.String({ required: true }),
    url: ph.URL(),
    documentId: ph.PHID(),
  },
});

export const Segment = ph.object("Segment", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String({ required: true }),
    description: ph.String(),
    accounts: ph.Int({
      description: "How many organisations are in the segment.",
    }),
    accountsSource: ph.ref(Source),
    annualValue: ph.Money({
      description:
        "What one organisation is worth to us per year, in the market's currency.",
    }),
    annualValueSource: ph.ref(Source),
    serviceable: ph.Boolean({
      required: true,
      description:
        "True when we can serve the segment today: it counts towards SAM.",
    }),
    targetAccounts: ph.Int({
      description:
        "How many organisations we can win within horizonYears: SOM.",
    }),
    organisationIds: ph.list(ph.PHID({ required: true }), {
      required: true,
      description:
        "Named organisations in the segment (Organisations records).",
    }),
  },
});

export const PublishedFigure = ph.object("PublishedFigure", {
  fields: {
    id: ph.OID({ required: true }),
    label: ph.String({
      required: true,
      description: "What it measures, as the source says it.",
    }),
    amount: ph.Money({ required: true }),
    currency: ph.Currency({ required: true }),
    year: ph.Int(),
    source: ph.ref(Source, { required: true }),
  },
});

export const Axis = ph.object("Axis", {
  fields: {
    label: ph.String({
      required: true,
      description: "What the axis measures.",
    }),
    low: ph.String({
      required: true,
      description: "The low end, at the left or bottom.",
    }),
    high: ph.String({
      required: true,
      description: "The high end, at the right or top.",
    }),
  },
});

export const MapAxes = ph.object("MapAxes", {
  fields: {
    x: ph.ref(Axis, { required: true }),
    y: ph.ref(Axis, { required: true }),
  },
});

export const VaultRef = ph.object("VaultRef", {
  fields: {
    id: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const Player = ph.object("Player", {
  fields: {
    id: ph.OID({ required: true }),
    organisationId: ph.PHID({
      required: true,
      description: "The organisation on the map (an Organisations record).",
    }),
    x: ph.Float({ required: true, description: "0 to 100 along each axis." }),
    y: ph.Float({ required: true }),
    note: ph.String({ description: "Why it is placed there." }),
    evidence: ph.list(ph.ref(VaultRef, { required: true }), { required: true }),
  },
});

export const OurPosition = ph.object("OurPosition", {
  fields: {
    x: ph.Float({ required: true }),
    y: ph.Float({ required: true }),
    note: ph.String(),
    positioningId: ph.OID({
      description:
        "The Playbook positioning statement this position stands for, if any.",
    }),
  },
});

export const SizeStatus = ph.enum("SizeStatus", {
  values: ["DRAFT", "APPROVED"],
});

export const MarketState = ph.object("MarketState", {
  fields: {
    name: ph.String(),
    description: ph.String({
      description: "Who buys, and which problem they have.",
    }),
    geography: ph.String({
      description: "Where: a country, a region, or 'EU'.",
    }),
    currency: ph.Currency({ description: "EUR for a new market." }),
    horizonYears: ph.Int({
      description: "Years the obtainable market (SOM) is counted over.",
    }),
    segments: ph.list(ph.ref(Segment, { required: true }), { required: true }),
    publishedFigures: ph.list(ph.ref(PublishedFigure, { required: true }), {
      required: true,
      description:
        "Published figures beside the computed ones, as a cross-check.",
    }),
    axes: ph.ref(MapAxes),
    players: ph.list(ph.ref(Player, { required: true }), { required: true }),
    us: ph.ref(OurPosition, {
      description: "Where Powerhouse stands on this market's map.",
    }),
    sizeStatus: ph.ref(SizeStatus, {
      required: true,
      description:
        "Whether a person has approved the figures for use outside the team.",
    }),
    sizeApprovedBy: ph.EthereumAddress(),
    sizeApprovedAt: ph.DateTime(),
  },
});

export const SegmentFigure = ph.enum("SegmentFigure", {
  description: "Which number of a segment a source is for.",
  values: ["ACCOUNTS", "ANNUAL_VALUE"],
});

export const SetMarketDetailsInput = ph.input("SetMarketDetailsInput", {
  fields: {
    name: ph.String(),
    description: ph.String(),
    geography: ph.String(),
    currency: ph.Currency(),
    horizonYears: ph.Int(),
  },
});

export const AddSegmentInput = ph.input("AddSegmentInput", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String({ required: true }),
    description: ph.String(),
  },
});

export const UpdateSegmentInput = ph.input("UpdateSegmentInput", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String(),
    description: ph.String(),
    accounts: ph.Int(),
    annualValue: ph.Money(),
    serviceable: ph.Boolean(),
    targetAccounts: ph.Int(),
  },
});

export const SetSegmentSourceInput = ph.input("SetSegmentSourceInput", {
  fields: {
    id: ph.OID({ required: true }),
    figure: ph.ref(SegmentFigure, { required: true }),
    title: ph.String(),
    url: ph.URL(),
    documentId: ph.PHID(),
  },
});

export const LinkSegmentOrganisationInput = ph.input(
  "LinkSegmentOrganisationInput",
  {
    fields: {
      id: ph.OID({ required: true }),
      organisationId: ph.PHID({ required: true }),
    },
  },
);

export const UnlinkSegmentOrganisationInput = ph.input(
  "UnlinkSegmentOrganisationInput",
  {
    fields: {
      id: ph.OID({ required: true }),
      organisationId: ph.PHID({ required: true }),
    },
  },
);

export const RemoveSegmentInput = ph.input("RemoveSegmentInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddPublishedFigureInput = ph.input("AddPublishedFigureInput", {
  fields: {
    id: ph.OID({ required: true }),
    label: ph.String({ required: true }),
    amount: ph.Money({ required: true }),
    currency: ph.Currency({ required: true }),
    year: ph.Int(),
    sourceTitle: ph.String({ required: true }),
    sourceUrl: ph.URL(),
    sourceDocumentId: ph.PHID(),
  },
});

export const RemovePublishedFigureInput = ph.input(
  "RemovePublishedFigureInput",
  { fields: { id: ph.OID({ required: true }) } },
);

export const SetAxesInput = ph.input("SetAxesInput", {
  fields: {
    xLabel: ph.String({ required: true }),
    xLow: ph.String({ required: true }),
    xHigh: ph.String({ required: true }),
    yLabel: ph.String({ required: true }),
    yLow: ph.String({ required: true }),
    yHigh: ph.String({ required: true }),
  },
});

export const PlacePlayerInput = ph.input("PlacePlayerInput", {
  fields: {
    id: ph.OID({ required: true }),
    organisationId: ph.PHID({ required: true }),
    x: ph.Float({ required: true }),
    y: ph.Float({ required: true }),
    note: ph.String(),
  },
});

export const MovePlayerInput = ph.input("MovePlayerInput", {
  fields: {
    id: ph.OID({ required: true }),
    x: ph.Float({ required: true }),
    y: ph.Float({ required: true }),
  },
});

export const SetPlayerNoteInput = ph.input("SetPlayerNoteInput", {
  fields: { id: ph.OID({ required: true }), note: ph.String() },
});

export const LinkPlayerEvidenceInput = ph.input("LinkPlayerEvidenceInput", {
  fields: {
    id: ph.OID({ required: true }),
    refId: ph.PHID({ required: true }),
    refTitle: ph.String({ required: true }),
  },
});

export const UnlinkPlayerEvidenceInput = ph.input("UnlinkPlayerEvidenceInput", {
  fields: {
    id: ph.OID({ required: true }),
    refId: ph.PHID({ required: true }),
  },
});

export const RemovePlayerInput = ph.input("RemovePlayerInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const SetOurPositionInput = ph.input("SetOurPositionInput", {
  fields: {
    x: ph.Float({ required: true }),
    y: ph.Float({ required: true }),
    note: ph.String(),
    positioningId: ph.OID(),
  },
});

export const ApproveSizeInput = ph.input("ApproveSizeInput", {
  fields: {
    approvedBy: ph.EthereumAddress({ required: true }),
    approvedAt: ph.DateTime({ required: true }),
  },
});

export const ReopenSizeInput = ph.input("ReopenSizeInput", { fields: {} });

export const marketModel = defineDocumentModel({
  id: "powerbd/market",
  name: "Market",
  description:
    "One market the team works in: its size, split into segments with sourced numbers that give TAM, SAM and SOM and that a person approves before use outside, and a map of where named organisations and Powerhouse stand on two chosen axes.",
  extension: "",
  version: 1,
  author: { name: "Powerhouse", website: "https://powerhouse.inc" },

  scopes: {
    global: {
      schema: MarketState,
      initialValue: {
        name: null,
        description: null,
        geography: null,
        currency: "EUR",
        horizonYears: 3,
        segments: [],
        publishedFigures: [],
        axes: null,
        players: [],
        us: null,
        sizeStatus: "DRAFT",
        sizeApprovedBy: null,
        sizeApprovedAt: null,
      },
    },
  },
});
