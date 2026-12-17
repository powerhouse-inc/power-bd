/**
 * The Lead relationship operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddConfidentialItemInput,
  AddInteractionInput,
  AddNextStepInput,
  AddReferenceInput,
  CompleteNextStepInput,
  leadModel,
  LinkContactInput,
  RemoveConfidentialItemInput,
  RemoveInteractionInput,
  RemoveNextStepInput,
  RemoveReferenceInput,
  ReopenNextStepInput,
  SetContactLinkDealRoleInput,
  SetInteractionOutcomeInput,
  UnlinkContactInput,
  UpdateInteractionInput,
  UpdateNextStepInput,
} from "../definition.js";
import {
  ConfidentialItemNotFoundError,
  ContactLinkNotFoundError,
  DuplicateConfidentialItemIdError,
  DuplicateContactLinkIdError,
  DuplicateInteractionIdError,
  DuplicateNextStepIdError,
  DuplicateReferenceError,
  DuplicateReferenceIdError,
  InteractionNotFoundError,
  InteractionNotHeldError,
  InvalidTimeZoneError,
  MeetingNeedsTimeError,
  NextStepAlreadyDoneError,
  NextStepNotDoneError,
  NextStepNotFoundError,
  ReferenceNotFoundError,
} from "../errors.js";

/**
 * UTC, or an IANA name of two or three parts. The name is checked for its form
 * only: runtimes carry different time-zone data, and a reducer must give the
 * same result wherever it replays.
 */
const TIME_ZONE_NAME =
  /^(?:UTC|[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+){1,2})$/;

/** A meeting that is scheduled or held needs an instant and a well-formed time zone. */
function checkWhen(
  kind: string,
  status: string,
  at: string | null,
  timeZone: string | null,
) {
  if (timeZone !== null && !TIME_ZONE_NAME.test(timeZone))
    throw new InvalidTimeZoneError(
      `"${timeZone}" is not a time zone name such as Europe/Zurich`,
    );
  if (
    kind === "MEETING" &&
    status !== "CANCELLED" &&
    (at === null || timeZone === null)
  )
    throw new MeetingNeedsTimeError(
      "A scheduled or held meeting needs an instant and a time zone",
    );
}

