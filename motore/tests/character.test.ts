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
  saggezza: 8,
  carisma: 8
};

describe("modello del personaggio", () => {
  it("espone il budget confermato di 64 punti e la base di 7", () => {
    expect(CHARACTER_CREATION_RULES.totalPoints).toBe(64);
    expect(CHARACTER_CREATION_RULES.startingPerAttribute).toBe(7);
    expect(CHARACTER_CREATION_RULES.minimumPerAttribute).toBe(1);
  });

  it("crea un personaggio distribuendo esattamente i punti previsti", () => {
    const character = createCharacterFromAllocation({
      id: "hero-1",
      name: "Personaggio di prova",
      attributes: baseAttributes,
      skills: [{ id: "skill-1", name: "Percezione", kind: "competency", origin: "starting" }]
    });

    expect(Object.keys(character.attributes)).toHaveLength(6);
    expect(Object.values(character.attributes).reduce((sum, value) => sum + value, 0)).toBe(64);
    expect(character.skills).toHaveLength(1);
  });

  it("richiede esattamente una competenza iniziale", () => {
    expect(CHARACTER_CREATION_RULES.minimumInitialCompetencies).toBe(1);
    expect(CHARACTER_CREATION_RULES.maximumInitialCompetencies).toBe(1);
    expect(() => createCharacterFromAllocation({
      id: "hero-1", name: "Senza competenze", attributes: baseAttributes
    })).toThrow("Alla creazione scegli da 1 a 1 competenze.");
    const one = [{ id: "a", name: "Percezione", kind: "competency" as const, origin: "starting" as const }];
    expect(createCharacterFromAllocation({
      id: "hero-2", name: "Una competenza", attributes: baseAttributes, skills: one
    }).skills).toHaveLength(1);
    expect(() => createCharacterFromAllocation({
      id: "hero-3", name: "Due competenze", attributes: baseAttributes,
      skills: [...one, { id: "b", name: "Furtività", kind: "competency" as const, origin: "starting" as const }]
    })).toThrow("Alla creazione scegli da 1 a 1 competenze.");
  });

  it("rifiuta una distribuzione con punti non spesi", () => {
    expect(() => createCharacterFromAllocation({
      id: "hero-1",
      name: "Test",
      attributes: { ...baseAttributes, forza: 11 }
    })).toThrow(CharacterValidationError);
  });

  it("accetta la distribuzione versatile con quattro abilità a 12", () => {
    const character = createCharacterFromAllocation({
      id: "versatile",
      name: "Versatile",
      attributes: baseAttributes,
      skills: [{ id: "skill-1", name: "Percezione", kind: "competency", origin: "starting", initialType: "alternative", level: 1, bonus: 0 }]
    });
    expect(character.attributes).toEqual(baseAttributes);
    expect(character.skills[0]?.level).toBe(1);
    expect(character.skills[0]?.bonus).toBe(0);
  });

  it("rifiuta valori sotto 1 e sopra 18", () => {
    expect(() => createCharacterFromAllocation({
      id: "hero-1",
      name: "Test",
      attributes: { ...baseAttributes, forza: 0, destrezza: 20 }
    })).toThrow(CharacterValidationError);

    expect(() => createCharacterFromAllocation({
      id: "hero-2",
      name: "Test",
      attributes: { ...baseAttributes, forza: 19, destrezza: 1 }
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

  it("registra una competenza iniziale senza legarla a un attributo", () => {
    const character = createCharacter({
      id: "hero-1",
      name: "Tecnico",
      attributes: baseAttributes
    });

    const updated = addSkill(character, {
      id: "ingegneria",
      name: "Ingegneria",
      kind: "competency",
      origin: "starting"
    });

    expect(updated.skills[0]?.origin).toBe("starting");
    expect(updated.skills[0]?.governingAttribute).toBeUndefined();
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

  it("conserva identità, background e dati della competenza nei salvataggi", () => {
    const character = createCharacter({
      id: "hero-meta",
      name: "Esploratore",
      sex: "Maschio",
      gender: "Cisgender",
      background: "Nomade / Apolide",
      backgroundReward: "Mappa personale",
      attributes: baseAttributes,
      skills: [{
        id: "skill-meta",
        name: "Furtività",
        kind: "competency",
        origin: "starting",
        initialType: "alternative",
        level: 1,
        bonus: 0
      }]
    });
    const restored = deserializeCharacter(serializeCharacter(character));
    expect(restored.sex).toBe("Maschio");
    expect(restored.gender).toBe("Cisgender");
    expect(restored.background).toBe("Nomade / Apolide");
    expect(restored.backgroundReward).toBe("Mappa personale");
    expect(restored.skills[0]?.initialType).toBe("alternative");
    expect(restored.skills[0]?.level).toBe(1);
    expect(restored.skills[0]?.bonus).toBe(0);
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
