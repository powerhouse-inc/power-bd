/**
 * Version 1 of the Lead document model: its metadata, its state
 * types and its operations' inputs. Migrated from the stored specification by
 * ph migrate; with the modules, this file is now the model's source of truth.
 */
import { defineDocumentModel, ph } from "document-model";

export const LeadKind = ph.enum("LeadKind", {
  values: ["SALES", "PARTNERSHIP", "EXCHANGE", "INVESTOR"],
});

export const LeadStatus = ph.enum("LeadStatus", {
  values: [
    "TO_CONTACT",
    "IN_TOUCH",
    "MEETING_SET",
    "MET",
    "PROPOSAL",
    "WON",
    "LOST",
    "PARKED",
  ],
});

export const LeadSource = ph.enum("LeadSource", {
  values: ["EVENT", "REFERRAL", "INBOUND", "OUTBOUND", "PARTNER", "OTHER"],
});

export const Fit = ph.enum("Fit", {
  values: ["BEST", "GOOD", "LATER", "UNLIKELY"],
});

export const Angle = ph.object("Angle", {
  fields: {
    id: ph.OID({ required: true }),
    summary: ph.String({ required: true }),
    fit: ph.ref(Fit, { required: true }),
    positioningId: ph.OID(),
  },
});

export const MessageChannel = ph.enum("MessageChannel", {
  values: ["EMAIL", "LINKEDIN", "OTHER"],
});

export const PersonRef = ph.object("PersonRef", {
  fields: {
    contactId: ph.PHID({ required: true }),
    personId: ph.OID({ required: true }),
  },
});

export const MessageStatus = ph.enum("MessageStatus", {
  values: ["DRAFT", "APPROVED", "SENT", "DISCARDED"],
});

export const Message = ph.object("Message", {
  fields: {
    id: ph.OID({ required: true }),
    channel: ph.ref(MessageChannel, { required: true }),
    recipient: ph.ref(PersonRef),
    subject: ph.String(),
    body: ph.String({ required: true }),
    angleId: ph.OID(),
    status: ph.ref(MessageStatus, { required: true }),
    draftedBy: ph.EthereumAddress({ required: true }),
    draftedAt: ph.DateTime({ required: true }),
    approvedBy: ph.EthereumAddress(),
    approvedAt: ph.DateTime(),
    sentBy: ph.EthereumAddress(),
    sentAt: ph.DateTime(),
  },
});

export const NextStep = ph.object("NextStep", {
  fields: {
    id: ph.OID({ required: true }),
    text: ph.String({ required: true }),
    owner: ph.EthereumAddress(),
    dueDate: ph.Date(),
    doneAt: ph.DateTime(),
  },
});

export const InteractionKind = ph.enum("InteractionKind", {
  values: ["EMAIL", "CALL", "MEETING", "EVENT", "MESSAGE", "OTHER"],
});

export const InteractionStatus = ph.enum("InteractionStatus", {
  values: ["SCHEDULED", "HELD", "CANCELLED"],
});

