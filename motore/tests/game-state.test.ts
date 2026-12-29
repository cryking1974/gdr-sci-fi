import { describe, expect, it } from "vitest";
import {
  GameStateValidationError,
  createGameState,
  awardExperienceToCharacter,
  acquireCharacterCompetency,
  increaseCharacterCompetencyRank,
  closeRun,
  findRun,
  startRun,
  updateRunSnapshot,
  updateRunPosition,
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
    recommendedLevelRange: { min: 1, max: 5 },
    startPosition: { mapId: "deck-01", x: 2, y: 3, facing: "north" }
  }],
  runs: [{
    id: "run-1",
    characterId: "character-1",
    adventureId: "adventure-1",
    contentVersion: "1.0.0",
    status: "active",
    position: { mapId: "deck-01", x: 2, y: 3, facing: "north" },
    worldState: { location: "entry", visited: ["entry"], alarmRaised: false },
    localInventory: [
      { id: "local-1", templateId: "access-card", name: "Scheda di accesso", quantity: 1, transferPolicy: "author-approved" }
    ]
  }]
};

describe("Game State CORE 0.1", () => {
  it("crea uno stato con personaggio persistente e inventari separati", () => {
    const state = createGameState(fixture);
    expect(state.characters[0]?.progression).toEqual({ level: 1, experience: 0, growthPoints: { attributePoints: 0, competencyPoints: 0 } });
    expect(state.profile.permanentStorage).toHaveLength(1);
    expect(state.runs[0]?.localInventory).toHaveLength(1);
  });


  it("assegna XP al personaggio persistente senza modificare le Run", () => {
    const state = createGameState(fixture);
    const next = awardExperienceToCharacter(state, "character-1", 250);

    expect(next.characters[0]?.progression).toEqual({ level: 3, experience: 250, growthPoints: { attributePoints: 1, competencyPoints: 2 } });
    expect(state.characters[0]?.progression).toEqual({ level: 1, experience: 0, growthPoints: { attributePoints: 0, competencyPoints: 0 } });
    expect(next.runs).toEqual(state.runs);
    expect(() => awardExperienceToCharacter(state, "missing", 100))
      .toThrow("Personaggio non trovato");
  });

  it("conserva i punti crescita e permette di spenderli sulla scheda persistente", () => {
    const state = createGameState(fixture);
    const leveled = awardExperienceToCharacter(state, "character-1", 360);
    expect(leveled.characters[0]?.progression).toEqual({
      level: 4, experience: 360,
      growthPoints: { attributePoints: 1, competencyPoints: 3 }
    });

    const acquired = acquireCharacterCompetency(leveled, "character-1", {
      id: "skill-perception", name: "Percezione", kind: "competency",
      catalogId: "insight.perception"
    });
    expect(acquired.characters[0]?.character.skills[0]?.catalogId).toBe("insight.perception");
    expect(acquired.characters[0]?.progression.growthPoints).toEqual({
      attributePoints: 1, competencyPoints: 0
    });
    expect(() => increaseCharacterCompetencyRank(acquired, "character-1", "insight.perception"))
      .toThrow("Punti competenza insufficienti");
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


  it("avvia una Run senza modificare il personaggio o il deposito", () => {
    const state = createGameState(fixture);
    const next = startRun(state, {
      id: "run-2",
      characterId: "character-1",
      adventureId: "adventure-1",
      worldState: { location: "landing-zone" }
    });

    expect(next.runs).toHaveLength(2);
    expect(next.runs[1]?.status).toBe("active");
    expect(next.runs[1]?.position).toEqual({ mapId: "deck-01", x: 2, y: 3, facing: "north" });
    expect(next.runs[1]?.contentVersion).toBe("1.0.0");
    expect(next.runs[1]?.position).toEqual({ mapId: "deck-01", x: 2, y: 3, facing: "north" });
    expect(next.characters).toEqual(state.characters);
    expect(next.profile.permanentStorage).toEqual(state.profile.permanentStorage);
    expect(state.runs).toHaveLength(1);
  });

  it("rifiuta l'avvio con riferimenti inesistenti o ID duplicato", () => {
    const state = createGameState(fixture);
    expect(() => startRun(state, {
      id: "run-2", characterId: "missing", adventureId: "adventure-1"
    })).toThrow("non esiste");
    expect(() => startRun(state, {
      id: "run-1", characterId: "character-1", adventureId: "adventure-1"
    })).toThrow("Partita duplicata");
  });

  it("accetta una dotazione iniziale esplicitamente fornita alla Run", () => {
    const state = createGameState(fixture);
    const next = startRun(state, {
      id: "run-2", characterId: "character-1", adventureId: "adventure-1",
      initialInventory: [{ id: "starter-1", templateId: "scanner", name: "Scanner", quantity: 1, transferPolicy: "portable" }]
    });
    expect(next.runs[1]?.localInventory[0]?.templateId).toBe("scanner");
    expect(next.profile.permanentStorage).toHaveLength(1);
  });

  it("recupera una Run senza esporre riferimenti mutabili allo stato originale", () => {
    const state = createGameState(fixture);
    const run = findRun(state, "run-1");
    expect(run?.worldState.location).toBe("entry");
    if (run) run.worldState.location = "changed";
    expect(state.runs[0]?.worldState.location).toBe("entry");
    expect(findRun(state, "missing")).toBeUndefined();
  });

  it("conclude o abbandona una Run senza trasferire l'inventario", () => {
    const state = createGameState(fixture);
    const completed = closeRun(state, "run-1", "completed");
    expect(completed.runs[0]?.status).toBe("completed");
    expect(completed.runs[0]?.localInventory).toEqual(state.runs[0]?.localInventory);
    expect(completed.profile.permanentStorage).toEqual(state.profile.permanentStorage);
    expect(state.runs[0]?.status).toBe("active");
  });

  it("impedisce di concludere due volte una Run o una Run inesistente", () => {
    const state = createGameState(fixture);
    const completed = closeRun(state, "run-1", "completed");
    expect(() => closeRun(completed, "run-1", "abandoned")).toThrow("soltanto una partita attiva");
    expect(() => closeRun(state, "missing", "completed")).toThrow("Partita non trovata");
  });


  it("aggiorna la posizione della Run senza mutare lo stato precedente", () => {
    const state = createGameState(fixture);
    const next = updateRunPosition(state, "run-1", {
      mapId: "deck-01", x: 3, y: 3, facing: "east"
    });

    expect(next.runs[0]?.position).toEqual({ mapId: "deck-01", x: 3, y: 3, facing: "east" });
    expect(state.runs[0]?.position).toEqual({ mapId: "deck-01", x: 2, y: 3, facing: "north" });
  });

  it("rifiuta coordinate, mappa e orientamento non validi", () => {
    const state = createGameState(fixture);
    expect(() => updateRunPosition(state, "run-1", {
      mapId: "", x: 0, y: 0, facing: "north"
    })).toThrow(GameStateValidationError);
    expect(() => updateRunPosition(state, "run-1", {
      mapId: "deck-01", x: -1, y: 0, facing: "north"
    })).toThrow(GameStateValidationError);
    expect(() => updateRunPosition(state, "run-1", {
      mapId: "deck-01", x: 0, y: 0, facing: "up" as "north"
    })).toThrow(GameStateValidationError);
    expect(() => updateRunPosition(state, "missing", {
      mapId: "deck-01", x: 0, y: 0, facing: "north"
    })).toThrow("Partita non trovata");
  });

  it("aggiorna lo snapshot di una Run senza mutare lo stato precedente", () => {
    const state = createGameState(fixture);
    const next = updateRunSnapshot(state, "run-1", {
      worldState: { location: "corridor-2", alarmRaised: true },
      localInventory: [
        { id: "local-2", templateId: "keycard", name: "Tessera", quantity: 1, transferPolicy: "local-only" }
      ]
    });

    expect(next.runs[0]?.worldState).toEqual({ location: "corridor-2", alarmRaised: true });
    expect(next.runs[0]?.localInventory[0]?.templateId).toBe("keycard");
    expect(state.runs[0]?.worldState.location).toBe("entry");
    expect(state.runs[0]?.localInventory[0]?.templateId).toBe("access-card");
  });

  it("valida lo snapshot e rifiuta una Run inesistente", () => {
    const state = createGameState(fixture);
    expect(() => updateRunSnapshot(state, "run-1", {
      worldState: { location: "corridor" },
      localInventory: [{ id: "bad", templateId: "x", name: "Oggetto", quantity: 0, transferPolicy: "portable" }]
    })).toThrow("maggiore di zero");

    expect(() => updateRunSnapshot(state, "missing", {
      worldState: {},
      localInventory: []
    })).toThrow("Partita non trovata");
  });

  it("rifiuta salvataggi con struttura principale malformata", () => {
    expect(() => deserializeGameState(JSON.stringify({
      schemaVersion: 1,
      profile: null,
      characters: [],
      adventures: [],
      runs: []
    }))).toThrow(GameStateValidationError);

    expect(() => deserializeGameState(JSON.stringify({
      schemaVersion: 1,
      profile: fixture.profile,
      characters: {},
      adventures: [],
      runs: []
    }))).toThrow(GameStateValidationError);
  });

  it("valida anche la struttura interna del personaggio persistente", () => {
    const invalidSave = {
      schemaVersion: 1,
      ...fixture,
      characters: [{
        character: {
          ...fixture.characters[0]!.character,
          attributes: null
        },
        progression: fixture.characters[0]!.progression
      }]
    };

    expect(() => deserializeGameState(JSON.stringify(invalidSave))).toThrow();
  });

  it("rifiuta versioni dello schema non supportate", () => {
    expect(() => deserializeGameState('{"schemaVersion":99}'))
      .toThrow("Versione dello stato di gioco non supportata.");
  });

  it("mantiene indipendenti stato del mondo e inventario di Run sulla stessa avventura", () => {
    const initial = createGameState(fixture);
    const withSecondRun = startRun(initial, {
      id: "run-2",
      characterId: "character-1",
      adventureId: "adventure-1",
      worldState: { location: "entry", alarmRaised: false },
      initialInventory: [
        { id: "run-2-item", templateId: "scanner", name: "Scanner", quantity: 1, transferPolicy: "portable" }
      ]
    });

    const firstRunChanged = updateRunSnapshot(withSecondRun, "run-1", {
      worldState: { location: "control-room", alarmRaised: true },
      localInventory: [
        { id: "run-1-item", templateId: "access-card", name: "Scheda di accesso", quantity: 1, transferPolicy: "author-approved" }
      ]
    });

    expect(firstRunChanged.runs.find((run) => run.id === "run-1")?.worldState)
      .toEqual({ location: "control-room", alarmRaised: true });
    expect(firstRunChanged.runs.find((run) => run.id === "run-2")?.worldState)
      .toEqual({ location: "entry", alarmRaised: false });
    expect(firstRunChanged.runs.find((run) => run.id === "run-1")?.localInventory[0]?.templateId)
      .toBe("access-card");
    expect(firstRunChanged.runs.find((run) => run.id === "run-2")?.localInventory[0]?.templateId)
      .toBe("scanner");
    expect(firstRunChanged.adventures).toEqual(withSecondRun.adventures);
    expect(withSecondRun.runs.find((run) => run.id === "run-1")?.worldState.location)
      .toBe("entry");
  });

  it("fissa la versione dell'avventura all'avvio e non la cambia con gli aggiornamenti", () => {
    const initial = createGameState({
      ...fixture,
      runs: []
    });
    const started = startRun(initial, {
      id: "run-versioned",
      characterId: "character-1",
      adventureId: "adventure-1"
    });
    const updatedAdventureState = createGameState({
      ...started,
      adventures: [{
        ...started.adventures[0]!,
        contentVersion: "1.1.0"
      }]
    });

    expect(started.runs[0]?.contentVersion).toBe("1.0.0");
    expect(updatedAdventureState.adventures[0]?.contentVersion).toBe("1.1.0");
    expect(updatedAdventureState.runs[0]?.contentVersion).toBe("1.0.0");
  });

  it("rifiuta una Run senza versione del contenuto", () => {
    const invalid = {
      ...fixture,
      runs: [{
        ...fixture.runs[0]!,
        contentVersion: ""
      }]
    };
    expect(() => createGameState(invalid)).toThrow("Versione contenuto della partita");
  });
});
