/**
 * Version 1 of the Investor List document model: its metadata, its state
 * types and its operations' inputs. Migrated from the stored specification by
 * ph migrate; with the modules, this file is now the model's source of truth.
 */
import { defineDocumentModel, ph } from "document-model";

export const InvestorRowState = ph.enum("InvestorRowState", {
  values: ["LISTED", "SHORTLISTED", "EXCLUDED", "ENGAGED"],
});

export const VaultRef = ph.object("VaultRef", {
  fields: {
    id: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const InvestorRow = ph.object("InvestorRow", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String({ required: true }),
    website: ph.String(),
    sourceList: ph.String(),
    state: ph.ref(InvestorRowState, { required: true }),
    exclusionReason: ph.String(),
    thesisNote: ph.ref(VaultRef),
    comparables: ph.list(ph.ref(VaultRef, { required: true }), {
      required: true,
    }),
    organisationId: ph.PHID(),
    leadId: ph.PHID(),
  },
});

export const InvestorListState = ph.object("InvestorListState", {
  fields: {
    rows: ph.list(ph.ref(InvestorRow, { required: true }), { required: true }),
  },
});

export const AddRowsRowInput = ph.input("AddRowsRowInput", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String({ required: true }),
    website: ph.String(),
    sourceList: ph.String(),
  },
});

export const AddRowsInput = ph.input("AddRowsInput", {
  fields: {
    rows: ph.list(ph.ref(AddRowsRowInput, { required: true }), {
      required: true,
    }),
  },
});

export const UpdateRowInput = ph.input("UpdateRowInput", {
  fields: {
    id: ph.OID({ required: true }),
    name: ph.String(),
    website: ph.String(),
    sourceList: ph.String(),
  },
});

export const ShortlistRowInput = ph.input("ShortlistRowInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const ExcludeRowInput = ph.input("ExcludeRowInput", {
  fields: {
    id: ph.OID({ required: true }),
    reason: ph.String({ required: true }),
  },
});

export const RelistRowInput = ph.input("RelistRowInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const SetRowThesisNoteInput = ph.input("SetRowThesisNoteInput", {
  fields: {
    id: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const SetRowThesisInput = ph.input("SetRowThesisInput", {
  fields: {
    id: ph.OID({ required: true }),
    thesisNote: ph.ref(SetRowThesisNoteInput),
  },
});

export const LinkRowComparableInput = ph.input("LinkRowComparableInput", {
  fields: {
    rowId: ph.OID({ required: true }),
    comparableId: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const UnlinkRowComparableInput = ph.input("UnlinkRowComparableInput", {
  fields: {
    rowId: ph.OID({ required: true }),
    comparableId: ph.PHID({ required: true }),
  },
});

export const MarkRowEngagedInput = ph.input("MarkRowEngagedInput", {
  fields: {
    id: ph.OID({ required: true }),
    organisationId: ph.PHID({ required: true }),
    leadId: ph.PHID({ required: true }),
  },
});

export const RemoveRowInput = ph.input("RemoveRowInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const investorListModel = defineDocumentModel({
  id: "powerbd/investor-list",
  name: "Investor List",
  description:
    "The team's one list of investors: a row per investor organisation, shortlisted or excluded with a reason, with its research notes, and marked engaged once a relationship starts. One per drive.",
  extension: "",
  version: 1,
  author: { name: "Powerhouse", website: "https://powerhouse.inc" },

  scopes: {
    global: {
      schema: InvestorListState,
      initialValue: {
        rows: [],
      },
    },
  },
});
