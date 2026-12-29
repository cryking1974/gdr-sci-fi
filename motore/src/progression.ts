import type { CharacterProgression } from "./game-state.js";

export const PROGRESSION_RULES = {
  startingLevel: 1,
  startingExperience: 0,
  baseExperienceToNextLevel: 100,
  experienceIncreasePerLevel: 20
} as const;

export interface ExperienceAwardResult {
  progression: CharacterProgression;
  levelsGained: number;
  previousLevel: number;
}

/** XP richiesta per passare dal livello indicato a quello successivo. */
export function getExperienceToNextLevel(level: number): number {
  if (!Number.isInteger(level) || level < PROGRESSION_RULES.startingLevel) {
    throw new RangeError("Il livello deve essere un intero positivo.");
  }
  return PROGRESSION_RULES.baseExperienceToNextLevel +
    PROGRESSION_RULES.experienceIncreasePerLevel * (level - 1);
}

/** XP cumulativa minima necessaria per raggiungere un livello. */
export function getTotalExperienceForLevel(level: number): number {
  if (!Number.isInteger(level) || level < PROGRESSION_RULES.startingLevel) {
    throw new RangeError("Il livello deve essere un intero positivo.");
  }
  const completedLevels = level - 1;
  return completedLevels * PROGRESSION_RULES.baseExperienceToNextLevel +
    PROGRESSION_RULES.experienceIncreasePerLevel * completedLevels * (completedLevels - 1) / 2;
}

/** Ricava il livello dal totale XP, senza limite massimo teorico. */
export function getCharacterLevelFromExperience(totalExperience: number): number {
  if (!Number.isSafeInteger(totalExperience) || totalExperience < 0) {
    throw new RangeError("L'esperienza totale deve essere un intero non negativo.");
  }
  let level = PROGRESSION_RULES.startingLevel;
  while (getTotalExperienceForLevel(level + 1) <= totalExperience) {
    level += 1;
  }
  return level;
}

/** Aggiunge XP e ricalcola il livello in modo deterministico. */
export function awardCharacterExperience(
  progression: CharacterProgression,
  amount: number
): ExperienceAwardResult {
  if (!Number.isSafeInteger(progression.experience) || progression.experience < 0) {
    throw new RangeError("L'esperienza già accumulata deve essere un intero non negativo.");
  }
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new RangeError("L'esperienza assegnata deve essere un intero non negativo.");
  }

  const previousLevel = getCharacterLevelFromExperience(progression.experience);
  const totalExperience = progression.experience + amount;
  if (!Number.isSafeInteger(totalExperience)) {
    throw new RangeError("L'esperienza totale supera il limite numerico supportato.");
  }
  const level = getCharacterLevelFromExperience(totalExperience);

  return {
    progression: { level, experience: totalExperience },
    levelsGained: level - previousLevel,
    previousLevel
  };
}
