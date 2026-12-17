/**
 * Version 1 of the Proposal document model: its metadata, its state
 * types and its operations' inputs. Migrated from the stored specification by
 * ph migrate; with the modules, this file is now the model's source of truth.
 */
import { defineDocumentModel, ph } from "document-model";

export const Recipient = ph.object("Recipient", {
  fields: { contactId: ph.PHID({ required: true }), personId: ph.OID() },
});

export const VaultRef = ph.object("VaultRef", {
  fields: {
    id: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const ProposalStatus = ph.enum("ProposalStatus", {
  values: [
    "DRAFT",
    "APPROVED",
    "SENT",
    "ACCEPTED",
    "DECLINED",
    "WITHDRAWN",
    "SUPERSEDED",
  ],
});

export const FileRef = ph.object("FileRef", {
  fields: {
    ref: ph.AttachmentRef({ required: true }),
    name: ph.String({ required: true }),
    type: ph.String({ required: true }),
  },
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

export const Package = ph.object("Package", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String({ required: true }),
    name: ph.String({ required: true }),
    summary: ph.String(),
    requires: ph.list(ph.OID({ required: true }), { required: true }),
    price: ph.Money(),
    targetDate: ph.Date(),
  },
});

export const Pricing = ph.enum("Pricing", {
  values: ["FIXED", "INCLUDED", "RECURRING", "RATE"],
});

export const RecurringPeriod = ph.enum("RecurringPeriod", {
  values: ["MONTH", "QUARTER", "YEAR"],
});

export const RateUnit = ph.enum("RateUnit", { values: ["HOUR", "DAY"] });

export const DeliverablePrice = ph.object("DeliverablePrice", {
  fields: {
    pricing: ph.ref(Pricing, { required: true }),
    amount: ph.Money(),
    upperAmount: ph.Money(),
    period: ph.ref(RecurringPeriod),
    unit: ph.ref(RateUnit),
    until: ph.Date(),
    note: ph.String(),
  },
});

export const Deliverable = ph.object("Deliverable", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String({ required: true }),
    packageId: ph.OID({ required: true }),
    title: ph.String({ required: true }),
    body: ph.String(),
    price: ph.ref(DeliverablePrice),
  },
});

export const Adjustment = ph.object("Adjustment", {
  fields: {
    id: ph.OID({ required: true }),
    label: ph.String({ required: true }),
    amount: ph.Money({ required: true }),
    condition: ph.String(),
  },
});

export const Option = ph.object("Option", {
  fields: {
    id: ph.OID({ required: true }),
    label: ph.String({ required: true }),
    packageIds: ph.list(ph.OID({ required: true }), { required: true }),
    adjustments: ph.list(ph.ref(Adjustment, { required: true }), {
      required: true,
    }),
  },
});

export const PaymentTrigger = ph.enum("PaymentTrigger", {
  values: ["ON_SIGNATURE", "ON_ACCEPTANCE", "ON_DATE"],
});

export const PaymentStep = ph.object("PaymentStep", {
  fields: {
    id: ph.OID({ required: true }),
    label: ph.String({ required: true }),
    trigger: ph.ref(PaymentTrigger, { required: true }),
    percentage: ph.Percentage({ required: true }),
    date: ph.Date(),
  },
});

export const Actor = ph.object("Actor", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String({ required: true }),
    name: ph.String({ required: true }),
    description: ph.String(),
  },
});

export const UseCase = ph.object("UseCase", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String({ required: true }),
    actorId: ph.OID({ required: true }),
    packageId: ph.OID({ required: true }),
    title: ph.String({ required: true }),
    body: ph.String(),
  },
});

export const BoundaryKind = ph.enum("BoundaryKind", {
  values: ["ASSUMPTION", "CLIENT_INPUT", "EXCLUSION", "GUARANTEE"],
});

export const Boundary = ph.object("Boundary", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(BoundaryKind, { required: true }),
    packageId: ph.OID(),
    text: ph.String({ required: true }),
    value: ph.String(),
  },
});

