import { describe, expect, it } from "vitest";
import {
  awardCharacterExperience,
  getCharacterLevelFromExperience,
  getExperienceToNextLevel,
  getTotalExperienceForLevel
} from "../src/progression.js";

describe("progressione esperienza", () => {
  it("usa una curva crescente senza livello massimo", () => {
    expect(getExperienceToNextLevel(1)).toBe(100);
    expect(getExperienceToNextLevel(10)).toBe(280);
    expect(getExperienceToNextLevel(100)).toBe(2080);
    expect(getExperienceToNextLevel(1000)).toBe(20080);
  });

  it("calcola soglie cumulative coerenti", () => {
    expect(getTotalExperienceForLevel(1)).toBe(0);
    expect(getTotalExperienceForLevel(2)).toBe(100);
    expect(getTotalExperienceForLevel(3)).toBe(220);
    expect(getCharacterLevelFromExperience(219)).toBe(2);
    expect(getCharacterLevelFromExperience(220)).toBe(3);
  });

  it("assegna esperienza e segnala i livelli guadagnati", () => {
    expect(awardCharacterExperience({ level: 1, experience: 0 }, 250)).toEqual({
      progression: { level: 3, experience: 250 },
      levelsGained: 2,
      previousLevel: 1
    });
  });

  it("non perde XP quando non si raggiunge il livello successivo", () => {
    expect(awardCharacterExperience({ level: 1, experience: 0 }, 99).progression)
      .toEqual({ level: 1, experience: 99 });
  });

  it("rifiuta valori non validi", () => {
    expect(() => getExperienceToNextLevel(0)).toThrow();
    expect(() => getCharacterLevelFromExperience(-1)).toThrow();
    expect(() => awardCharacterExperience({ level: 1, experience: 0 }, -5)).toThrow();
  });
});
