/**
 * The Contact lifecycle operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import { ArchiveContactInput, contactModel } from "../definition.js";

export const contactLifecycle = contactModel.module("lifecycle", {
  description: "Archive and restore",
  operations: (scopes) => ({
    archiveContact: scopes.global({
      input: ArchiveContactInput,
      errors: {
        StatusUnchangedError: {
          code: "STATUS_UNCHANGED",
          description: "The contact already has that status",
        },
      },
      reduce(state, _input, { action, errors: { StatusUnchangedError } }) {
        const next = action.input.archived ? "ARCHIVED" : "ACTIVE";
        if (state.status === next)
          throw new StatusUnchangedError(
            `The contact is already ${next.toLowerCase()}`,
          );
        state.status = next;
      },
    }),
  }),
});