export const SectionKind = ph.enum("SectionKind", {
  values: [
    "PROSE",
    "SCOPE",
    "ASSUMPTIONS",
    "DELIVERABLES",
    "PRICING",
    "SCHEDULE",
    "ACCEPTANCE",
    "TERMS",
    "ANNEXES",
  ],
});

export const Section = ph.object("Section", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(SectionKind, { required: true }),
    title: ph.String(),
    body: ph.String(),
    positioningId: ph.OID(),
  },
});

export const ClauseKind = ph.enum("ClauseKind", {
  values: [
    "CONTRACTING_PARTY",
    "LIABILITY",
    "CONFIDENTIALITY",
    "INTELLECTUAL_PROPERTY",
    "TERMINATION",
    "GOVERNING_LAW",
    "FINAL_PROVISIONS",
    "OTHER",
  ],
});

export const Clause = ph.object("Clause", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(ClauseKind, { required: true }),
    title: ph.String({ required: true }),
    body: ph.String(),
  },
});

export const AnnexKind = ph.enum("AnnexKind", {
  values: ["DATA_PROCESSING", "FORM", "OTHER"],
});

export const Annex = ph.object("Annex", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(AnnexKind, { required: true }),
    title: ph.String({ required: true }),
    body: ph.String(),
    partOfAgreement: ph.Boolean({ required: true }),
  },
});

export const FigureAnchorKind = ph.enum("FigureAnchorKind", {
  values: ["SECTION", "USE_CASE"],
});

export const Figure = ph.object("Figure", {
  fields: {
    id: ph.OID({ required: true }),
    anchorKind: ph.ref(FigureAnchorKind, { required: true }),
    anchorId: ph.OID({ required: true }),
    file: ph.ref(FileRef, { required: true }),
    caption: ph.String(),
  },
});

export const ProposalState = ph.object("ProposalState", {
  fields: {
    title: ph.String(),
    code: ph.String(),
    leadId: ph.PHID(),
    recipient: ph.ref(Recipient),
    contractingEntity: ph.ref(VaultRef),
    currency: ph.Currency(),
    validUntil: ph.Date(),
    revisesProposalId: ph.PHID(),
    bindingOnSignature: ph.Boolean({ required: true }),
    processesPersonalData: ph.Boolean({ required: true }),
    status: ph.ref(ProposalStatus, { required: true }),
    approvedBy: ph.EthereumAddress(),
    approvedAt: ph.DateTime(),
    sentBy: ph.EthereumAddress(),
    sentAt: ph.DateTime(),
    sentCopy: ph.ref(FileRef),
    chosenOptionId: ph.OID(),
    answeredAt: ph.DateTime(),
    reason: ph.String(),
    signedCopy: ph.ref(FileRef),
    supersededByProposalId: ph.PHID(),
    references: ph.list(ph.ref(Reference, { required: true }), {
      required: true,
    }),
    packages: ph.list(ph.ref(Package, { required: true }), { required: true }),
    deliverables: ph.list(ph.ref(Deliverable, { required: true }), {
      required: true,
    }),
    options: ph.list(ph.ref(Option, { required: true }), { required: true }),
    paymentSteps: ph.list(ph.ref(PaymentStep, { required: true }), {
      required: true,
    }),
    actors: ph.list(ph.ref(Actor, { required: true }), { required: true }),
    useCases: ph.list(ph.ref(UseCase, { required: true }), { required: true }),
    boundaries: ph.list(ph.ref(Boundary, { required: true }), {
      required: true,
    }),
    sections: ph.list(ph.ref(Section, { required: true }), { required: true }),
    clauses: ph.list(ph.ref(Clause, { required: true }), { required: true }),
    annexes: ph.list(ph.ref(Annex, { required: true }), { required: true }),
    figures: ph.list(ph.ref(Figure, { required: true }), { required: true }),
  },
});

export const SetProposalDetailsInput = ph.input("SetProposalDetailsInput", {
  fields: {
    title: ph.String(),
    code: ph.String(),
    currency: ph.Currency(),
    validUntil: ph.Date(),
    bindingOnSignature: ph.Boolean(),
    processesPersonalData: ph.Boolean(),
    revisesProposalId: ph.PHID(),
  },
});

