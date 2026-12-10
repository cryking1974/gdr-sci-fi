import { describe, expect, it } from "vitest";
import {
  CharacterValidationError,
  addSkill,
  createCharacter,
  deserializeCharacter,
  serializeCharacter,
  updateAttribute,
  type Attributes
} from "../src/index.js";

const baseAttributes: Attributes = {
  forza: 10,
  destrezza: 10,
  costituzione: 10,
  intelligenza: 10,
  saggezza: 10,
  carisma: 10
};

describe("modello del personaggio", () => {
  it("crea un personaggio con i sei attributi richiesti", () => {
    const character = createCharacter({
      id: "hero-1",
      name: "Personaggio di prova",
      attributes: baseAttributes
    });

    expect(Object.keys(character.attributes)).toHaveLength(6);
    expect(character.name).toBe("Personaggio di prova");
    expect(character.skills).toEqual([]);
  });

  it("rifiuta attributi mancanti o non numerici", () => {
    expect(() => createCharacter({
      id: "hero-1",
      name: "Test",
      attributes: { ...baseAttributes, forza: Number.NaN }
    })).toThrow(CharacterValidationError);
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

    const updated = updateAttribute(character, "forza", 14);

    expect(updated.attributes.forza).toBe(14);
    expect(character.attributes.forza).toBe(10);
  });

  it("serializza e ripristina il personaggio", () => {
    const character = createCharacter({
      id: "hero-1",
      name: "Test",
      attributes: baseAttributes,
      skills: [{
        id: "precisione",
        name: "Tiro di precisione",
        kind: "ability",
        governingAttribute: "destrezza"
      }]
    });

    expect(deserializeCharacter(serializeCharacter(character))).toEqual(character);
  });

  it("rifiuta una versione di salvataggio sconosciuta", () => {
    expect(() => deserializeCharacter('{"schemaVersion":99}'))
      .toThrow("Versione del salvataggio non supportata.");
  });
});
