/**
 * Version 1 of the Opportunity document model: its metadata, its state
 * types and its operations' inputs. Migrated from the stored specification by
 * ph migrate; with the modules, this file is now the model's source of truth.
 */
import { defineDocumentModel, ph } from "document-model";

export const VaultRef = ph.object("VaultRef", {
  fields: {
    id: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const Instrument = ph.enum("Instrument", {
  values: [
    "GRANT",
    "FELLOWSHIP",
    "ACCELERATOR",
    "CONSORTIUM_CALL",
    "EQUITY",
    "IN_KIND",
    "PRIZE",
    "MIXED",
  ],
});

export const Fit = ph.enum("Fit", {
  values: ["BEST", "GOOD", "LATER", "UNLIKELY"],
});

export const OpportunityStatus = ph.enum("OpportunityStatus", {
  values: [
    "WATCHING",
    "TO_EVALUATE",
    "DECIDING",
    "PREPARING",
    "SUBMITTED",
    "NEXT_STAGE",
    "AWARDED",
    "REJECTED",
    "WITHDRAWN",
    "NO_GO",
  ],
});

export const Blocked = ph.object("Blocked", {
  fields: { decisionId: ph.PHID(), text: ph.String() },
});

export const GoNoGo = ph.enum("GoNoGo", { values: ["GO", "NO_GO"] });

export const GoNoGoDecision = ph.object("GoNoGoDecision", {
  fields: {
    id: ph.OID({ required: true }),
    decision: ph.ref(GoNoGo, { required: true }),
    decidedBy: ph.EthereumAddress({ required: true }),
    reason: ph.String({ required: true }),
    attemptsLeft: ph.Int(),
    decidedAt: ph.DateTime({ required: true }),
  },
});

export const StepKind = ph.enum("StepKind", {
  values: [
    "LETTER_OF_INTENT",
    "CUT_OFF",
    "STAGE",
    "FULL_PROPOSAL",
    "INTERVIEW",
    "EXPECTED_RESULT",
    "OTHER",
  ],
});

export const Step = ph.object("Step", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(StepKind, { required: true }),
    label: ph.String({ required: true }),
    at: ph.DateTime({ required: true }),
    timeZone: ph.String({ required: true }),
    targeted: ph.Boolean({ required: true }),
    source: ph.String({ required: true }),
    checkedAt: ph.DateTime({ required: true }),
  },
});

export const ConditionKind = ph.enum("ConditionKind", {
  values: [
    "ELIGIBILITY",
    "COUNTRY",
    "LEGAL_FORM",
    "READINESS",
    "PURPOSE",
    "CO_FUNDING",
    "CONSORTIUM",
    "OTHER",
  ],
});

export const ConditionState = ph.enum("ConditionState", {
  values: ["MET", "NOT_MET", "UNKNOWN", "WAITING_ON_DECISION"],
});

export const Condition = ph.object("Condition", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(ConditionKind, { required: true }),
    text: ph.String({ required: true }),
    state: ph.ref(ConditionState, { required: true }),
    decisionIds: ph.list(ph.PHID({ required: true }), { required: true }),
    factNotes: ph.list(ph.ref(VaultRef, { required: true }), {
      required: true,
    }),
    source: ph.String({ required: true }),
    checkedAt: ph.DateTime({ required: true }),
  },
});

export const AttemptLimit = ph.object("AttemptLimit", {
  fields: {
    max: ph.Int({ required: true }),
    withdrawnCounts: ph.Boolean({ required: true }),
    source: ph.String({ required: true }),
    checkedAt: ph.DateTime({ required: true }),
  },
});

export const SubmissionResult = ph.enum("SubmissionResult", {
  values: ["PASSED", "AWARDED", "UNSUCCESSFUL", "WITHDRAWN"],
});

export const SubmissionOutcome = ph.object("SubmissionOutcome", {
  fields: {
    result: ph.ref(SubmissionResult, { required: true }),
    amount: ph.Money(),
    currency: ph.Currency(),
    text: ph.String(),
    receivedAt: ph.DateTime({ required: true }),
  },
});

export const Submission = ph.object("Submission", {
  fields: {
    id: ph.OID({ required: true }),
    stepId: ph.OID(),
    submittedAt: ph.DateTime({ required: true }),
    where: ph.String(),
    submittedBy: ph.EthereumAddress({ required: true }),
    outcome: ph.ref(SubmissionOutcome),
  },
});

export const PartnerStatus = ph.enum("PartnerStatus", {
  values: ["ASKED", "INTERESTED", "COMMITTED", "SIGNED"],
});

