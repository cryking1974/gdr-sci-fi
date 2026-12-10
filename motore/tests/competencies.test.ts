import { describe, expect, it } from "vitest";
import { COMPETENCY_CATALOG, CHARACTER_CREATION_RULES, createCharacterFromAllocation, type Attributes } from "../src/index.js";

const attributes: Attributes = {
  forza: 12, destrezza: 12, costituzione: 12,
  intelligenza: 12, saggezza: 12, carisma: 12
};

describe("competenze iniziali", () => {
  it("espone un catalogo universale senza associazioni obbligatorie agli attributi", () => {
    expect(COMPETENCY_CATALOG.length).toBeGreaterThan(0);
    expect(COMPETENCY_CATALOG.every((entry) => !("governingAttribute" in entry))).toBe(true);
  });

  it("consente esattamente una competenza iniziale", () => {
    expect(CHARACTER_CREATION_RULES.minimumInitialCompetencies).toBe(1);
    expect(CHARACTER_CREATION_RULES.maximumInitialCompetencies).toBe(1);
    const character = createCharacterFromAllocation({
      id: "test-character",
      name: "Test",
      attributes,
      skills: [{
        id: "skill-1",
        catalogId: COMPETENCY_CATALOG[0].id,
        name: COMPETENCY_CATALOG[0].name,
        kind: "competency",
        origin: "starting"
      }]
    });
    expect(character.skills).toHaveLength(1);
    expect(character.skills[0].origin).toBe("starting");
    expect(character.skills[0].governingAttribute).toBeUndefined();
  });

  it("rifiuta due competenze iniziali", () => {
    expect(() => createCharacterFromAllocation({
      id: "test-character-2",
      name: "Test",
      attributes,
      skills: COMPETENCY_CATALOG.slice(0, 2).map((entry, index) => ({
        id: `skill-${index}`,
        catalogId: entry.id,
        name: entry.name,
        kind: "competency" as const,
        origin: "starting" as const
      }))
    })).toThrow(/scegli da 1 a 1 competenze/);
  });
});