export const VaultRef = ph.object("VaultRef", {
  fields: {
    id: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const InteractionOutcome = ph.enum("InteractionOutcome", {
  values: ["POSITIVE", "NEUTRAL", "NEGATIVE"],
});

export const Interaction = ph.object("Interaction", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(InteractionKind, { required: true }),
    status: ph.ref(InteractionStatus, { required: true }),
    at: ph.DateTime(),
    timeZone: ph.String(),
    summary: ph.String(),
    people: ph.list(ph.ref(PersonRef, { required: true }), { required: true }),
    teamMembers: ph.list(ph.EthereumAddress({ required: true }), {
      required: true,
    }),
    notesSource: ph.ref(VaultRef),
    outcome: ph.ref(InteractionOutcome),
  },
});

export const DealRole = ph.enum("DealRole", {
  values: ["CHAMPION", "DECISION_MAKER", "INFLUENCER", "BLOCKER", "USER"],
});

export const ContactLink = ph.object("ContactLink", {
  fields: {
    id: ph.OID({ required: true }),
    contactId: ph.PHID({ required: true }),
    personId: ph.OID(),
    role: ph.String(),
    dealRole: ph.ref(DealRole),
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

export const ConfidentialItem = ph.object("ConfidentialItem", {
  fields: {
    id: ph.OID({ required: true }),
    subjectContactId: ph.PHID(),
    text: ph.String({ required: true }),
    addedBy: ph.EthereumAddress({ required: true }),
    addedAt: ph.DateTime({ required: true }),
  },
});

export const LeadState = ph.object("LeadState", {
  fields: {
    name: ph.String(),
    kind: ph.ref(LeadKind),
    organisationId: ph.PHID(),
    owner: ph.EthereumAddress(),
    status: ph.ref(LeadStatus, { required: true }),
    parkedFrom: ph.ref(LeadStatus),
    statusReason: ph.String(),
    closedAt: ph.DateTime(),
    source: ph.ref(LeadSource),
    sourceDetail: ph.String(),
    expectedCloseDate: ph.Date(),
    angles: ph.list(ph.ref(Angle, { required: true }), { required: true }),
    messages: ph.list(ph.ref(Message, { required: true }), { required: true }),
    nextSteps: ph.list(ph.ref(NextStep, { required: true }), {
      required: true,
    }),
    interactions: ph.list(ph.ref(Interaction, { required: true }), {
      required: true,
    }),
    contactLinks: ph.list(ph.ref(ContactLink, { required: true }), {
      required: true,
    }),
    references: ph.list(ph.ref(Reference, { required: true }), {
      required: true,
    }),
    confidentialItems: ph.list(ph.ref(ConfidentialItem, { required: true }), {
      required: true,
    }),
  },
});

export const SetLeadDetailsInput = ph.input("SetLeadDetailsInput", {
  fields: {
    name: ph.String(),
    kind: ph.ref(LeadKind),
    organisationId: ph.PHID(),
  },
});

export const SetOwnerInput = ph.input("SetOwnerInput", {
  fields: { owner: ph.EthereumAddress() },
});

export const SetLeadSourceInput = ph.input("SetLeadSourceInput", {
  fields: { source: ph.ref(LeadSource), sourceDetail: ph.String() },
});

export const SetExpectedCloseInput = ph.input("SetExpectedCloseInput", {
  fields: { expectedCloseDate: ph.Date() },
});

export const SetLeadStatusInput = ph.input("SetLeadStatusInput", {
  fields: {
    status: ph.ref(LeadStatus, { required: true }),
    reason: ph.String(),
    changedAt: ph.DateTime({ required: true }),
  },
});

export const ParkLeadInput = ph.input("ParkLeadInput", {
  fields: {
    reason: ph.String({ required: true }),
    parkedAt: ph.DateTime({ required: true }),
  },
});

export const UnparkLeadInput = ph.input("UnparkLeadInput", { fields: {} });

export const AddAngleInput = ph.input("AddAngleInput", {
  fields: {
    id: ph.OID({ required: true }),
    summary: ph.String({ required: true }),
    fit: ph.ref(Fit, { required: true }),
    positioningId: ph.OID(),
  },
});

export const UpdateAngleInput = ph.input("UpdateAngleInput", {
  fields: {
    id: ph.OID({ required: true }),
    summary: ph.String(),
    fit: ph.ref(Fit),
    positioningId: ph.OID(),
  },
});

export const RemoveAngleInput = ph.input("RemoveAngleInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const DraftMessageRecipientInput = ph.input(
  "DraftMessageRecipientInput",
  {
    fields: {
      contactId: ph.PHID({ required: true }),
      personId: ph.OID({ required: true }),
    },
  },
);

export const DraftMessageInput = ph.input("DraftMessageInput", {
  fields: {
    id: ph.OID({ required: true }),
    channel: ph.ref(MessageChannel, { required: true }),
    recipient: ph.ref(DraftMessageRecipientInput),
    subject: ph.String(),
    body: ph.String({ required: true }),
    angleId: ph.OID(),
    draftedBy: ph.EthereumAddress({ required: true }),
    draftedAt: ph.DateTime({ required: true }),
  },
});

export const UpdateMessageRecipientInput = ph.input(
  "UpdateMessageRecipientInput",
  {
    fields: {
      contactId: ph.PHID({ required: true }),
      personId: ph.OID({ required: true }),
    },
  },
);

export const UpdateMessageInput = ph.input("UpdateMessageInput", {
  fields: {
    id: ph.OID({ required: true }),
    channel: ph.ref(MessageChannel),
    recipient: ph.ref(UpdateMessageRecipientInput),
    subject: ph.String(),
    body: ph.String(),
    angleId: ph.OID(),
  },
});

export const ApproveMessageInput = ph.input("ApproveMessageInput", {
  fields: {
    id: ph.OID({ required: true }),
    approvedBy: ph.EthereumAddress({ required: true }),
    approvedAt: ph.DateTime({ required: true }),
  },
});

export const ReopenMessageInput = ph.input("ReopenMessageInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const MarkMessageSentInput = ph.input("MarkMessageSentInput", {
  fields: {
    id: ph.OID({ required: true }),
    sentBy: ph.EthereumAddress({ required: true }),
    sentAt: ph.DateTime({ required: true }),
  },
});

export const DiscardMessageInput = ph.input("DiscardMessageInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddNextStepInput = ph.input("AddNextStepInput", {
  fields: {
    id: ph.OID({ required: true }),
    text: ph.String({ required: true }),
    owner: ph.EthereumAddress(),
    dueDate: ph.Date(),
  },
});

export const UpdateNextStepInput = ph.input("UpdateNextStepInput", {
  fields: {
    id: ph.OID({ required: true }),
    text: ph.String(),
    owner: ph.EthereumAddress(),
    dueDate: ph.Date(),
  },
});

export const CompleteNextStepInput = ph.input("CompleteNextStepInput", {
  fields: {
    id: ph.OID({ required: true }),
    doneAt: ph.DateTime({ required: true }),
  },
});

export const ReopenNextStepInput = ph.input("ReopenNextStepInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const RemoveNextStepInput = ph.input("RemoveNextStepInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddInteractionPersonInput = ph.input("AddInteractionPersonInput", {
  fields: {
    contactId: ph.PHID({ required: true }),
    personId: ph.OID({ required: true }),
  },
});

export const AddInteractionNotesSourceInput = ph.input(
  "AddInteractionNotesSourceInput",
  {
    fields: {
      id: ph.PHID({ required: true }),
      title: ph.String({ required: true }),
    },
  },
);

export const AddInteractionInput = ph.input("AddInteractionInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(InteractionKind, { required: true }),
    status: ph.ref(InteractionStatus, { required: true }),
    at: ph.DateTime(),
    timeZone: ph.String(),
    summary: ph.String(),
    people: ph.list(ph.ref(AddInteractionPersonInput, { required: true })),
    teamMembers: ph.list(ph.EthereumAddress({ required: true })),
    notesSource: ph.ref(AddInteractionNotesSourceInput),
  },
});

export const UpdateInteractionPersonInput = ph.input(
  "UpdateInteractionPersonInput",
  {
    fields: {
      contactId: ph.PHID({ required: true }),
      personId: ph.OID({ required: true }),
    },
  },
);

export const UpdateInteractionNotesSourceInput = ph.input(
  "UpdateInteractionNotesSourceInput",
  {
    fields: {
      id: ph.PHID({ required: true }),
      title: ph.String({ required: true }),
    },
  },
);

export const UpdateInteractionInput = ph.input("UpdateInteractionInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(InteractionKind),
    status: ph.ref(InteractionStatus),
    at: ph.DateTime(),
    timeZone: ph.String(),
    summary: ph.String(),
    people: ph.list(ph.ref(UpdateInteractionPersonInput, { required: true })),
    teamMembers: ph.list(ph.EthereumAddress({ required: true })),
    notesSource: ph.ref(UpdateInteractionNotesSourceInput),
  },
});

