import { describe, expect, it } from "vitest";
import { createCharacter } from "../src/character.js";
import { checkCompetencyRequirements } from "../src/competency-checks.js";

const character = createCharacter({
  id: "c-check",
  name: "Nova",
  attributes: { forza: 12, destrezza: 12, costituzione: 12, intelligenza: 12, saggezza: 12, carisma: 12 },
  skills: [{
    id: "skill-ranged",
    name: "Combattimento a distanza",
    kind: "competency",
    catalogId: "combat.ranged",
    level: 5,
    specializations: [{ id: "spec-energy", name: "Armi energetiche", catalogId: "combat.ranged.energy" }]
  }]
});

describe("requisiti competenza delle azioni", () => {
  it("consente un'azione quando livello e specializzazione sono soddisfatti", () => {
    expect(checkCompetencyRequirements(character, [{
      catalogId: "combat.ranged",
      minimumLevel: 5,
      specializationCatalogId: "combat.ranged.energy"
    }])).toEqual({ allowed: true, failures: [] });
  });

  it("rifiuta competenza assente, livello insufficiente e specializzazione mancante", () => {
    const result = checkCompetencyRequirements(character, [
      { catalogId: "combat.melee", minimumLevel: 1 },
      { catalogId: "combat.ranged", minimumLevel: 6 },
      { catalogId: "combat.ranged", minimumLevel: 1, specializationCatalogId: "combat.ranged.bows" }
    ]);
    expect(result.allowed).toBe(false);
    expect(result.failures).toHaveLength(3);
  });

  it("rifiuta requisiti malformati e duplicati", () => {
    expect(() => checkCompetencyRequirements(character, [{ catalogId: "", minimumLevel: 1 }])).toThrow();
    expect(() => checkCompetencyRequirements(character, [
      { catalogId: "combat.ranged", minimumLevel: 1 },
      { catalogId: "combat.ranged", minimumLevel: 2 }
    ])).toThrow("duplicato");
  });
});
