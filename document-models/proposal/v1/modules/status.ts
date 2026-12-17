/**
 * The Proposal status operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  ApproveProposalInput,
  MarkProposalSentInput,
  proposalModel,
  RecordProposalAnswerInput,
  ReopenProposalInput,
  SetSentCopyInput,
  SetSignedCopyInput,
  SupersedeProposalInput,
  WithdrawProposalInput,
} from "../definition.js";
import {
  AnswerAlreadyRecordedError,
  ApprovalOptionRequiredError,
  ChosenOptionNotFoundError,
  ContractingEntityRequiredError,
  CurrencyRequiredError,
  DeclineReasonRequiredError,
  FileNameRequiredError,
  FileTypeRequiredError,
  LeadRequiredError,
  ProposalFinalError,
  ProposalNotApprovedError,
  ProposalNotDraftError,
  ProposalNotSentError,
  ProposalNotSupersedableError,
  ReplacementRequiredError,
  SentCopyNotAllowedError,
  SignedCopyNotAllowedError,
  ValidUntilRequiredError,
  WithdrawReasonRequiredError,
} from "../errors.js";

type FileInput = {
  ref: `attachment://v${number}:${string}`;
  name: string;
  type: string;
};

/** A file needs a reference (the scalar checks its form), a name and a type. */
function checkedFile(file: FileInput) {
  if (file.name.trim() === "")
    throw new FileNameRequiredError("A file needs a name");
  if (file.type.trim() === "")
    throw new FileTypeRequiredError("A file needs a type");
  return { ref: file.ref, name: file.name, type: file.type };
}