export const RemoveInteractionInput = ph.input("RemoveInteractionInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const LinkContactInput = ph.input("LinkContactInput", {
  fields: {
    id: ph.OID({ required: true }),
    contactId: ph.PHID({ required: true }),
    personId: ph.OID(),
    role: ph.String(),
  },
});

export const UnlinkContactInput = ph.input("UnlinkContactInput", {
  fields: { id: ph.OID({ required: true }) },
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

export const AddConfidentialItemInput = ph.input("AddConfidentialItemInput", {
  fields: {
    id: ph.OID({ required: true }),
    subjectContactId: ph.PHID(),
    text: ph.String({ required: true }),
    addedBy: ph.EthereumAddress({ required: true }),
    addedAt: ph.DateTime({ required: true }),
  },
});

export const RemoveConfidentialItemInput = ph.input(
  "RemoveConfidentialItemInput",
  { fields: { id: ph.OID({ required: true }) } },
);

export const SetContactLinkDealRoleInput = ph.input(
  "SetContactLinkDealRoleInput",
  { fields: { id: ph.OID({ required: true }), dealRole: ph.ref(DealRole) } },
);

export const SetInteractionOutcomeInput = ph.input(
  "SetInteractionOutcomeInput",
  {
    fields: {
      id: ph.OID({ required: true }),
      outcome: ph.ref(InteractionOutcome),
    },
  },
);

export const leadModel = defineDocumentModel({
  id: "powerbd/lead",
  name: "Lead",
  description:
    "One sales, partnership, exchange or investor relationship: who it is with, who owns it, how far it has got, the angles we could take and the outreach messages a person approves and sends.",
  extension: "",
  version: 1,
  author: { name: "Powerhouse", website: "https://powerhouse.inc" },

  scopes: {
    global: {
      schema: LeadState,
      initialValue: {
        name: null,
        kind: null,
        organisationId: null,
        owner: null,
        status: "TO_CONTACT",
        parkedFrom: null,
        statusReason: null,
        closedAt: null,
        source: null,
        sourceDetail: null,
        expectedCloseDate: null,
        angles: [],
        messages: [],
        nextSteps: [],
        interactions: [],
        contactLinks: [],
        references: [],
        confidentialItems: [],
      },
    },
  },
});
