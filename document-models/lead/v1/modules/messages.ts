/**
 * The Lead messages operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  ApproveMessageInput,
  DiscardMessageInput,
  DraftMessageInput,
  leadModel,
  MarkMessageSentInput,
  ReopenMessageInput,
  UpdateMessageInput,
} from "../definition.js";
import {
  AngleNotFoundError,
  DuplicateMessageIdError,
  MessageFinalError,
  MessageNotApprovedError,
  MessageNotDraftError,
  MessageNotFoundError,
} from "../errors.js";

export const leadMessages = leadModel.module("messages", {
  description:
    "Outreach messages: drafted, approved by a person, sent by a person",
  operations: (scopes) => ({
    draftMessage: scopes.global({
      description: "Draft an outreach message on the lead",
      input: DraftMessageInput,
      errors: [
        DuplicateMessageIdError,
        AngleNotFoundError.describe(
          "The angle a message uses must be one of this lead's angles",
        ),
      ],
      reduce(state, _input, { action }) {
        const {
          id,
          channel,
          recipient,
          subject,
          body,
          angleId,
          draftedBy,
          draftedAt,
        } = action.input;
        if (state.messages.some((message) => message.id === id))
          throw new DuplicateMessageIdError(`Message ${id} already exists`);
        if (
          angleId != null &&
          !state.angles.some((angle) => angle.id === angleId)
        )
          throw new AngleNotFoundError(`Angle ${angleId} not found`);
        state.messages.push({
          id,
          channel,
          recipient: recipient
            ? { contactId: recipient.contactId, personId: recipient.personId }
            : null,
          subject: subject ?? null,
          body,
          angleId: angleId ?? null,
          status: "DRAFT",
          draftedBy,
          draftedAt,
          approvedBy: null,
          approvedAt: null,
          sentBy: null,
          sentAt: null,
        });
      },
    }),
    updateMessage: scopes.global({
      description: "Edit a draft's channel, recipient, subject, body or angle",
      input: UpdateMessageInput,
      errors: [
        MessageNotFoundError,
        MessageNotDraftError,
        AngleNotFoundError.describe(
          "The angle a message uses must be one of this lead's angles",
        ),
      ],
      reduce(state, _input, { action }) {
        const { id, channel, recipient, subject, body, angleId } = action.input;
        const message = state.messages.find((m) => m.id === id);
        if (!message) throw new MessageNotFoundError(`Message ${id} not found`);
        if (message.status !== "DRAFT")
          throw new MessageNotDraftError(
            "Only a draft can be updated or approved",
          );
        if (
          angleId != null &&
          !state.angles.some((angle) => angle.id === angleId)
        )
          throw new AngleNotFoundError(`Angle ${angleId} not found`);
        if (channel != null) message.channel = channel;
        if (recipient !== undefined)
          message.recipient = recipient
            ? { contactId: recipient.contactId, personId: recipient.personId }
            : null;
        if (subject !== undefined) message.subject = subject;
        if (body != null) message.body = body;
        if (angleId !== undefined) message.angleId = angleId;
      },
    }),
    approveMessage: scopes.global({
      description: "Approve a draft for sending; only a person may do this",
      input: ApproveMessageInput,
      errors: [MessageNotFoundError, MessageNotDraftError],
      reduce(state, _input, { action }) {
        const { id, approvedBy, approvedAt } = action.input;
        const message = state.messages.find((m) => m.id === id);
        if (!message) throw new MessageNotFoundError(`Message ${id} not found`);
        if (message.status !== "DRAFT")
          throw new MessageNotDraftError(
            "Only a draft can be updated or approved",
          );
        message.status = "APPROVED";
        message.approvedBy = approvedBy;
        message.approvedAt = approvedAt;
      },
    }),
    reopenMessage: scopes.global({
      description: "Return an approved message to draft and clear its approval",
      input: ReopenMessageInput,
      errors: [MessageNotFoundError, MessageNotApprovedError],
      reduce(state, _input, { action }) {
        const { id } = action.input;
        const message = state.messages.find((m) => m.id === id);
        if (!message) throw new MessageNotFoundError(`Message ${id} not found`);
        if (message.status !== "APPROVED")
          throw new MessageNotApprovedError(
            "Only an approved message can be reopened or marked sent",
          );
        message.status = "DRAFT";
        message.approvedBy = null;
        message.approvedAt = null;
      },
    }),
    markMessageSent: scopes.global({
      description:
        "Record that a person sent an approved message; only a person may do this",
      input: MarkMessageSentInput,
      errors: [MessageNotFoundError, MessageNotApprovedError],
      reduce(state, _input, { action }) {
        const { id, sentBy, sentAt } = action.input;
        const message = state.messages.find((m) => m.id === id);
        if (!message) throw new MessageNotFoundError(`Message ${id} not found`);
        if (message.status !== "APPROVED")
          throw new MessageNotApprovedError(
            "Only an approved message can be reopened or marked sent",
          );
        message.status = "SENT";
        message.sentBy = sentBy;
        message.sentAt = sentAt;
      },
    }),
    discardMessage: scopes.global({
      description:
        "Discard a draft or an approved message that will not be sent",
      input: DiscardMessageInput,
      errors: [MessageNotFoundError, MessageFinalError],
      reduce(state, _input, { action }) {
        const { id } = action.input;
        const message = state.messages.find((m) => m.id === id);
        if (!message) throw new MessageNotFoundError(`Message ${id} not found`);
        if (message.status === "SENT" || message.status === "DISCARDED")
          throw new MessageFinalError("A sent or discarded message is final");
        message.status = "DISCARDED";
      },
    }),
  }),
});
