/**
 * Version 1 of the Decision document model: its metadata, its state
 * types and its operations' inputs. Migrated from the stored specification by
 * ph migrate; with the modules, this file is now the model's source of truth.
 */
import { defineDocumentModel, ph } from "document-model";

export const DecisionStatus = ph.enum("DecisionStatus", {
  values: ["OPEN", "ANSWERED", "WITHDRAWN"],
});

export const ReferenceKind = ph.enum("ReferenceKind", {
  values: [
    "RESEARCH",
    "NOTE",
    "SOURCE",
    "COMPARABLE",
    "OPPORTUNITY",
    "LEAD",
    "DECISION",
    "OTHER",
  ],
});

export const Reference = ph.object("Reference", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(ReferenceKind, { required: true }),
    documentId: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const DecisionState = ph.object("DecisionState", {
  fields: {
    question: ph.String(),
    context: ph.String(),
    owner: ph.EthereumAddress(),
    decideBy: ph.Date(),
    status: ph.ref(DecisionStatus, { required: true }),
    answer: ph.String(),
    answeredBy: ph.EthereumAddress(),
    answeredAt: ph.DateTime(),
    reason: ph.String(),
    references: ph.list(ph.ref(Reference, { required: true }), {
      required: true,
    }),
  },
});

export const SetQuestionInput = ph.input("SetQuestionInput", {
  fields: { question: ph.String({ required: true }), context: ph.String() },
});

export const SetDecisionOwnerInput = ph.input("SetDecisionOwnerInput", {
  fields: { owner: ph.EthereumAddress() },
});

export const SetDecideByInput = ph.input("SetDecideByInput", {
  fields: { decideBy: ph.Date() },
});

export const AnswerDecisionInput = ph.input("AnswerDecisionInput", {
  fields: {
    answer: ph.String({ required: true }),
    answeredBy: ph.EthereumAddress({ required: true }),
    answeredAt: ph.DateTime({ required: true }),
  },
});

export const ReopenDecisionInput = ph.input("ReopenDecisionInput", {
  fields: { reason: ph.String() },
});

export const WithdrawDecisionInput = ph.input("WithdrawDecisionInput", {
  fields: { reason: ph.String() },
});

export const AddReferenceInput = ph.input("AddReferenceInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(ReferenceKind, { required: true }),
    documentId: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const RemoveReferenceInput = ph.input("RemoveReferenceInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const decisionModel = defineDocumentModel({
  id: "powerbd/decision",
  name: "Decision",
  description:
    "One company decision: an open question, who owns it, the day it is needed by, and the answer a person gave. What it gates is not stored here; conditions and blocked opportunities point at it.",
  extension: "",
  version: 1,
  author: { name: "Powerhouse", website: "https://powerhouse.inc" },

  scopes: {
    global: {
      schema: DecisionState,
      initialValue: {
        question: null,
        context: null,
        owner: null,
        decideBy: null,
        status: "OPEN",
        answer: null,
        answeredBy: null,
        answeredAt: null,
        reason: null,
        references: [],
      },
    },
  },
});