export const Partner = ph.object("Partner", {
  fields: {
    id: ph.OID({ required: true }),
    organisationId: ph.PHID({ required: true }),
    role: ph.String(),
    country: ph.String(),
    status: ph.ref(PartnerStatus, { required: true }),
    leadId: ph.PHID(),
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

export const PersonRef = ph.object("PersonRef", {
  fields: {
    contactId: ph.PHID({ required: true }),
    personId: ph.OID({ required: true }),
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

export const ContactLink = ph.object("ContactLink", {
  fields: {
    id: ph.OID({ required: true }),
    contactId: ph.PHID({ required: true }),
    personId: ph.OID(),
    role: ph.String(),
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

export const OpportunityState = ph.object("OpportunityState", {
  fields: {
    name: ph.String(),
    funderId: ph.PHID(),
    programme: ph.ref(VaultRef),
    roundLabel: ph.String(),
    roundOpenedAt: ph.DateTime(),
    instrument: ph.ref(Instrument),
    amount: ph.Money(),
    currency: ph.Currency(),
    fundingRate: ph.Percentage(),
    whereToApply: ph.String(),
    rolling: ph.Boolean({ required: true }),
    owner: ph.EthereumAddress(),
    fit: ph.ref(Fit),
    fitReasoning: ph.ref(VaultRef),
    status: ph.ref(OpportunityStatus, { required: true }),
    statusReason: ph.String(),
    closedAt: ph.DateTime(),
    expectedOpening: ph.Date(),
    decideBy: ph.Date(),
    blocked: ph.ref(Blocked),
    goNoGoDecisions: ph.list(ph.ref(GoNoGoDecision, { required: true }), {
      required: true,
    }),
    steps: ph.list(ph.ref(Step, { required: true }), { required: true }),
    conditions: ph.list(ph.ref(Condition, { required: true }), {
      required: true,
    }),
    attemptLimit: ph.ref(AttemptLimit),
    applyingEntity: ph.ref(VaultRef),
    submissions: ph.list(ph.ref(Submission, { required: true }), {
      required: true,
    }),
    coordinatorId: ph.PHID(),
    partners: ph.list(ph.ref(Partner, { required: true }), { required: true }),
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

export const SetOpportunityDetailsProgrammeInput = ph.input(
  "SetOpportunityDetailsProgrammeInput",
  {
    fields: {
      id: ph.PHID({ required: true }),
      title: ph.String({ required: true }),
    },
  },
);

export const SetOpportunityDetailsInput = ph.input(
  "SetOpportunityDetailsInput",
  {
    fields: {
      name: ph.String(),
      funderId: ph.PHID(),
      programme: ph.ref(SetOpportunityDetailsProgrammeInput),
      roundLabel: ph.String(),
      roundOpenedAt: ph.DateTime(),
      instrument: ph.ref(Instrument),
      amount: ph.Money(),
      currency: ph.Currency(),
      fundingRate: ph.Percentage(),
      whereToApply: ph.String(),
      rolling: ph.Boolean(),
    },
  },
);

export const SetOwnerInput = ph.input("SetOwnerInput", {
  fields: { owner: ph.EthereumAddress() },
});

export const SetFitReasoningInput = ph.input("SetFitReasoningInput", {
  fields: {
    id: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const SetFitInput = ph.input("SetFitInput", {
  fields: { fit: ph.ref(Fit), reasoning: ph.ref(SetFitReasoningInput) },
});

export const SetOpportunityStatusInput = ph.input("SetOpportunityStatusInput", {
  fields: {
    status: ph.ref(OpportunityStatus, { required: true }),
    reason: ph.String(),
    changedAt: ph.DateTime({ required: true }),
  },
});

export const DecideGoNoGoInput = ph.input("DecideGoNoGoInput", {
  fields: {
    id: ph.OID({ required: true }),
    decision: ph.ref(GoNoGo, { required: true }),
    decidedBy: ph.EthereumAddress(),
    reason: ph.String({ required: true }),
    attemptsLeft: ph.Int(),
    decidedAt: ph.DateTime({ required: true }),
  },
});

export const SetBlockedInput = ph.input("SetBlockedInput", {
  fields: { decisionId: ph.PHID(), text: ph.String() },
});

export const ClearBlockedInput = ph.input("ClearBlockedInput", { fields: {} });

export const SetDecideByInput = ph.input("SetDecideByInput", {
  fields: { decideBy: ph.Date() },
});

export const SetExpectedOpeningInput = ph.input("SetExpectedOpeningInput", {
  fields: { expectedOpening: ph.Date() },
});

export const AddStepInput = ph.input("AddStepInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(StepKind, { required: true }),
    label: ph.String({ required: true }),
    at: ph.DateTime({ required: true }),
    timeZone: ph.String({ required: true }),
    source: ph.String(),
    checkedAt: ph.DateTime(),
  },
});

export const UpdateStepInput = ph.input("UpdateStepInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(StepKind),
    label: ph.String(),
    at: ph.DateTime(),
    timeZone: ph.String(),
    source: ph.String(),
    checkedAt: ph.DateTime(),
  },
});

export const RemoveStepInput = ph.input("RemoveStepInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const TargetCutOffInput = ph.input("TargetCutOffInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddConditionFactNoteInput = ph.input("AddConditionFactNoteInput", {
  fields: {
    id: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const AddConditionInput = ph.input("AddConditionInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(ConditionKind, { required: true }),
    text: ph.String({ required: true }),
    state: ph.ref(ConditionState),
    decisionIds: ph.list(ph.PHID({ required: true })),
    factNotes: ph.list(ph.ref(AddConditionFactNoteInput, { required: true })),
    source: ph.String(),
    checkedAt: ph.DateTime(),
  },
});

export const UpdateConditionFactNoteInput = ph.input(
  "UpdateConditionFactNoteInput",
  {
    fields: {
      id: ph.PHID({ required: true }),
      title: ph.String({ required: true }),
    },
  },
);

export const UpdateConditionInput = ph.input("UpdateConditionInput", {
  fields: {
    id: ph.OID({ required: true }),
    kind: ph.ref(ConditionKind),
    text: ph.String(),
    decisionIds: ph.list(ph.PHID({ required: true })),
    factNotes: ph.list(
      ph.ref(UpdateConditionFactNoteInput, { required: true }),
    ),
    source: ph.String(),
    checkedAt: ph.DateTime(),
  },
});

export const RemoveConditionInput = ph.input("RemoveConditionInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const MarkConditionInput = ph.input("MarkConditionInput", {
  fields: {
    id: ph.OID({ required: true }),
    state: ph.ref(ConditionState, { required: true }),
    checkedAt: ph.DateTime({ required: true }),
  },
});

export const SetAttemptLimitInput = ph.input("SetAttemptLimitInput", {
  fields: {
    max: ph.Int({ required: true }),
    withdrawnCounts: ph.Boolean({ required: true }),
    source: ph.String(),
    checkedAt: ph.DateTime(),
  },
});

export const ClearAttemptLimitInput = ph.input("ClearAttemptLimitInput", {
  fields: {},
});

export const SetApplyingEntityEntityInput = ph.input(
  "SetApplyingEntityEntityInput",
  {
    fields: {
      id: ph.PHID({ required: true }),
      title: ph.String({ required: true }),
    },
  },
);

export const SetApplyingEntityInput = ph.input("SetApplyingEntityInput", {
  fields: { entity: ph.ref(SetApplyingEntityEntityInput) },
});

export const MarkSubmissionInput = ph.input("MarkSubmissionInput", {
  fields: {
    id: ph.OID({ required: true }),
    stepId: ph.OID(),
    submittedAt: ph.DateTime({ required: true }),
    where: ph.String(),
    submittedBy: ph.EthereumAddress({ required: true }),
  },
});

export const RecordSubmissionOutcomeInput = ph.input(
  "RecordSubmissionOutcomeInput",
  {
    fields: {
      id: ph.OID({ required: true }),
      result: ph.ref(SubmissionResult, { required: true }),
      amount: ph.Money(),
      currency: ph.Currency(),
      text: ph.String(),
      receivedAt: ph.DateTime({ required: true }),
    },
  },
);

export const SetCoordinatorInput = ph.input("SetCoordinatorInput", {
  fields: { coordinatorId: ph.PHID() },
});

export const AddPartnerInput = ph.input("AddPartnerInput", {
  fields: {
    id: ph.OID({ required: true }),
    organisationId: ph.PHID({ required: true }),
    role: ph.String(),
    country: ph.String(),
    status: ph.ref(PartnerStatus),
    leadId: ph.PHID(),
  },
});

export const UpdatePartnerInput = ph.input("UpdatePartnerInput", {
  fields: {
    id: ph.OID({ required: true }),
    organisationId: ph.PHID(),
    role: ph.String(),
    country: ph.String(),
    status: ph.ref(PartnerStatus),
    leadId: ph.PHID(),
  },
});

export const RemovePartnerInput = ph.input("RemovePartnerInput", {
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

export const SetInteractionOutcomeInput = ph.input(
  "SetInteractionOutcomeInput",
  {
    fields: {
      id: ph.OID({ required: true }),
      outcome: ph.ref(InteractionOutcome),
    },
  },
);

export const opportunityModel = defineDocumentModel({
  id: "powerbd/opportunity",
  name: "Opportunity",
  description:
    "One round of a funding programme we pursue: the funder's facts, our fit, who owns it, how far it has got and the team lead's go-or-no-go decision.",
  extension: "",
  version: 1,
  author: { name: "Powerhouse", website: "https://powerhouse.inc" },

  scopes: {
    global: {
      schema: OpportunityState,
      initialValue: {
        name: null,
        funderId: null,
        programme: null,
        roundLabel: null,
        roundOpenedAt: null,
        instrument: null,
        amount: null,
        currency: null,
        fundingRate: null,
        whereToApply: null,
        rolling: false,
        owner: null,
        fit: null,
        fitReasoning: null,
        status: "TO_EVALUATE",
        statusReason: null,
        closedAt: null,
        expectedOpening: null,
        decideBy: null,
        blocked: null,
        goNoGoDecisions: [],
        steps: [],
        conditions: [],
        attemptLimit: null,
        applyingEntity: null,
        submissions: [],
        coordinatorId: null,
        partners: [],
        nextSteps: [],
        interactions: [],
        contactLinks: [],
        references: [],
        confidentialItems: [],
      },
    },
  },
});