export const leadRelationship = leadModel.module("relationship", {
  description:
    "The parts every relationship carries: next steps, interactions, contact links, references and confidential items",
  operations: (scopes) => ({
    addNextStep: scopes.global({
      description: "Add a next step, open until it is done",
      input: AddNextStepInput,
      errors: [DuplicateNextStepIdError],
      reduce(state, _input, { action }) {
        const { id, text, owner, dueDate } = action.input;
        if (state.nextSteps.some((step) => step.id === id))
          throw new DuplicateNextStepIdError(`NextStep ${id} already exists`);
        state.nextSteps.push({
          id,
          text,
          owner: owner ?? null,
          dueDate: dueDate ?? null,
          doneAt: null,
        });
      },
    }),
    updateNextStep: scopes.global({
      description:
        "Change a next step's text, owner or due date; a field left out is unchanged",
      input: UpdateNextStepInput,
      errors: [NextStepNotFoundError],
      reduce(state, _input, { action }) {
        const { id, text, owner, dueDate } = action.input;
        const step = state.nextSteps.find((s) => s.id === id);
        if (!step) throw new NextStepNotFoundError(`NextStep ${id} not found`);
        if (text != null) step.text = text;
        if (owner !== undefined) step.owner = owner;
        if (dueDate !== undefined) step.dueDate = dueDate;
      },
    }),
    completeNextStep: scopes.global({
      description: "Mark a next step done",
      input: CompleteNextStepInput,
      errors: [NextStepNotFoundError, NextStepAlreadyDoneError],
      reduce(state, _input, { action }) {
        const { id, doneAt } = action.input;
        const step = state.nextSteps.find((s) => s.id === id);
        if (!step) throw new NextStepNotFoundError(`NextStep ${id} not found`);
        if (step.doneAt !== null)
          throw new NextStepAlreadyDoneError(`NextStep ${id} is already done`);
        step.doneAt = doneAt;
      },
    }),
    reopenNextStep: scopes.global({
      description: "Return a done next step to open",
      input: ReopenNextStepInput,
      errors: [NextStepNotFoundError, NextStepNotDoneError],
      reduce(state, _input, { action }) {
        const { id } = action.input;
        const step = state.nextSteps.find((s) => s.id === id);
        if (!step) throw new NextStepNotFoundError(`NextStep ${id} not found`);
        if (step.doneAt === null)
          throw new NextStepNotDoneError(`NextStep ${id} is not done`);
        step.doneAt = null;
      },
    }),
    removeNextStep: scopes.global({
      description: "Remove a next step",
      input: RemoveNextStepInput,
      errors: [NextStepNotFoundError],
      reduce(state, _input, { action }) {
        const { id } = action.input;
        if (!state.nextSteps.some((step) => step.id === id))
          throw new NextStepNotFoundError(`NextStep ${id} not found`);
        state.nextSteps = state.nextSteps.filter((step) => step.id !== id);
      },
    }),
    addInteraction: scopes.global({
      description:
        "Record an email, call, meeting, event or message, held or scheduled",
      input: AddInteractionInput,
      errors: [
        DuplicateInteractionIdError,
        MeetingNeedsTimeError,
        InvalidTimeZoneError,
      ],
      reduce(state, _input, { action }) {
        const { id, kind, status, summary, people, teamMembers, notesSource } =
          action.input;
        const at = action.input.at ?? null;
        const timeZone = action.input.timeZone ?? null;
        if (state.interactions.some((interaction) => interaction.id === id))
          throw new DuplicateInteractionIdError(
            `Interaction ${id} already exists`,
          );
        checkWhen(kind, status, at, timeZone);
        state.interactions.push({
          id,
          kind,
          status,
          at,
          timeZone,
          summary: summary ?? null,
          people: (people ?? []).map((p) => ({
            contactId: p.contactId,
            personId: p.personId,
          })),
          teamMembers: teamMembers ?? [],
          notesSource: notesSource
            ? { id: notesSource.id, title: notesSource.title }
            : null,
          outcome: null,
        });
      },
    }),
    updateInteraction: scopes.global({
      description: "Change an interaction; a field left out is unchanged",
      input: UpdateInteractionInput,
      errors: [
        InteractionNotFoundError,
        MeetingNeedsTimeError,
        InvalidTimeZoneError,
      ],
      reduce(state, _input, { action }) {
        const {
          id,
          kind,
          status,
          at,
          timeZone,
          summary,
          people,
          teamMembers,
          notesSource,
        } = action.input;
        const interaction = state.interactions.find((i) => i.id === id);
        if (!interaction)
          throw new InteractionNotFoundError(`Interaction ${id} not found`);
        const nextAt = at === undefined ? interaction.at : at;
        const nextZone =
          timeZone === undefined ? interaction.timeZone : timeZone;
        checkWhen(
          kind ?? interaction.kind,
          status ?? interaction.status,
          nextAt ?? null,
          nextZone ?? null,
        );
        if (kind != null) interaction.kind = kind;
        if (status != null) interaction.status = status;
        interaction.at = nextAt ?? null;
        interaction.timeZone = nextZone ?? null;
        if (summary !== undefined) interaction.summary = summary;
        if (people != null)
          interaction.people = people.map((p) => ({
            contactId: p.contactId,
            personId: p.personId,
          }));
        if (teamMembers != null) interaction.teamMembers = teamMembers;
        if (notesSource !== undefined)
          interaction.notesSource = notesSource
            ? { id: notesSource.id, title: notesSource.title }
            : null;
      },
    }),
    removeInteraction: scopes.global({
      description: "Remove an interaction",
      input: RemoveInteractionInput,
      errors: [InteractionNotFoundError],
      reduce(state, _input, { action }) {
        const { id } = action.input;
        if (!state.interactions.some((interaction) => interaction.id === id))
          throw new InteractionNotFoundError(`Interaction ${id} not found`);
        state.interactions = state.interactions.filter(
          (interaction) => interaction.id !== id,
        );
      },
    }),
    linkContact: scopes.global({
      description:
        "Link a contact, or one person at it, to the relationship with a role",
      input: LinkContactInput,
      errors: [DuplicateContactLinkIdError],
      reduce(state, _input, { action }) {
        const { id, contactId, personId, role } = action.input;
        if (state.contactLinks.some((link) => link.id === id))
          throw new DuplicateContactLinkIdError(
            `ContactLink ${id} already exists`,
          );
        state.contactLinks.push({
          id,
          contactId,
          personId: personId ?? null,
          role: role ?? null,
          dealRole: null,
        });
      },
    }),
    unlinkContact: scopes.global({
      description: "Remove a contact link",
      input: UnlinkContactInput,
      errors: [ContactLinkNotFoundError],
      reduce(state, _input, { action }) {
        const { id } = action.input;
        if (!state.contactLinks.some((link) => link.id === id))
          throw new ContactLinkNotFoundError(`ContactLink ${id} not found`);
        state.contactLinks = state.contactLinks.filter(
          (link) => link.id !== id,
        );
      },
    }),
    addReference: scopes.global({
      description:
        "Reference a vault note, source, comparable or another BD document",
      input: AddReferenceInput,
      errors: [DuplicateReferenceIdError, DuplicateReferenceError],
      reduce(state, _input, { action }) {
        const { id, kind, documentId, title } = action.input;
        if (state.references.some((reference) => reference.id === id))
          throw new DuplicateReferenceIdError(`Reference ${id} already exists`);
        {
          const existing = state.references.find(
            (reference) =>
              reference.documentId === documentId && reference.kind === kind,
          );
          if (existing)
            throw new DuplicateReferenceError(
              `"${existing.title}" is already linked.`,
            );
        }
        state.references.push({ id, kind, documentId, title });
      },
    }),
    removeReference: scopes.global({
      description: "Remove a reference",
      input: RemoveReferenceInput,
      errors: [ReferenceNotFoundError],
      reduce(state, _input, { action }) {
        const { id } = action.input;
        if (!state.references.some((reference) => reference.id === id))
          throw new ReferenceNotFoundError(`Reference ${id} not found`);
        state.references = state.references.filter(
          (reference) => reference.id !== id,
        );
      },
    }),
    addConfidentialItem: scopes.global({
      description: "Record a confidential note, optionally about one contact",
      input: AddConfidentialItemInput,
      errors: [DuplicateConfidentialItemIdError],
      reduce(state, _input, { action }) {
        const { id, subjectContactId, text, addedBy, addedAt } = action.input;
        if (state.confidentialItems.some((item) => item.id === id))
          throw new DuplicateConfidentialItemIdError(
            `ConfidentialItem ${id} already exists`,
          );
        state.confidentialItems.push({
          id,
          subjectContactId: subjectContactId ?? null,
          text,
          addedBy,
          addedAt,
        });
      },
    }),
    removeConfidentialItem: scopes.global({
      description: "Remove a confidential item",
      input: RemoveConfidentialItemInput,
      errors: [ConfidentialItemNotFoundError],
      reduce(state, _input, { action }) {
        const { id } = action.input;
        if (!state.confidentialItems.some((item) => item.id === id))
          throw new ConfidentialItemNotFoundError(
            `ConfidentialItem ${id} not found`,
          );
        state.confidentialItems = state.confidentialItems.filter(
          (item) => item.id !== id,
        );
      },
    }),
    setContactLinkDealRole: scopes.global({
      description:
        "Say what role a linked person plays in the deal; null clears it",
      input: SetContactLinkDealRoleInput,
      errors: [ContactLinkNotFoundError],
      reduce(state, _input, { action }) {
        const link = state.contactLinks.find((l) => l.id === action.input.id);
        if (!link)
          throw new ContactLinkNotFoundError(
            `ContactLink ${action.input.id} not found`,
          );
        link.dealRole = action.input.dealRole ?? null;
      },
    }),
    setInteractionOutcome: scopes.global({
      description: "Say how a held interaction went; null clears it",
      input: SetInteractionOutcomeInput,
      errors: [InteractionNotFoundError, InteractionNotHeldError],
      reduce(state, _input, { action }) {
        const interaction = state.interactions.find(
          (i) => i.id === action.input.id,
        );
        if (!interaction)
          throw new InteractionNotFoundError(
            `Interaction ${action.input.id} not found`,
          );
        if (action.input.outcome != null && interaction.status !== "HELD")
          throw new InteractionNotHeldError(
            "Only a held interaction has an outcome",
          );
        interaction.outcome = action.input.outcome ?? null;
      },
    }),
  }),
});
