import { describe, expect, it } from "vitest";
import { createCatalogRegistry } from "../src/catalog.js";
import {
  createEncounter,
  EncounterValidationError,
  finishEncounter,
  startEncounter,
  updateEncounterParticipant
} from "../src/encounters.js";

const catalog = createCatalogRegistry({
  schemaVersion: 1,
  contentVersion: "0.1.0",
  items: [],
  creatures: [{
    id: "CREATURE_MAINT_DRONE",
    kind: "creature",
    name: "Drone manutentore",
    description: "Unità automatica di manutenzione.",
    species: "robot",
    category: "synthetic",
    tags: ["mechanical"]
  }]
});

const prepared = () => createEncounter("encounter-1", [
  { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party" },
  { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent" }
], catalog);

describe("Stato runtime degli incontri", () => {
  it("crea un incontro preparato collegato al catalogo creature", () => {
    const encounter = prepared();
    expect(encounter.status).toBe("prepared");
    expect(encounter.participants[1].definitionId).toBe("CREATURE_MAINT_DRONE");
    expect(encounter.participants[1].status).toBe("present");
  });

  it("rifiuta riferimenti a creature inesistenti", () => {
    expect(() => createEncounter("bad", [
      { instanceId: "hero", kind: "character", definitionId: "character-1", side: "party" },
      { instanceId: "unknown", kind: "creature", definitionId: "MISSING", side: "opponent" }
    ], catalog)).toThrow(EncounterValidationError);
  });

  it("richiede entrambi gli schieramenti e ID istanza univoci", () => {
    expect(() => createEncounter("bad", [
      { instanceId: "hero", kind: "character", definitionId: "character-1", side: "party" },
      { instanceId: "hero", kind: "character", definitionId: "character-2", side: "party" }
    ], catalog)).toThrow(EncounterValidationError);
  });

  it("avvia e aggiorna lo stato di un partecipante senza mutare l'originale", () => {
    const encounter = prepared();
    const active = startEncounter(encounter);
    const updated = updateEncounterParticipant(active, "drone-1", "defeated");
    expect(encounter.status).toBe("prepared");
    expect(active.participants[1].status).toBe("present");
    expect(updated.participants[1].status).toBe("defeated");
  });

  it("conclude esplicitamente l'incontro con un esito", () => {
    const active = startEncounter(prepared());
    const finished = finishEncounter(active, "victory");
    expect(finished.status).toBe("finished");
    expect(finished.outcome).toBe("victory");
  });

  it("rifiuta modifiche dopo la conclusione", () => {
    const finished = finishEncounter(startEncounter(prepared()), "escaped");
    expect(() => updateEncounterParticipant(finished, "drone-1", "withdrawn")).toThrow(EncounterValidationError);
  });
});
