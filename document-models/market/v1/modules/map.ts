/**
 * The Market map operations of version 1: their errors and reducers.
 * Migrated from the reducers of the legacy document model by ph migrate.
 */
import {
  LinkPlayerEvidenceInput,
  marketModel,
  MovePlayerInput,
  PlacePlayerInput,
  RemovePlayerInput,
  SetAxesInput,
  SetOurPositionInput,
  SetPlayerNoteInput,
  UnlinkPlayerEvidenceInput,
} from "../definition.js";
import {
  AxesRequiredError,
  AxisTextRequiredError,
  DuplicatePlayerIdError,
  EvidenceAlreadyLinkedError,
  EvidenceNotLinkedError,
  OrganisationAlreadyPlacedError,
  PlayerNotFoundError,
  PositionOutOfRangeError,
} from "../errors.js";

export const marketMap = marketModel.module("map", {
  operations: (scopes) => ({
    setAxes: scopes.global({
      description:
        "Set what the map's two axes measure and what their ends mean; the dots stay where they are",
      input: SetAxesInput,
      errors: [AxisTextRequiredError],
      reduce(state, _input, { action }) {
        const i = action.input;
        const [xLabel, xLow, xHigh, yLabel, yLow, yHigh] = [
          i.xLabel,
          i.xLow,
          i.xHigh,
          i.yLabel,
          i.yLow,
          i.yHigh,
        ].map((t) => t.trim());
        if ([xLabel, xLow, xHigh, yLabel, yLow, yHigh].some((t) => t === ""))
          throw new AxisTextRequiredError(
            "Each axis needs a label and two ends",
          );
        state.axes = {
          x: { label: xLabel, low: xLow, high: xHigh },
          y: { label: yLabel, low: yLow, high: yHigh },
        };
      },
    }),
    placePlayer: scopes.global({
      description: "Put an organisation on the map",
      input: PlacePlayerInput,
      errors: [
        AxesRequiredError,
        PositionOutOfRangeError,
        OrganisationAlreadyPlacedError,
        DuplicatePlayerIdError,
      ],
      reduce(state, _input, { action }) {
        const { id, organisationId, x, y, note } = action.input;
        if (!state.axes)
          throw new AxesRequiredError("Set the map's axes first");
        if (x < 0 || x > 100 || y < 0 || y > 100)
          throw new PositionOutOfRangeError(
            "A position runs from 0 to 100 on each axis",
          );
        if (state.players.some((p) => p.organisationId === organisationId))
          throw new OrganisationAlreadyPlacedError(
            "The organisation is already on the map",
          );
        if (state.players.some((p) => p.id === id))
          throw new DuplicatePlayerIdError(`Player ${id} already exists`);
        state.players.push({
          id,
          organisationId,
          x,
          y,
          note: note ?? null,
          evidence: [],
        });
      },
    }),
    movePlayer: scopes.global({
      description: "Move an organisation on the map",
      input: MovePlayerInput,
      errors: [PlayerNotFoundError, PositionOutOfRangeError],
      reduce(state, _input, { action }) {
        const { id, x, y } = action.input;
        const player = state.players.find((p) => p.id === id);
        if (!player) throw new PlayerNotFoundError(`Player ${id} not found`);
        if (x < 0 || x > 100 || y < 0 || y > 100)
          throw new PositionOutOfRangeError(
            "A position runs from 0 to 100 on each axis",
          );
        player.x = x;
        player.y = y;
      },
    }),
    setPlayerNote: scopes.global({
      description: "Say why an organisation sits where it does",
      input: SetPlayerNoteInput,
      errors: [PlayerNotFoundError],
      reduce(state, _input, { action }) {
        const player = state.players.find((p) => p.id === action.input.id);
        if (!player)
          throw new PlayerNotFoundError(`Player ${action.input.id} not found`);
        player.note = action.input.note ?? null;
      },
    }),
    linkPlayerEvidence: scopes.global({
      description: "Link a vault note as evidence for an organisation's place",
      input: LinkPlayerEvidenceInput,
      errors: [PlayerNotFoundError, EvidenceAlreadyLinkedError],
      reduce(state, _input, { action }) {
        const { id, refId, refTitle } = action.input;
        const player = state.players.find((p) => p.id === id);
        if (!player) throw new PlayerNotFoundError(`Player ${id} not found`);
        if (player.evidence.some((e) => e.id === refId))
          throw new EvidenceAlreadyLinkedError("The note is already linked");
        player.evidence.push({ id: refId, title: refTitle });
      },
    }),
    unlinkPlayerEvidence: scopes.global({
      description: "Unlink a vault note from an organisation's place",
      input: UnlinkPlayerEvidenceInput,
      errors: [PlayerNotFoundError, EvidenceNotLinkedError],
      reduce(state, _input, { action }) {
        const { id, refId } = action.input;
        const player = state.players.find((p) => p.id === id);
        if (!player) throw new PlayerNotFoundError(`Player ${id} not found`);
        const index = player.evidence.findIndex((e) => e.id === refId);
        if (index === -1)
          throw new EvidenceNotLinkedError("The note is not linked");
        player.evidence.splice(index, 1);
      },
    }),
    removePlayer: scopes.global({
      description: "Take an organisation off the map",
      input: RemovePlayerInput,
      errors: [PlayerNotFoundError],
      reduce(state, _input, { action }) {
        const index = state.players.findIndex((p) => p.id === action.input.id);
        if (index === -1)
          throw new PlayerNotFoundError(`Player ${action.input.id} not found`);
        state.players.splice(index, 1);
      },
    }),
    setOurPosition: scopes.global({
      description:
        "Place Powerhouse on the map, optionally standing for a Playbook positioning statement",
      input: SetOurPositionInput,
      errors: [AxesRequiredError, PositionOutOfRangeError],
      reduce(state, _input, { action }) {
        const { x, y, note, positioningId } = action.input;
        if (!state.axes)
          throw new AxesRequiredError("Set the map's axes first");
        if (x < 0 || x > 100 || y < 0 || y > 100)
          throw new PositionOutOfRangeError(
            "A position runs from 0 to 100 on each axis",
          );
        state.us = {
          x,
          y,
          note: note ?? null,
          positioningId: positioningId ?? null,
        };
      },
    }),
  }),
});
