/**
 * The Investor List rows operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddRowsInput,
  ExcludeRowInput,
  investorListModel,
  LinkRowComparableInput,
  MarkRowEngagedInput,
  RelistRowInput,
  RemoveRowInput,
  SetRowThesisInput,
  ShortlistRowInput,
  UnlinkRowComparableInput,
  UpdateRowInput,
} from "../definition.js";
import type { InvestorListState } from "../schema.js";
import { RowEngagedError, RowNotFoundError } from "../errors.js";

/** The row with this id, if it can still change. */
function openRow(state: InvestorListState, id: string) {
  const row = state.rows.find((candidate) => candidate.id === id);
  if (!row) throw new RowNotFoundError(`Row ${id} not found`);
  if (row.state === "ENGAGED")
    throw new RowEngagedError(`Row ${id} is engaged and cannot change`);
  return row;
}

export const investorListRows = investorListModel.module("rows", {
  description:
    "The investor rows: import, shortlist and exclusion, research notes, and engagement",
  operations: (scopes) => ({
    addRows: scopes.global({
      description:
        "Add many rows in one action, for an import; every row starts as listed",
      input: AddRowsInput,
      errors: {
        RepeatedRowIdError: {
          code: "REPEATED_ROW_ID",
          description: "The same row id appears more than once in the batch",
        },
        DuplicateRowIdError: {
          code: "DUPLICATE_ROW_ID",
          description: "A row with this id already exists",
        },
        RowNameRequiredError: {
          code: "ROW_NAME_REQUIRED",
          description: "A row needs its organisation's name",
        },
      },
      reduce(
        state,
        _input,
        {
          action,
          errors: {
            DuplicateRowIdError,
            RepeatedRowIdError,
            RowNameRequiredError,
          },
        },
      ) {
        const { rows } = action.input;
        const batchIds = new Set<string>();
        for (const row of rows) {
          if (batchIds.has(row.id))
            throw new RepeatedRowIdError(
              `Row ${row.id} appears more than once in the batch`,
            );
          batchIds.add(row.id);
          if (state.rows.some((existing) => existing.id === row.id))
            throw new DuplicateRowIdError(`Row ${row.id} already exists`);
          if (row.name.trim() === "")
            throw new RowNameRequiredError(
              "A row needs its organisation's name",
            );
        }
        for (const row of rows) {
          state.rows.push({
            id: row.id,
            name: row.name,
            website: row.website ?? null,
            sourceList: row.sourceList ?? null,
            state: "LISTED",
            exclusionReason: null,
            thesisNote: null,
            comparables: [],
            organisationId: null,
            leadId: null,
          });
        }
      },
    }),
    updateRow: scopes.global({
      description:
        "Change a row's organisation name, website or the list it came from",
      input: UpdateRowInput,
      errors: {
        RowNotFoundError: {
          code: "ROW_NOT_FOUND",
          description: "No row has this id",
        },
        RowEngagedError: {
          code: "ROW_ENGAGED",
          description: "An engaged row is final",
        },
        RowNameRequiredError: {
          code: "ROW_NAME_REQUIRED",
          description: "A row needs its organisation's name",
        },
      },
      reduce(state, _input, { action, errors: { RowNameRequiredError } }) {
        const { id, name, website, sourceList } = action.input;
        const row = openRow(state, id);
        if (name != null && name.trim() === "")
          throw new RowNameRequiredError("A row needs its organisation's name");
        if (name != null) row.name = name;
        if (website !== undefined) row.website = website;
        if (sourceList !== undefined) row.sourceList = sourceList;
      },
    }),
    shortlistRow: scopes.global({
      description: "Put a row on the shortlist",
      input: ShortlistRowInput,
      errors: {
        RowNotFoundError: {
          code: "ROW_NOT_FOUND",
          description: "No row has this id",
        },
        RowEngagedError: {
          code: "ROW_ENGAGED",
          description: "An engaged row is final",
        },
      },
      reduce(state, _input, { action }) {
        const row = openRow(state, action.input.id);
        row.state = "SHORTLISTED";
        row.exclusionReason = null;
      },
    }),
    excludeRow: scopes.global({
      description: "Exclude a row, with the reason",
      input: ExcludeRowInput,
      errors: {
        RowNotFoundError: {
          code: "ROW_NOT_FOUND",
          description: "No row has this id",
        },
        RowEngagedError: {
          code: "ROW_ENGAGED",
          description: "An engaged row is final",
        },
        ExclusionReasonRequiredError: {
          code: "EXCLUSION_REASON_REQUIRED",
          description: "Excluding a row needs a reason",
        },
      },
      reduce(
        state,
        _input,
        { action, errors: { ExclusionReasonRequiredError } },
      ) {
        const row = openRow(state, action.input.id);
        if (action.input.reason.trim() === "")
          throw new ExclusionReasonRequiredError(
            "Excluding a row needs a reason",
          );
        row.state = "EXCLUDED";
        row.exclusionReason = action.input.reason;
      },
    }),
    relistRow: scopes.global({
      description: "Return a shortlisted or excluded row to listed",
      input: RelistRowInput,
      errors: {
        RowNotFoundError: {
          code: "ROW_NOT_FOUND",
          description: "No row has this id",
        },
        RowEngagedError: {
          code: "ROW_ENGAGED",
          description: "An engaged row is final",
        },
      },
      reduce(state, _input, { action }) {
        const row = openRow(state, action.input.id);
        row.state = "LISTED";
        row.exclusionReason = null;
      },
    }),
    setRowThesis: scopes.global({
      description:
        "Point a row at the vault note that holds the investor's thesis, or clear it",
      input: SetRowThesisInput,
      errors: {
        RowNotFoundError: {
          code: "ROW_NOT_FOUND",
          description: "No row has this id",
        },
        RowEngagedError: {
          code: "ROW_ENGAGED",
          description: "An engaged row is final",
        },
      },
      reduce(state, _input, { action }) {
        const row = openRow(state, action.input.id);
        row.thesisNote = action.input.thesisNote ?? null;
      },
    }),
    linkRowComparable: scopes.global({
      description:
        "Point a row at a comparable, a vault note, that the investor funded",
      input: LinkRowComparableInput,
      errors: {
        RowNotFoundError: {
          code: "ROW_NOT_FOUND",
          description: "No row has this id",
        },
        RowEngagedError: {
          code: "ROW_ENGAGED",
          description: "An engaged row is final",
        },
        ComparableAlreadyLinkedError: {
          code: "COMPARABLE_ALREADY_LINKED",
          description: "The row already links to this comparable",
        },
      },
      reduce(
        state,
        _input,
        { action, errors: { ComparableAlreadyLinkedError } },
      ) {
        const { rowId, comparableId, title } = action.input;
        const row = openRow(state, rowId);
        if (
          row.comparables.some((comparable) => comparable.id === comparableId)
        )
          throw new ComparableAlreadyLinkedError(
            `This note is already linked to "${row.name}".`,
          );
        row.comparables.push({ id: comparableId, title });
      },
    }),
    unlinkRowComparable: scopes.global({
      description: "Take a comparable off a row",
      input: UnlinkRowComparableInput,
      errors: {
        RowNotFoundError: {
          code: "ROW_NOT_FOUND",
          description: "No row has this id",
        },
        RowEngagedError: {
          code: "ROW_ENGAGED",
          description: "An engaged row is final",
        },
        ComparableNotLinkedError: {
          code: "COMPARABLE_NOT_LINKED",
          description: "The row does not link to this comparable",
        },
      },
      reduce(state, _input, { action, errors: { ComparableNotLinkedError } }) {
        const { rowId, comparableId } = action.input;
        const row = openRow(state, rowId);
        const index = row.comparables.findIndex(
          (comparable) => comparable.id === comparableId,
        );
        if (index === -1)
          throw new ComparableNotLinkedError(
            `This note is not linked to "${row.name}".`,
          );
        row.comparables.splice(index, 1);
      },
    }),
    markRowEngaged: scopes.global({
      description:
        "Record that a relationship started: the row's organisation and its investor lead",
      input: MarkRowEngagedInput,
      errors: {
        RowNotFoundError: {
          code: "ROW_NOT_FOUND",
          description: "No row has this id",
        },
        RowEngagedError: {
          code: "ROW_ENGAGED",
          description: "An engaged row is final",
        },
        OrganisationRequiredError: {
          code: "ORGANISATION_REQUIRED",
          description: "Engaging a row needs its organisation",
        },
        LeadRequiredError: {
          code: "LEAD_REQUIRED",
          description: "Engaging a row needs its investor lead",
        },
      },
      reduce(
        state,
        _input,
        { action, errors: { LeadRequiredError, OrganisationRequiredError } },
      ) {
        const { id, organisationId, leadId } = action.input;
        const row = openRow(state, id);
        if (organisationId.trim() === "")
          throw new OrganisationRequiredError(
            "Engaging a row needs its organisation",
          );
        if (leadId.trim() === "")
          throw new LeadRequiredError("Engaging a row needs its investor lead");
        row.state = "ENGAGED";
        row.organisationId = organisationId;
        row.leadId = leadId;
      },
    }),
    removeRow: scopes.global({
      description: "Delete a row that is not engaged",
      input: RemoveRowInput,
      errors: {
        RowNotFoundError: {
          code: "ROW_NOT_FOUND",
          description: "No row has this id",
        },
        RowEngagedError: {
          code: "ROW_ENGAGED",
          description: "An engaged row is final",
        },
      },
      reduce(state, _input, { action }) {
        const row = openRow(state, action.input.id);
        state.rows.splice(state.rows.indexOf(row), 1);
      },
    }),
  }),
});