export const SetProposalPartiesRecipientInput = ph.input(
  "SetProposalPartiesRecipientInput",
  { fields: { contactId: ph.PHID({ required: true }), personId: ph.OID() } },
);

export const SetProposalPartiesContractingEntityInput = ph.input(
  "SetProposalPartiesContractingEntityInput",
  {
    fields: {
      id: ph.PHID({ required: true }),
      title: ph.String({ required: true }),
    },
  },
);

export const SetProposalPartiesInput = ph.input("SetProposalPartiesInput", {
  fields: {
    leadId: ph.PHID(),
    recipient: ph.ref(SetProposalPartiesRecipientInput),
    contractingEntity: ph.ref(SetProposalPartiesContractingEntityInput),
  },
});

export const ApproveProposalInput = ph.input("ApproveProposalInput", {
  fields: {
    approvedBy: ph.EthereumAddress({ required: true }),
    approvedAt: ph.DateTime({ required: true }),
  },
});

export const ReopenProposalInput = ph.input("ReopenProposalInput", {
  fields: {},
});

export const MarkProposalSentCopyInput = ph.input("MarkProposalSentCopyInput", {
  fields: {
    ref: ph.AttachmentRef({ required: true }),
    name: ph.String({ required: true }),
    type: ph.String({ required: true }),
  },
});

export const MarkProposalSentInput = ph.input("MarkProposalSentInput", {
  fields: {
    sentBy: ph.EthereumAddress({ required: true }),
    sentAt: ph.DateTime({ required: true }),
    copy: ph.ref(MarkProposalSentCopyInput),
  },
});

export const SetSentCopyFileInput = ph.input("SetSentCopyFileInput", {
  fields: {
    ref: ph.AttachmentRef({ required: true }),
    name: ph.String({ required: true }),
    type: ph.String({ required: true }),
  },
});

export const SetSentCopyInput = ph.input("SetSentCopyInput", {
  fields: { file: ph.ref(SetSentCopyFileInput) },
});

export const RecordProposalAnswerInput = ph.input("RecordProposalAnswerInput", {
  fields: {
    accepted: ph.Boolean({ required: true }),
    chosenOptionId: ph.OID(),
    reason: ph.String(),
    answeredAt: ph.DateTime({ required: true }),
  },
});

export const SetSignedCopyFileInput = ph.input("SetSignedCopyFileInput", {
  fields: {
    ref: ph.AttachmentRef({ required: true }),
    name: ph.String({ required: true }),
    type: ph.String({ required: true }),
  },
});

export const SetSignedCopyInput = ph.input("SetSignedCopyInput", {
  fields: { file: ph.ref(SetSignedCopyFileInput) },
});

export const WithdrawProposalInput = ph.input("WithdrawProposalInput", {
  fields: { reason: ph.String({ required: true }) },
});

export const SupersedeProposalInput = ph.input("SupersedeProposalInput", {
  fields: { supersededByProposalId: ph.PHID({ required: true }) },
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

export const AddPackageInput = ph.input("AddPackageInput", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String({ required: true }),
    name: ph.String({ required: true }),
    summary: ph.String(),
    requires: ph.list(ph.OID({ required: true })),
    price: ph.Money(),
    currency: ph.Currency(),
    targetDate: ph.Date(),
  },
});

export const UpdatePackageInput = ph.input("UpdatePackageInput", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String(),
    name: ph.String(),
    summary: ph.String(),
    requires: ph.list(ph.OID({ required: true })),
    price: ph.Money(),
    currency: ph.Currency(),
    targetDate: ph.Date(),
  },
});

export const RemovePackageInput = ph.input("RemovePackageInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const ReorderPackagesInput = ph.input("ReorderPackagesInput", {
  fields: { ids: ph.list(ph.OID({ required: true }), { required: true }) },
});

export const AddDeliverableInput = ph.input("AddDeliverableInput", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String({ required: true }),
    packageId: ph.OID({ required: true }),
    title: ph.String({ required: true }),
    body: ph.String(),
  },
});

export const UpdateDeliverableInput = ph.input("UpdateDeliverableInput", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String(),
    packageId: ph.OID(),
    title: ph.String(),
    body: ph.String(),
  },
});