export const proposalStatus = proposalModel.module("status", {
  description:
    "Approval, sending, the client's answer, withdrawal and replacement, with the copy that was sent and the signed copy",
  operations: (scopes) => ({
    approveProposal: scopes.global({
      description: "Approve a draft for sending; only a person may do this",
      input: ApproveProposalInput,
      errors: [
        ProposalNotDraftError.describe("Only a draft proposal can be approved"),
        LeadRequiredError,
        ContractingEntityRequiredError,
        CurrencyRequiredError,
        ValidUntilRequiredError,
        ApprovalOptionRequiredError,
      ],
      reduce(state, _input, { action }) {
        if (state.status !== "DRAFT")
          throw new ProposalNotDraftError(
            "Only a draft proposal can be approved",
          );
        if (state.leadId == null)
          throw new LeadRequiredError("Approval needs a lead");
        if (state.contractingEntity == null)
          throw new ContractingEntityRequiredError(
            "Approval needs a contracting entity",
          );
        if (state.currency == null)
          throw new CurrencyRequiredError("Approval needs a currency");
        if (state.validUntil == null)
          throw new ValidUntilRequiredError(
            "Approval needs a valid-until date",
          );
        if (!state.options.some((option) => option.packageIds.length > 0))
          throw new ApprovalOptionRequiredError(
            "Approval needs an option with at least one package",
          );
        state.status = "APPROVED";
        state.approvedBy = action.input.approvedBy;
        state.approvedAt = action.input.approvedAt;
      },
    }),
    reopenProposal: scopes.global({
      description:
        "Return an approved proposal to draft and clear its approval",
      input: ReopenProposalInput,
      errors: [
        ProposalNotApprovedError.describe(
          "Only an approved proposal can be reopened",
        ),
      ],
      reduce(state, _input) {
        if (state.status !== "APPROVED")
          throw new ProposalNotApprovedError(
            "Only an approved proposal can be reopened",
          );
        state.status = "DRAFT";
        state.approvedBy = null;
        state.approvedAt = null;
      },
    }),
    markProposalSent: scopes.global({
      description:
        "Record that a person sent an approved proposal, with the copy that was sent when there is one; only a person may do this",
      input: MarkProposalSentInput,
      errors: [
        ProposalNotApprovedError.describe(
          "Only an approved proposal can be marked sent",
        ),
        FileNameRequiredError,
        FileTypeRequiredError,
      ],
      reduce(state, _input, { action }) {
        if (state.status !== "APPROVED")
          throw new ProposalNotApprovedError(
            "Only an approved proposal can be marked sent",
          );
        const copy = action.input.copy ? checkedFile(action.input.copy) : null;
        state.status = "SENT";
        state.sentBy = action.input.sentBy;
        state.sentAt = action.input.sentAt;
        state.sentCopy = copy;
      },
    }),
    setSentCopy: scopes.global({
      description:
        "Set, replace or clear the copy that was sent; no file clears it",
      input: SetSentCopyInput,
      errors: [
        SentCopyNotAllowedError,
        FileNameRequiredError,
        FileTypeRequiredError,
      ],
      reduce(state, _input, { action }) {
        if (!["SENT", "ACCEPTED", "DECLINED"].includes(state.status))
          throw new SentCopyNotAllowedError(
            "The copy that was sent can change only while the proposal is sent, accepted or declined",
          );
        state.sentCopy = action.input.file
          ? checkedFile(action.input.file)
          : null;
      },
    }),
    recordProposalAnswer: scopes.global({
      description:
        "Record the client's answer, once: accepted with the option chosen, or declined with a reason",
      input: RecordProposalAnswerInput,
      errors: [
        AnswerAlreadyRecordedError,
        ProposalNotSentError,
        DeclineReasonRequiredError,
        ChosenOptionNotFoundError,
      ],
      reduce(state, _input, { action }) {
        const { accepted, chosenOptionId, reason, answeredAt } = action.input;
        if (state.status === "ACCEPTED" || state.status === "DECLINED")
          throw new AnswerAlreadyRecordedError(
            "The client's answer is recorded once",
          );
        if (state.status !== "SENT")
          throw new ProposalNotSentError(
            "An answer is recorded on a sent proposal",
          );
        if (!accepted && (reason == null || reason.trim() === ""))
          throw new DeclineReasonRequiredError(
            "A declined proposal needs a reason",
          );
        if (
          accepted &&
          !state.options.some((option) => option.id === chosenOptionId)
        )
          throw new ChosenOptionNotFoundError(
            "An accepted answer needs an option that exists",
          );
        state.status = accepted ? "ACCEPTED" : "DECLINED";
        state.chosenOptionId = accepted ? chosenOptionId! : null;
        state.reason = accepted ? null : reason!;
        state.answeredAt = answeredAt;
      },
    }),
    setSignedCopy: scopes.global({
      description: "Set, replace or clear the signed copy; no file clears it",
      input: SetSignedCopyInput,
      errors: [
        SignedCopyNotAllowedError,
        FileNameRequiredError,
        FileTypeRequiredError,
      ],
      reduce(state, _input, { action }) {
        if (state.status !== "ACCEPTED")
          throw new SignedCopyNotAllowedError(
            "The signed copy can change only while the proposal is accepted",
          );
        state.signedCopy = action.input.file
          ? checkedFile(action.input.file)
          : null;
      },
    }),
    withdrawProposal: scopes.global({
      description:
        "Withdraw a draft, approved or sent proposal we no longer stand behind, with the reason. Withdrawal is final",
      input: WithdrawProposalInput,
      errors: [ProposalFinalError, WithdrawReasonRequiredError],
      reduce(state, _input, { action }) {
        if (!["DRAFT", "APPROVED", "SENT"].includes(state.status))
          throw new ProposalFinalError(
            "An accepted, declined, withdrawn or superseded proposal cannot be withdrawn",
          );
        if (action.input.reason.trim() === "")
          throw new WithdrawReasonRequiredError(
            "Withdrawing a proposal needs a reason",
          );
        state.status = "WITHDRAWN";
        state.reason = action.input.reason;
      },
    }),
    supersedeProposal: scopes.global({
      description:
        "Mark a sent or declined proposal as replaced, naming the proposal that replaces it",
      input: SupersedeProposalInput,
      errors: [ProposalNotSupersedableError, ReplacementRequiredError],
      reduce(state, _input, { action }) {
        if (state.status !== "SENT" && state.status !== "DECLINED")
          throw new ProposalNotSupersedableError(
            "Only a sent or declined proposal can be superseded",
          );
        if (action.input.supersededByProposalId.trim() === "")
          throw new ReplacementRequiredError(
            "Superseding a proposal needs the proposal that replaces it",
          );
        state.status = "SUPERSEDED";
        state.supersededByProposalId = action.input.supersededByProposalId;
      },
    }),
  }),
});
