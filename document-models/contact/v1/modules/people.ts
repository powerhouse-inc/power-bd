/**
 * The Contact people operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddPersonInput,
  contactModel,
  RemovePersonInput,
  UpdatePersonInput,
} from "../definition.js";

/** Rule: a missing or empty role, email or phone is stored as none (`null`), never as `""`. */
const orNone = (value: string | null | undefined): string | null =>
  (value ?? "") === "" ? null : (value as string);

export const contactPeople = contactModel.module("people", {
  description: "People at the contact",
  operations: (scopes) => ({
    addPerson: scopes.global({
      input: AddPersonInput,
      reduce(state, _input, { action }) {
        state.people.push({
          id: action.input.id,
          name: action.input.name,
          role: orNone(action.input.role),
          email: orNone(action.input.email),
          phone: orNone(action.input.phone),
        });
      },
    }),
    updatePerson: scopes.global({
      input: UpdatePersonInput,
      errors: {
        PersonNotFoundError: {
          code: "PERSON_NOT_FOUND",
          description: "No person with that id",
        },
      },
      reduce(state, _input, { action, errors: { PersonNotFoundError } }) {
        const person = state.people.find((p) => p.id === action.input.id);
        if (!person)
          throw new PersonNotFoundError(`Person ${action.input.id} not found`);
        if (action.input.name !== undefined && action.input.name !== null)
          person.name = action.input.name;
        if (action.input.role !== undefined)
          person.role = orNone(action.input.role);
        if (action.input.email !== undefined)
          person.email = orNone(action.input.email);
        if (action.input.phone !== undefined)
          person.phone = orNone(action.input.phone);
      },
    }),
    removePerson: scopes.global({
      input: RemovePersonInput,
      errors: {
        PersonNotFoundError: {
          code: "PERSON_NOT_FOUND",
          description: "No person with that id",
        },
      },
      reduce(state, _input, { action, errors: { PersonNotFoundError } }) {
        const index = state.people.findIndex((p) => p.id === action.input.id);
        if (index === -1)
          throw new PersonNotFoundError(`Person ${action.input.id} not found`);
        state.people.splice(index, 1);
      },
    }),
  }),
});