export const SetDeliverablePriceInput = ph.input("SetDeliverablePriceInput", {
  fields: {
    id: ph.OID({ required: true }),
    pricing: ph.ref(Pricing, { required: true }),
    amount: ph.Money(),
    upperAmount: ph.Money(),
    currency: ph.Currency(),
    period: ph.ref(RecurringPeriod),
    unit: ph.ref(RateUnit),
    until: ph.Date(),
    note: ph.String(),
  },
});

export const RemoveDeliverableInput = ph.input("RemoveDeliverableInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const ReorderDeliverablesInput = ph.input("ReorderDeliverablesInput", {
  fields: { ids: ph.list(ph.OID({ required: true }), { required: true }) },
});

export const AddOptionInput = ph.input("AddOptionInput", {
  fields: {
    id: ph.OID({ required: true }),
    label: ph.String({ required: true }),
    packageIds: ph.list(ph.OID({ required: true }), { required: true }),
  },
});

export const UpdateOptionInput = ph.input("UpdateOptionInput", {
  fields: {
    id: ph.OID({ required: true }),
    label: ph.String(),
    packageIds: ph.list(ph.OID({ required: true })),
  },
});

export const RemoveOptionInput = ph.input("RemoveOptionInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddAdjustmentInput = ph.input("AddAdjustmentInput", {
  fields: {
    optionId: ph.OID({ required: true }),
    id: ph.OID({ required: true }),
    label: ph.String({ required: true }),
    amount: ph.Money({ required: true }),
    currency: ph.Currency(),
    condition: ph.String(),
  },
});

export const RemoveAdjustmentInput = ph.input("RemoveAdjustmentInput", {
  fields: {
    optionId: ph.OID({ required: true }),
    id: ph.OID({ required: true }),
  },
});

export const AddPaymentStepInput = ph.input("AddPaymentStepInput", {
  fields: {
    id: ph.OID({ required: true }),
    label: ph.String({ required: true }),
    trigger: ph.ref(PaymentTrigger, { required: true }),
    percentage: ph.Percentage({ required: true }),
    date: ph.Date(),
  },
});

export const UpdatePaymentStepInput = ph.input("UpdatePaymentStepInput", {
  fields: {
    id: ph.OID({ required: true }),
    label: ph.String(),
    trigger: ph.ref(PaymentTrigger),
    percentage: ph.Percentage(),
    date: ph.Date(),
  },
});

export const RemovePaymentStepInput = ph.input("RemovePaymentStepInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddActorInput = ph.input("AddActorInput", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String({ required: true }),
    name: ph.String({ required: true }),
    description: ph.String(),
  },
});

export const UpdateActorInput = ph.input("UpdateActorInput", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String(),
    name: ph.String(),
    description: ph.String(),
  },
});

export const RemoveActorInput = ph.input("RemoveActorInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddUseCaseInput = ph.input("AddUseCaseInput", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String({ required: true }),
    actorId: ph.OID({ required: true }),
    packageId: ph.OID({ required: true }),
    title: ph.String({ required: true }),
    body: ph.String(),
  },
});

export const UpdateUseCaseInput = ph.input("UpdateUseCaseInput", {
  fields: {
    id: ph.OID({ required: true }),
    code: ph.String(),
    actorId: ph.OID(),
    packageId: ph.OID(),
    title: ph.String(),
    body: ph.String(),
  },
});

export const RemoveUseCaseInput = ph.input("RemoveUseCaseInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddBoundaryInput = ph.input("AddBoundaryInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(BoundaryKind, { required: true }),
    packageId: ph.OID(),
    text: ph.String({ required: true }),
    value: ph.String(),
  },
});

export const UpdateBoundaryInput = ph.input("UpdateBoundaryInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(BoundaryKind),
    packageId: ph.OID(),
    text: ph.String(),
    value: ph.String(),
  },
});

export const RemoveBoundaryInput = ph.input("RemoveBoundaryInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddSectionInput = ph.input("AddSectionInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(SectionKind, { required: true }),
    title: ph.String(),
    body: ph.String(),
    positioningId: ph.OID(),
  },
});

