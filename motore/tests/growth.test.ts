import { describe, expect, it } from "vitest";
import {
  GROWTH_RULES,
  acquireCompetency,
  addGrowthRewards,
  calculateGrowthPointReward,
  increaseAttribute,
  increaseCompetencyRank
} from "../src/growth.js";
import { createCharacter } from "../src/character.js";

const character = createCharacter({
  id: "c1", name: "Nova",
  attributes: { forza: 12, destrezza: 12, costituzione: 12, intelligenza: 12, saggezza: 12, carisma: 12 },
  skills: [{ id: "s1", name: "Atletica", kind: "competency", catalogId: "movement.athletics", level: 1 }]
});

describe("punti crescita", () => {
  it("assegna punti competenza a ogni livello e punti attributo ogni due", () => {
    expect(calculateGrowthPointReward(1, 2)).toEqual({ attributePoints: 0, competencyPoints: 1 });
    expect(calculateGrowthPointReward(1, 3)).toEqual({ attributePoints: 1, competencyPoints: 2 });
    expect(calculateGrowthPointReward(10, 15)).toEqual({ attributePoints: 3, competencyPoints: 5 });
    expect(calculateGrowthPointReward(100, 105)).toEqual({ attributePoints: 3, competencyPoints: 5 });
  });

  it("rifiuta intervalli di livello non validi", () => {
    expect(() => calculateGrowthPointReward(0, 2)).toThrow();
    expect(() => calculateGrowthPointReward(3, 2)).toThrow();
  });

  it("somma i punti senza mutare il saldo precedente", () => {
    const wallet = { attributePoints: 2, competencyPoints: 3 };
    expect(addGrowthRewards(wallet, { attributePoints: 1, competencyPoints: 2 }))
      .toEqual({ attributePoints: 3, competencyPoints: 5 });
    expect(wallet).toEqual({ attributePoints: 2, competencyPoints: 3 });
  });

  it("acquisisce una nuova competenza al costo previsto", () => {
    const result = acquireCompetency(character, { attributePoints: 0, competencyPoints: 3 }, {
      id: "s2", name: "Percezione", kind: "competency", catalogId: "insight.perception"
    });
    expect(result.character.skills).toHaveLength(2);
    expect(result.character.skills[1]?.origin).toBe("acquired");
    expect(result.wallet.competencyPoints).toBe(0);
  });

  it("aumenta il grado con costo progressivo", () => {
    const result = increaseCompetencyRank(character, { attributePoints: 0, competencyPoints: 1 }, "movement.athletics");
    expect(result.character.skills[0]?.level).toBe(2);
    expect(result.wallet.competencyPoints).toBe(0);
  });

  it("aumenta un attributo permanente rispettando saldo e tetto", () => {
    const result = increaseAttribute(character, { level: 1, experience: 0 }, {
      attributePoints: 2, competencyPoints: 0
    }, "forza");
    expect(result.character.attributes.forza).toBe(13);
    expect(result.wallet.attributePoints).toBe(0);
    expect(() => increaseAttribute(character, { level: 1, experience: 0 }, {
      attributePoints: 0, competencyPoints: 0
    }, "forza")).toThrow("insufficienti");
  });

  it("non inventa costi oltre il valore 26", () => {
    const advanced = { ...character, attributes: { ...character.attributes, forza: 26 } };
    expect(() => increaseAttribute(advanced, { level: 101, experience: 0 }, {
      attributePoints: 10, competencyPoints: 0
    }, "forza")).toThrow("non ancora definito");
  });

  it("espone i parametri provvisori in un unico punto", () => {
    expect(GROWTH_RULES.maxCompetencyRank).toBe(10);
  });
});
