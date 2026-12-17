/**
 * The Lead angles operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddAngleInput,
  leadModel,
  RemoveAngleInput,
  UpdateAngleInput,
} from "../definition.js";
import { AngleNotFoundError, DuplicateAngleIdError } from "../errors.js";

export const leadAngles = leadModel.module("angles", {
  description: "The angles we could take with the lead, each with our fit",
  operations: (scopes) => ({
    addAngle: scopes.global({
      description:
        "Add an angle with our fit and, when it uses one, the playbook positioning",
      input: AddAngleInput,
      errors: [DuplicateAngleIdError],
      reduce(state, _input, { action }) {
        const { id, summary, fit, positioningId } = action.input;
        if (state.angles.some((angle) => angle.id === id))
          throw new DuplicateAngleIdError(`Angle ${id} already exists`);
        state.angles.push({
          id,
          summary,
          fit,
          positioningId: positioningId ?? null,
        });
      },
    }),
    updateAngle: scopes.global({
      description: "Change an angle's summary, fit or positioning",
      input: UpdateAngleInput,
      errors: [AngleNotFoundError.describe("No angle has this id")],
      reduce(state, _input, { action }) {
        const { id, summary, fit, positioningId } = action.input;
        const angle = state.angles.find((a) => a.id === id);
        if (!angle) throw new AngleNotFoundError(`Angle ${id} not found`);
        if (summary != null) angle.summary = summary;
        if (fit != null) angle.fit = fit;
        if (positioningId !== undefined) angle.positioningId = positioningId;
      },
    }),
    removeAngle: scopes.global({
      description: "Remove an angle, and take it off the messages that use it",
      input: RemoveAngleInput,
      errors: [AngleNotFoundError.describe("No angle has this id")],
      reduce(state, _input, { action }) {
        const { id } = action.input;
        if (!state.angles.some((angle) => angle.id === id))
          throw new AngleNotFoundError(`Angle ${id} not found`);
        state.angles = state.angles.filter((angle) => angle.id !== id);
        for (const message of state.messages)
          if (message.angleId === id) message.angleId = null;
      },
    }),
  }),
});
