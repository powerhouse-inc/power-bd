/**
 * Version 1 of the Playbook document model: its metadata, its state
 * types and its operations' inputs. Migrated from the stored specification by
 * ph migrate; with the modules, this file is now the model's source of truth.
 */
import { defineDocumentModel, ph } from "document-model";

export const PositioningStatus = ph.enum("PositioningStatus", {
  values: ["DRAFT", "APPROVED", "RETIRED"],
});

export const VaultRef = ph.object("VaultRef", {
  fields: {
    id: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const Positioning = ph.object("Positioning", {
  fields: {
    id: ph.OID({ required: true }),
    title: ph.String({ required: true }),
    text: ph.String({ required: true }),
    status: ph.ref(PositioningStatus, { required: true }),
    approvedBy: ph.EthereumAddress(),
    approvedAt: ph.DateTime(),
    comparables: ph.list(ph.ref(VaultRef, { required: true }), {
      required: true,
    }),
    proofCaseIds: ph.list(ph.OID({ required: true }), { required: true }),
  },
});

export const ProofCase = ph.object("ProofCase", {
  fields: {
    id: ph.OID({ required: true }),
    title: ph.String({ required: true }),
    summary: ph.String(),
    evidence: ph.list(ph.ref(VaultRef, { required: true }), { required: true }),
    mayBeNamedPublicly: ph.Boolean({ required: true }),
    comparables: ph.list(ph.ref(VaultRef, { required: true }), {
      required: true,
    }),
  },
});

export const NeverClaim = ph.object("NeverClaim", {
  fields: {
    id: ph.OID({ required: true }),
    claim: ph.String({ required: true }),
    reason: ph.String(),
    phrases: ph.list(ph.String({ required: true }), { required: true }),
  },
});

export const PlaybookState = ph.object("PlaybookState", {
  fields: {
    positioning: ph.list(ph.ref(Positioning, { required: true }), {
      required: true,
    }),
    proofCases: ph.list(ph.ref(ProofCase, { required: true }), {
      required: true,
    }),
    neverClaims: ph.list(ph.ref(NeverClaim, { required: true }), {
      required: true,
    }),
  },
});

export const AddPositioningInput = ph.input("AddPositioningInput", {
  fields: {
    id: ph.OID({ required: true }),
    title: ph.String({ required: true }),
    text: ph.String({ required: true }),
  },
});

export const UpdatePositioningInput = ph.input("UpdatePositioningInput", {
  fields: {
    id: ph.OID({ required: true }),
    title: ph.String(),
    text: ph.String(),
  },
});

export const ApprovePositioningInput = ph.input("ApprovePositioningInput", {
  fields: {
    id: ph.OID({ required: true }),
    approvedBy: ph.EthereumAddress({ required: true }),
    approvedAt: ph.DateTime({ required: true }),
  },
});

export const RetirePositioningInput = ph.input("RetirePositioningInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const LinkPositioningComparableInput = ph.input(
  "LinkPositioningComparableInput",
  {
    fields: {
      positioningId: ph.OID({ required: true }),
      comparableId: ph.PHID({ required: true }),
      title: ph.String({ required: true }),
    },
  },
);

export const UnlinkPositioningComparableInput = ph.input(
  "UnlinkPositioningComparableInput",
  {
    fields: {
      positioningId: ph.OID({ required: true }),
      comparableId: ph.PHID({ required: true }),
    },
  },
);

export const LinkPositioningProofInput = ph.input("LinkPositioningProofInput", {
  fields: {
    positioningId: ph.OID({ required: true }),
    proofCaseId: ph.OID({ required: true }),
  },
});

export const UnlinkPositioningProofInput = ph.input(
  "UnlinkPositioningProofInput",
  {
    fields: {
      positioningId: ph.OID({ required: true }),
      proofCaseId: ph.OID({ required: true }),
    },
  },
);

export const AddProofCaseInput = ph.input("AddProofCaseInput", {
  fields: {
    id: ph.OID({ required: true }),
    title: ph.String({ required: true }),
    summary: ph.String(),
    mayBeNamedPublicly: ph.Boolean({ required: true }),
  },
});

export const UpdateProofCaseInput = ph.input("UpdateProofCaseInput", {
  fields: {
    id: ph.OID({ required: true }),
    title: ph.String(),
    summary: ph.String(),
    mayBeNamedPublicly: ph.Boolean(),
  },
});

export const RemoveProofCaseInput = ph.input("RemoveProofCaseInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const AddProofEvidenceInput = ph.input("AddProofEvidenceInput", {
  fields: {
    proofCaseId: ph.OID({ required: true }),
    evidenceId: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const RemoveProofEvidenceInput = ph.input("RemoveProofEvidenceInput", {
  fields: {
    proofCaseId: ph.OID({ required: true }),
    evidenceId: ph.PHID({ required: true }),
  },
});

export const LinkProofComparableInput = ph.input("LinkProofComparableInput", {
  fields: {
    proofCaseId: ph.OID({ required: true }),
    comparableId: ph.PHID({ required: true }),
    title: ph.String({ required: true }),
  },
});

export const UnlinkProofComparableInput = ph.input(
  "UnlinkProofComparableInput",
  {
    fields: {
      proofCaseId: ph.OID({ required: true }),
      comparableId: ph.PHID({ required: true }),
    },
  },
);

export const AddNeverClaimInput = ph.input("AddNeverClaimInput", {
  fields: {
    id: ph.OID({ required: true }),
    claim: ph.String({ required: true }),
    reason: ph.String(),
    phrases: ph.list(ph.String({ required: true }), { required: true }),
  },
});

export const UpdateNeverClaimInput = ph.input("UpdateNeverClaimInput", {
  fields: {
    id: ph.OID({ required: true }),
    claim: ph.String(),
    reason: ph.String(),
    phrases: ph.list(ph.String({ required: true })),
  },
});

export const RemoveNeverClaimInput = ph.input("RemoveNeverClaimInput", {
  fields: { id: ph.OID({ required: true }) },
});

export const playbookModel = defineDocumentModel({
  id: "powerbd/playbook",
  name: "Playbook",
  description:
    "What the team says about itself: positioning that a person approves, the proof cases that back it, and the claims we must never make. One per drive; outreach is drafted from it and checked against it.",
  extension: "",
  version: 1,
  author: { name: "Powerhouse", website: "https://powerhouse.inc" },

  scopes: {
    global: {
      schema: PlaybookState,
      initialValue: {
        positioning: [],
        proofCases: [],
        neverClaims: [],
      },
    },
  },
});
