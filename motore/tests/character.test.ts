import { describe, expect, it } from "vitest";
import {
  CHARACTER_CREATION_RULES,
  CharacterValidationError,
  addSkill,
  createCharacter,
  createCharacterFromAllocation,
  deserializeCharacter,
  serializeCharacter,
  updateAttribute,
  type Attributes
} from "../src/index.js";

const baseAttributes: Attributes = {
  forza: 12,
  destrezza: 12,
  costituzione: 12,
  intelligenza: 12,
  saggezza: 12,
  carisma: 12
};

describe("modello del personaggio", () => {
  it("espone un budget iniziale provvisorio di 72 punti", () => {
    expect(CHARACTER_CREATION_RULES.totalPoints).toBe(72);
  });

  it("crea un personaggio distribuendo esattamente i punti previsti", () => {
    const character = createCharacterFromAllocation({
      id: "hero-1",
      name: "Personaggio di prova",
      attributes: baseAttributes,
      skills: [{ id: "skill-1", name: "Percezione", kind: "competency", governingAttribute: "saggezza" }]
    });

    expect(Object.keys(character.attributes)).toHaveLength(6);
    expect(Object.values(character.attributes).reduce((sum, value) => sum + value, 0)).toBe(72);
    expect(character.skills).toHaveLength(1);
  });

  it("richiede da una a due competenze iniziali", () => {
    expect(CHARACTER_CREATION_RULES.minimumInitialCompetencies).toBe(1);
    expect(CHARACTER_CREATION_RULES.maximumInitialCompetencies).toBe(2);
    expect(() => createCharacterFromAllocation({
      id: "hero-1", name: "Senza competenze", attributes: baseAttributes
    })).toThrow("Alla creazione scegli da 1 a 2 competenze.");
    const initialCompetencies = ["a", "b", "c"].map((id) => ({
      id, name: id, kind: "competency" as const, governingAttribute: "forza" as const
    }));
    expect(() => createCharacterFromAllocation({
      id: "hero-2", name: "Troppe competenze", attributes: baseAttributes, skills: initialCompetencies
    })).toThrow("Alla creazione scegli da 1 a 2 competenze.");
    const validPair = initialCompetencies.slice(0, 2);
    expect(createCharacterFromAllocation({
      id: "hero-3", name: "Due competenze", attributes: baseAttributes, skills: validPair
    }).skills).toHaveLength(2);
  });

  it("rifiuta una distribuzione con punti non spesi", () => {
    expect(() => createCharacterFromAllocation({
      id: "hero-1",
      name: "Test",
      attributes: { ...baseAttributes, forza: 11 }
    })).toThrow(CharacterValidationError);
  });

  it("rifiuta valori sotto il minimo e sopra il massimo iniziale", () => {
    expect(() => createCharacterFromAllocation({
      id: "hero-1",
      name: "Test",
      attributes: { ...baseAttributes, forza: 5, destrezza: 13 }
    })).toThrow(CharacterValidationError);

    expect(() => createCharacterFromAllocation({
      id: "hero-1",
      name: "Test",
      attributes: { ...baseAttributes, forza: 19, destrezza: 5 }
    })).toThrow(CharacterValidationError);
  });

  it("rifiuta punti frazionari", () => {
    expect(() => createCharacterFromAllocation({
      id: "hero-1",
      name: "Test",
      attributes: { ...baseAttributes, forza: 12.5, destrezza: 11.5 }
    })).toThrow("I punti attributo devono essere numeri interi.");
  });

  it("mantiene la creazione tecnica separata dalla distribuzione iniziale", () => {
    const character = createCharacter({
      id: "immortal-1",
      name: "Immortale",
      attributes: {
        forza: 250,
        destrezza: 100,
        costituzione: 300,
        intelligenza: 500,
        saggezza: 200,
        carisma: 150
      }
    });

    expect(character.attributes.intelligenza).toBe(500);
  });

  it("collega una competenza a un attributo senza applicare formule", () => {
    const character = createCharacter({
      id: "hero-1",
      name: "Tecnico",
      attributes: baseAttributes
    });

    const updated = addSkill(character, {
      id: "ingegneria",
      name: "Ingegneria",
      kind: "competency",
      governingAttribute: "intelligenza"
    });

    expect(updated.skills[0]?.governingAttribute).toBe("intelligenza");
    expect(character.skills).toHaveLength(0);
  });

  it("aggiorna un attributo senza modificare il personaggio originale", () => {
    const character = createCharacter({
      id: "hero-1",
      name: "Test",
      attributes: baseAttributes
    });

    const updated = updateAttribute(character, "forza", 140);

    expect(updated.attributes.forza).toBe(140);
    expect(character.attributes.forza).toBe(12);
  });

  it("serializza e ripristina il personaggio", () => {
    const character = createCharacter({
      id: "hero-1",
      name: "Test",
      attributes: baseAttributes
    });

    expect(deserializeCharacter(serializeCharacter(character))).toEqual(character);
  });

  it("rifiuta una versione di salvataggio sconosciuta", () => {
    expect(() => deserializeCharacter('{"schemaVersion":99}'))
      .toThrow("Versione del salvataggio non supportata.");
  });
});