export const UpdateSectionInput = ph.input("UpdateSectionInput", {
  fields: {
    id: ph.OID({ required: true }),
    title: ph.String(),
    body: ph.String(),
    positioningId: ph.OID(),
  },
});

export const RemoveSectionInput = ph.input("RemoveSectionInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const ReorderSectionsInput = ph.input("ReorderSectionsInput", {
  fields: { ids: ph.list(ph.OID({ required: true }), { required: true }) },
});

export const AddClauseInput = ph.input("AddClauseInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(ClauseKind, { required: true }),
    title: ph.String({ required: true }),
    body: ph.String(),
  },
});

export const UpdateClauseInput = ph.input("UpdateClauseInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(ClauseKind),
    title: ph.String(),
    body: ph.String(),
  },
});

export const RemoveClauseInput = ph.input("RemoveClauseInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const ReorderClausesInput = ph.input("ReorderClausesInput", {
  fields: { ids: ph.list(ph.OID({ required: true }), { required: true }) },
});

export const AddAnnexInput = ph.input("AddAnnexInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(AnnexKind, { required: true }),
    title: ph.String({ required: true }),
    body: ph.String(),
    partOfAgreement: ph.Boolean(),
  },
});

export const UpdateAnnexInput = ph.input("UpdateAnnexInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(AnnexKind),
    title: ph.String(),
    body: ph.String(),
    partOfAgreement: ph.Boolean(),
  },
});

export const RemoveAnnexInput = ph.input("RemoveAnnexInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddFigureFileInput = ph.input("AddFigureFileInput", {
  fields: {
    ref: ph.AttachmentRef({ required: true }),
    name: ph.String({ required: true }),
    type: ph.String({ required: true }),
  },
});

export const AddFigureInput = ph.input("AddFigureInput", {
  fields: {
    id: ph.OID({ required: true }),
    anchorKind: ph.ref(FigureAnchorKind, { required: true }),
    anchorId: ph.OID({ required: true }),
    file: ph.ref(AddFigureFileInput, { required: true }),
    caption: ph.String(),
  },
});

export const UpdateFigureFileInput = ph.input("UpdateFigureFileInput", {
  fields: {
    ref: ph.AttachmentRef({ required: true }),
    name: ph.String({ required: true }),
    type: ph.String({ required: true }),
  },
});

export const UpdateFigureInput = ph.input("UpdateFigureInput", {
  fields: {
    id: ph.OID({ required: true }),
    file: ph.ref(UpdateFigureFileInput),
    caption: ph.String(),
  },
});

export const RemoveFigureInput = ph.input("RemoveFigureInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const ReorderFiguresInput = ph.input("ReorderFiguresInput", {
  fields: {
    anchorKind: ph.ref(FigureAnchorKind, { required: true }),
    anchorId: ph.OID({ required: true }),
    ids: ph.list(ph.OID({ required: true }), { required: true }),
  },
});

export const proposalModel = defineDocumentModel({
  id: "powerbd/proposal",
  name: "Proposal",
  description:
    "One proposal sent to a client on a lead: what is offered and on which terms, how far it has got, the client's answer, and the copy that was sent and the signed copy as files. A revision is a new proposal that replaces the sent one.",
  extension: "",
  version: 1,
  author: { name: "Powerhouse", website: "https://powerhouse.inc" },

  scopes: {
    global: {
      schema: ProposalState,
      initialValue: {
        title: null,
        code: null,
        leadId: null,
        recipient: null,
        contractingEntity: null,
        currency: null,
        validUntil: null,
        revisesProposalId: null,
        bindingOnSignature: false,
        processesPersonalData: false,
        status: "DRAFT",
        approvedBy: null,
        approvedAt: null,
        sentBy: null,
        sentAt: null,
        sentCopy: null,
        chosenOptionId: null,
        answeredAt: null,
        reason: null,
        signedCopy: null,
        supersededByProposalId: null,
        references: [],
        packages: [],
        deliverables: [],
        options: [],
        paymentSteps: [],
        actors: [],
        useCases: [],
        boundaries: [],
        sections: [],
        clauses: [],
        annexes: [],
        figures: [],
      },
    },
  },
});
