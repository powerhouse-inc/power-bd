/**
 * The BD Settings team operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  AddTeamMemberInput,
  bdSettingsModel,
  DeactivateTeamMemberInput,
  ReactivateTeamMemberInput,
  UpdateTeamMemberInput,
} from "../definition.js";
import {
  DuplicateTeamMemberIdError,
  DuplicateTeamMemberAddressError,
  TeamMemberNameRequiredError,
  TeamMemberNotFoundError,
} from "../errors.js";

export const bdSettingsTeam = bdSettingsModel.module("team", {
  description: "The team list that every owner is picked from",
  operations: (scopes) => ({
    addTeamMember: scopes.global({
      description: "Add a person to the team list",
      input: AddTeamMemberInput,
      errors: [
        DuplicateTeamMemberIdError,
        DuplicateTeamMemberAddressError,
        TeamMemberNameRequiredError,
      ],
      reduce(
        state,
        _input,
        {
          action,
          errors: {
            DuplicateTeamMemberAddressError,
            DuplicateTeamMemberIdError,
            TeamMemberNameRequiredError,
          },
        },
      ) {
        const { id, name, address } = action.input;
        if (state.teamMembers.some((member) => member.id === id))
          throw new DuplicateTeamMemberIdError(
            `Team member ${id} already exists`,
          );
        if (
          state.teamMembers.some(
            (member) => member.address.toLowerCase() === address.toLowerCase(),
          )
        )
          throw new DuplicateTeamMemberAddressError(
            `Another team member already has the address ${address}`,
          );
        if (name.trim() === "")
          throw new TeamMemberNameRequiredError("A team member needs a name");
        state.teamMembers.push({
          id: action.input.id,
          name: action.input.name,
          address: action.input.address,
          active: true,
        });
      },
    }),
    updateTeamMember: scopes.global({
      description: "Change a team member's name or address",
      input: UpdateTeamMemberInput,
      errors: [
        TeamMemberNotFoundError,
        DuplicateTeamMemberAddressError,
        TeamMemberNameRequiredError,
      ],
      reduce(
        state,
        _input,
        {
          action,
          errors: {
            DuplicateTeamMemberAddressError,
            TeamMemberNameRequiredError,
            TeamMemberNotFoundError,
          },
        },
      ) {
        const { id, name, address } = action.input;
        const member = state.teamMembers.find(
          (candidate) => candidate.id === id,
        );
        if (!member)
          throw new TeamMemberNotFoundError(`Team member ${id} not found`);
        if (
          address != null &&
          state.teamMembers.some(
            (other) =>
              other.id !== id &&
              other.address.toLowerCase() === address.toLowerCase(),
          )
        )
          throw new DuplicateTeamMemberAddressError(
            `Another team member already has the address ${address}`,
          );
        if (name != null && name.trim() === "")
          throw new TeamMemberNameRequiredError("A team member needs a name");
        if (name != null) member.name = name;
        if (address != null) member.address = address;
      },
    }),
    deactivateTeamMember: scopes.global({
      description:
        "Take a member out of the pickers; old records still resolve to the name",
      input: DeactivateTeamMemberInput,
      errors: [TeamMemberNotFoundError],
      reduce(state, _input, { action, errors: { TeamMemberNotFoundError } }) {
        const member = state.teamMembers.find(
          (candidate) => candidate.id === action.input.id,
        );
        if (!member)
          throw new TeamMemberNotFoundError(
            `Team member ${action.input.id} not found`,
          );
        member.active = false;
      },
    }),
    reactivateTeamMember: scopes.global({
      description: "Bring a deactivated member back",
      input: ReactivateTeamMemberInput,
      errors: [TeamMemberNotFoundError],
      reduce(state, _input, { action, errors: { TeamMemberNotFoundError } }) {
        const member = state.teamMembers.find(
          (candidate) => candidate.id === action.input.id,
        );
        if (!member)
          throw new TeamMemberNotFoundError(
            `Team member ${action.input.id} not found`,
          );
        member.active = true;
      },
    }),
  }),
});
