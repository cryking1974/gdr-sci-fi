import { describe, expect, it } from "vitest";
import { createGameState, moveRun, turnRun, type GameState } from "../src/index.js";
const fixture: Omit<GameState, "schemaVersion"> = {
  profile: { id: "player", permanentStorage: [] },
  characters: [{ character: { schemaVersion: 1, id: "hero", name: "Esploratore", attributes: { forza: 12, destrezza: 12, costituzione: 12, intelligenza: 12, saggezza: 12, carisma: 12 }, skills: [] }, progression: { level: 1, experience: 0 } }],
  adventures: [{ id: "adventure", title: "Test movimento", settingId: "test", contentVersion: "1", recommendedLevelRange: { min: 1, max: 1 }, startPosition: { mapId: "deck", x: 1, y: 1, facing: "north" } }],
  runs: [{ id: "run", characterId: "hero", adventureId: "adventure", contentVersion: "1", status: "active", position: { mapId: "deck", x: 1, y: 1, facing: "north" }, worldState: {}, localInventory: [] }]
};
const map = { id: "deck", width: 4, height: 4, blockedCells: [{ x: 1, y: 0 }, { x: 2, y: 1 }] };
describe("movimento su griglia", () => {
  it("avanza nella direzione dello sguardo", () => {
    const openNorthCell = { ...map, blockedCells: [{ x: 2, y: 1 }] };
    const result = moveRun(createGameState(fixture), "run", openNorthCell);
    expect(result.moved).toBe(true);
    expect(result.state.runs[0]?.position).toEqual({ mapId: "deck", x: 1, y: 0, facing: "north" });
  });
  it("non attraversa muri o bordi", () => {
    const state = createGameState(fixture);
    const blocked = moveRun(state, "run", map);
    expect(blocked.moved).toBe(false);
    expect(blocked.reason).toBe("blocked");
    expect(blocked.state).toBe(state);
    const facingSouth = turnRun(state, "run", "left");
    const edge = moveRun(facingSouth, "run", map, "backward");
    expect(edge.moved).toBe(false);
    expect(edge.reason).toBe("blocked");
  });
  it("ruota di 90 gradi senza spostarsi", () => {
    const state = createGameState(fixture);
    const right = turnRun(state, "run", "right");
    expect(right.runs[0]?.position).toEqual({ mapId: "deck", x: 1, y: 1, facing: "east" });
    const left = turnRun(right, "run", "left");
    expect(left.runs[0]?.position).toEqual({ mapId: "deck", x: 1, y: 1, facing: "north" });
    expect(state.runs[0]?.position.facing).toBe("north");
  });
  it("arretra mantenendo l'orientamento", () => {
    const result = moveRun(createGameState(fixture), "run", map, "backward");
    expect(result.moved).toBe(true);
    expect(result.state.runs[0]?.position).toEqual({ mapId: "deck", x: 1, y: 2, facing: "north" });
  });
  it("rifiuta mappe non valide e Run concluse", () => {
    const state = createGameState(fixture);
    expect(() => moveRun(state, "run", { ...map, width: 0 })).toThrow();
    const closed = { ...state, runs: [{ ...state.runs[0]!, status: "completed" as const }] };
    expect(() => moveRun(closed, "run", map)).toThrow("soltanto una partita attiva");
  });
  it("non muove su una mappa diversa", () => {
    const state = createGameState(fixture);
    const result = moveRun(state, "run", { ...map, id: "station" });
    expect(result.moved).toBe(false);
    expect(result.reason).toBe("map-mismatch");
    expect(result.state).toBe(state);
  });
});
