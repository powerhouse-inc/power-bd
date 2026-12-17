/**
 * The Market segments operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddSegmentInput,
  LinkSegmentOrganisationInput,
  marketModel,
  RemoveSegmentInput,
  SetSegmentSourceInput,
  UnlinkSegmentOrganisationInput,
  UpdateSegmentInput,
} from "../definition.js";
import {
  DuplicateSegmentIdError,
  FiguresApprovedError,
  NegativeNumberError,
  OrganisationAlreadyLinkedError,
  OrganisationNotLinkedError,
  SegmentNameRequiredError,
  SegmentNotFoundError,
  SourceLinkRequiredError,
  SourceTitleRequiredError,
  TargetAboveAccountsError,
} from "../errors.js";

export const marketSegments = marketModel.module("segments", {
  operations: (scopes) => ({
    addSegment: scopes.global({
      description:
        "Add a segment of the market, not yet counted and not yet serviceable",
      input: AddSegmentInput,
      errors: [
        FiguresApprovedError,
        SegmentNameRequiredError,
        DuplicateSegmentIdError,
      ],
      reduce(state, _input, { action }) {
        if (state.sizeStatus === "APPROVED")
          throw new FiguresApprovedError("Reopen the figures to change them");
        const { id, description } = action.input;
        const name = action.input.name.trim();
        if (name === "")
          throw new SegmentNameRequiredError("A segment needs a name");
        if (state.segments.some((s) => s.id === id))
          throw new DuplicateSegmentIdError(`Segment ${id} already exists`);
        state.segments.push({
          id,
          name,
          description: description ?? null,
          accounts: null,
          accountsSource: null,
          annualValue: null,
          annualValueSource: null,
          serviceable: false,
          targetAccounts: null,
          organisationIds: [],
        });
      },
    }),
    updateSegment: scopes.global({
      description:
        "Change a segment's name, description or numbers; a number set to null is no longer counted",
      input: UpdateSegmentInput,
      errors: [
        FiguresApprovedError,
        SegmentNotFoundError,
        SegmentNameRequiredError,
        NegativeNumberError,
        TargetAboveAccountsError,
      ],
      reduce(state, _input, { action }) {
        if (state.sizeStatus === "APPROVED")
          throw new FiguresApprovedError("Reopen the figures to change them");
        const {
          id,
          name,
          description,
          accounts,
          annualValue,
          serviceable,
          targetAccounts,
        } = action.input;
        const segment = state.segments.find((s) => s.id === id);
        if (!segment) throw new SegmentNotFoundError(`Segment ${id} not found`);
        if (name !== undefined && (name === null || name.trim() === ""))
          throw new SegmentNameRequiredError("A segment needs a name");
        if (
          [accounts, annualValue, targetAccounts].some(
            (n) => n != null && n < 0,
          )
        )
          throw new NegativeNumberError(
            "A segment's numbers can't be negative",
          );
        const nextAccounts =
          accounts === undefined ? segment.accounts : accounts;
        const nextTarget =
          targetAccounts === undefined
            ? segment.targetAccounts
            : targetAccounts;
        if (
          nextAccounts != null &&
          nextTarget != null &&
          nextTarget > nextAccounts
        )
          throw new TargetAboveAccountsError(
            "The target can't be more than the organisations in the segment",
          );
        if (name != null) segment.name = name.trim();
        if (description !== undefined)
          segment.description = description ?? null;
        if (accounts !== undefined) segment.accounts = accounts ?? null;
        if (annualValue !== undefined)
          segment.annualValue = annualValue ?? null;
        if (serviceable != null) segment.serviceable = serviceable;
        if (targetAccounts !== undefined)
          segment.targetAccounts = targetAccounts ?? null;
      },
    }),
    setSegmentSource: scopes.global({
      description:
        "Set where a segment's number of organisations or value comes from; no title, link or note clears it",
      input: SetSegmentSourceInput,
      errors: [
        FiguresApprovedError,
        SegmentNotFoundError,
        SourceTitleRequiredError,
        SourceLinkRequiredError,
      ],
      reduce(state, _input, { action }) {
        if (state.sizeStatus === "APPROVED")
          throw new FiguresApprovedError("Reopen the figures to change them");
        const { id, figure, title, url, documentId } = action.input;
        const segment = state.segments.find((s) => s.id === id);
        if (!segment) throw new SegmentNotFoundError(`Segment ${id} not found`);
        let source: typeof segment.accountsSource = null;
        if (title != null || url != null || documentId != null) {
          if (title == null || title.trim() === "")
            throw new SourceTitleRequiredError("A source needs a title");
          if (url == null && documentId == null)
            throw new SourceLinkRequiredError(
              "A source needs a link or a vault note",
            );
          source = {
            title: title.trim(),
            url: url ?? null,
            documentId: documentId ?? null,
          };
        }
        if (figure === "ACCOUNTS") segment.accountsSource = source;
        else segment.annualValueSource = source;
      },
    }),
    linkSegmentOrganisation: scopes.global({
      description: "Name an organisation as one in the segment",
      input: LinkSegmentOrganisationInput,
      errors: [SegmentNotFoundError, OrganisationAlreadyLinkedError],
      reduce(state, _input, { action }) {
        const { id, organisationId } = action.input;
        const segment = state.segments.find((s) => s.id === id);
        if (!segment) throw new SegmentNotFoundError(`Segment ${id} not found`);
        if (segment.organisationIds.includes(organisationId))
          throw new OrganisationAlreadyLinkedError(
            "The organisation is already in the segment",
          );
        segment.organisationIds.push(organisationId);
      },
    }),
    unlinkSegmentOrganisation: scopes.global({
      description: "Take an organisation out of the segment",
      input: UnlinkSegmentOrganisationInput,
      errors: [SegmentNotFoundError, OrganisationNotLinkedError],
      reduce(state, _input, { action }) {
        const { id, organisationId } = action.input;
        const segment = state.segments.find((s) => s.id === id);
        if (!segment) throw new SegmentNotFoundError(`Segment ${id} not found`);
        const index = segment.organisationIds.indexOf(organisationId);
        if (index === -1)
          throw new OrganisationNotLinkedError(
            "The organisation is not in the segment",
          );
        segment.organisationIds.splice(index, 1);
      },
    }),
    removeSegment: scopes.global({
      description: "Remove a segment and its numbers",
      input: RemoveSegmentInput,
      errors: [FiguresApprovedError, SegmentNotFoundError],
      reduce(state, _input, { action }) {
        if (state.sizeStatus === "APPROVED")
          throw new FiguresApprovedError("Reopen the figures to change them");
        const index = state.segments.findIndex((s) => s.id === action.input.id);
        if (index === -1)
          throw new SegmentNotFoundError(
            `Segment ${action.input.id} not found`,
          );
        state.segments.splice(index, 1);
      },
    }),
  }),
});
