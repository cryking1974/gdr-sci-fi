import { describe, expect, it } from "vitest";
import { acquireCompetencySpecialization } from "../src/growth.js";
import { createCharacter } from "../src/character.js";

const specialist = createCharacter({
  id: "c-specialist",
  name: "Nova",
  attributes: { forza: 12, destrezza: 12, costituzione: 12, intelligenza: 12, saggezza: 12, carisma: 12 },
  skills: [{ id: "skill-athletics", name: "Atletica", kind: "competency", catalogId: "movement.athletics", level: 5 }]
});
const specialization = { id: "spec-climber", name: "Arrampicata", catalogId: "movement.athletics.climbing" };

describe("specializzazioni delle competenze", () => {
  it("richiede il grado minimo e scala il saldo punti", () => {
    const result = acquireCompetencySpecialization(specialist, { attributePoints: 0, competencyPoints: 3 }, "movement.athletics", specialization);
    expect(result.character.skills[0]?.specializations).toEqual([specialization]);
    expect(result.wallet.competencyPoints).toBe(0);
  });

  it("rifiuta una competenza sotto il grado minimo", () => {
    const novice = { ...specialist, skills: [{ ...specialist.skills[0]!, level: 4 }] };
    expect(() => acquireCompetencySpecialization(novice, { attributePoints: 0, competencyPoints: 3 }, "movement.athletics", specialization))
      .toThrow("grado richiesto");
  });

  it("rifiuta saldo insufficiente e specializzazioni duplicate", () => {
    expect(() => acquireCompetencySpecialization(specialist, { attributePoints: 0, competencyPoints: 2 }, "movement.athletics", specialization))
      .toThrow("insufficienti");
    const alreadySpecialized = { ...specialist, skills: [{ ...specialist.skills[0]!, specializations: [specialization] }] };
    expect(() => acquireCompetencySpecialization(alreadySpecialized, { attributePoints: 0, competencyPoints: 3 }, "movement.athletics", specialization))
      .toThrow("già acquisita");
  });

  it("non attribuisce bonus automatici non definiti", () => {
    const result = acquireCompetencySpecialization(specialist, { attributePoints: 0, competencyPoints: 3 }, "movement.athletics", specialization);
    expect(result.character.skills[0]?.bonus).toBeUndefined();
    expect(result.character.skills[0]?.level).toBe(5);
  });
});
