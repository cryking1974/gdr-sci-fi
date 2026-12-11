import { describe, expect, it } from "vitest";
import {
  GameStateValidationError,
  createGameState,
  deserializeGameState,
  serializeGameState,
  type GameState
} from "../src/index.js";

const fixture: Omit<GameState, "schemaVersion"> = {
  profile: {
    id: "player-1",
    permanentStorage: [
      { id: "stored-1", templateId: "medkit", name: "Kit medico", quantity: 1, transferPolicy: "portable" }
    ]
  },
  characters: [{
    character: {
      schemaVersion: 1,
      id: "character-1",
      name: "Esploratore",
      attributes: {
        forza: 12, destrezza: 12, costituzione: 12,
        intelligenza: 12, saggezza: 12, carisma: 12
      },
      skills: []
    },
    progression: { level: 1, experience: 0 }
  }],
  adventures: [{
    id: "adventure-1",
    title: "La prima spedizione",
    settingId: "sci-fi",
    contentVersion: "1.0.0",
    recommendedLevelRange: { min: 1, max: 5 }
  }],
  runs: [{
    id: "run-1",
    characterId: "character-1",
    adventureId: "adventure-1",
    status: "active",
    worldState: { location: "entry", visited: ["entry"], alarmRaised: false },
    localInventory: [
      { id: "local-1", templateId: "access-card", name: "Scheda di accesso", quantity: 1, transferPolicy: "author-approved" }
    ]
  }]
};

describe("Game State CORE 0.1", () => {
  it("crea uno stato con personaggio persistente e inventari separati", () => {
    const state = createGameState(fixture);
    expect(state.characters[0]?.progression).toEqual({ level: 1, experience: 0 });
    expect(state.profile.permanentStorage).toHaveLength(1);
    expect(state.runs[0]?.localInventory).toHaveLength(1);
  });

  it("rifiuta una partita che riferisce un personaggio inesistente", () => {
    const invalid = {
      ...fixture,
      runs: [{ ...fixture.runs[0]!, characterId: "missing-character" }]
    };
    expect(() => createGameState(invalid)).toThrow(GameStateValidationError);
  });

  it("rifiuta una partita che riferisce un'avventura inesistente", () => {
    const invalid = {
      ...fixture,
      runs: [{ ...fixture.runs[0]!, adventureId: "missing-adventure" }]
    };
    expect(() => createGameState(invalid)).toThrow(GameStateValidationError);
  });

  it("rifiuta fasce di livello consigliate invertite", () => {
    const invalid = {
      ...fixture,
      adventures: [{
        ...fixture.adventures[0]!,
        recommendedLevelRange: { min: 8, max: 2 }
      }]
    };
    expect(() => createGameState(invalid)).toThrow("La fascia di livello consigliata");
  });

  it("rifiuta quantità di oggetti non valide", () => {
    const invalid = {
      ...fixture,
      profile: {
        ...fixture.profile,
        permanentStorage: [{ ...fixture.profile.permanentStorage[0]!, quantity: 0 }]
      }
    };
    expect(() => createGameState(invalid)).toThrow("maggiore di zero");
  });

  it("serializza e ripristina lo stato di gioco", () => {
    const state = createGameState(fixture);
    expect(deserializeGameState(serializeGameState(state))).toEqual(state);
  });

  it("rifiuta versioni dello schema non supportate", () => {
    expect(() => deserializeGameState('{"schemaVersion":99}'))
      .toThrow("Versione dello stato di gioco non supportata.");
  });
});
