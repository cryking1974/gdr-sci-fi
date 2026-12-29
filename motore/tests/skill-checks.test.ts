import { describe, expect, it } from "vitest";
import { createCharacter } from "../src/character.js";
import { resolveSkillCheck } from "../src/skill-checks.js";

const character = createCharacter({
  id: "c-skill-check",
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

describe("prove con competenza dichiarata dall'azione", () => {
  it("somma tiro, modificatore attributo e bonus esplicito del livello", () => {
    const result = resolveSkillCheck(character, {
      id: "azione-tiro-mirato",
      attribute: "destrezza",
      difficulty: 18,
      competency: {
        catalogId: "combat.ranged",
        minimumLevel: 3,
        specializationCatalogId: "combat.ranged.energy",
        bonusByLevel: { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4 }
      }
    }, 12, 2);
    expect(result).toEqual({
      actionId: "azione-tiro-mirato",
      roll: 12,
      attributeModifier: 2,
      competencyLevel: 5,
      competencyBonus: 4,
      total: 18,
      difficulty: 18,
      success: true
    });
  });

  it("non attribuisce bonus quando l'azione non dichiara una competenza", () => {
    const result = resolveSkillCheck(character, {
      id: "azione-saltare",
      attribute: "forza",
      difficulty: 15
    }, 10, 1);
    expect(result.competencyBonus).toBe(0);
    expect(result.total).toBe(11);
    expect(result.success).toBe(false);
  });

  it("rifiuta requisiti non soddisfatti e bonus non configurati", () => {
    expect(() => resolveSkillCheck(character, {
      id: "azione-esperto",
      attribute: "destrezza",
      difficulty: 10,
      competency: { catalogId: "combat.ranged", minimumLevel: 6, bonusByLevel: { 5: 4 } }
    }, 10, 1)).toThrow("richiede il livello 6");

    expect(() => resolveSkillCheck(character, {
      id: "azione-senza-tabella",
      attribute: "destrezza",
      difficulty: 10,
      competency: { catalogId: "combat.ranged", bonusByLevel: { 1: 0 } }
    }, 10, 1)).toThrow("Bonus non definito");
  });

  it("valida tiro e difficoltà", () => {
    expect(() => resolveSkillCheck(character, { id: "test", attribute: "forza", difficulty: 0 }, 10, 0)).toThrow();
    expect(() => resolveSkillCheck(character, { id: "test", attribute: "forza", difficulty: 10 }, 21, 0)).toThrow();
  });
});
