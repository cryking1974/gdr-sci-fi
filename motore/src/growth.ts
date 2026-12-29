import type { AttributeKey, Character } from "./character.js";
import type { CharacterProgression } from "./game-state.js";
import { addSkill, updateAttribute, type CharacterSkill } from "./character.js";

/**
 * Parametri provvisori della proposta di progressione v0.1.
 * Sono isolati qui per poterli bilanciare senza riscrivere il motore.
 */
export const GROWTH_RULES = {
  competencyPointsPerLevel: 1,
  attributePointEveryLevels: 2,
  newCompetencyCost: 3,
  maxCompetencyRank: 10,
  specializationMinimumRank: 5,
  specializationCost: 3
} as const;

export interface GrowthPointReward {
  attributePoints: number;
  competencyPoints: number;
}

/** Calcola i punti maturati tra due livelli, senza perdere livelli multipli. */
export function calculateGrowthPointReward(previousLevel: number, newLevel: number): GrowthPointReward {
  if (!Number.isInteger(previousLevel) || previousLevel < 1 ||
      !Number.isInteger(newLevel) || newLevel < previousLevel) {
    throw new RangeError("Intervallo di livelli non valido.");
  }
  return {
    attributePoints:
      Math.floor((newLevel - 1) / GROWTH_RULES.attributePointEveryLevels) -
      Math.floor((previousLevel - 1) / GROWTH_RULES.attributePointEveryLevels),
    competencyPoints: (newLevel - previousLevel) * GROWTH_RULES.competencyPointsPerLevel
  };
}

export interface GrowthWallet {
  attributePoints: number;
  competencyPoints: number;
}

export function validateGrowthWallet(wallet: GrowthWallet): void {
  for (const [field, value] of Object.entries(wallet)) {
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new RangeError(`${field} deve essere un intero non negativo.`);
    }
  }
}

/** Applica i punti maturati al saldo non speso del personaggio. */
export function addGrowthRewards(wallet: GrowthWallet, reward: GrowthPointReward): GrowthWallet {
  validateGrowthWallet(wallet);
  validateGrowthWallet(reward);
  const next = {
    attributePoints: wallet.attributePoints + reward.attributePoints,
    competencyPoints: wallet.competencyPoints + reward.competencyPoints
  };
  validateGrowthWallet(next);
  return next;
}

/** Acquisisce una competenza dal catalogo pagando il costo provvisorio. */
export function acquireCompetency(
  character: Character,
  wallet: GrowthWallet,
  skill: CharacterSkill
): { character: Character; wallet: GrowthWallet } {
  validateGrowthWallet(wallet);
  if (skill.kind !== "competency" || !skill.catalogId) {
    throw new RangeError("È necessario indicare una competenza con catalogId.");
  }
  if (wallet.competencyPoints < GROWTH_RULES.newCompetencyCost) {
    throw new RangeError("Punti competenza insufficienti.");
  }
  return {
    character: addSkill(character, { ...skill, origin: "acquired", level: skill.level ?? 1 }),
    wallet: { ...wallet, competencyPoints: wallet.competencyPoints - GROWTH_RULES.newCompetencyCost }
  };
}

/** Aumenta di un grado una competenza già posseduta, senza attribuirle bonus automatici. */
export function increaseCompetencyRank(
  character: Character,
  wallet: GrowthWallet,
  catalogId: string
): { character: Character; wallet: GrowthWallet } {
  validateGrowthWallet(wallet);
  const index = character.skills.findIndex((skill) => skill.kind === "competency" && skill.catalogId === catalogId);
  if (index < 0) throw new RangeError("Competenza non posseduta.");
  const current = character.skills[index]!;
  const rank = current.level ?? 1;
  if (rank >= GROWTH_RULES.maxCompetencyRank) throw new RangeError("La competenza è già al grado massimo.");
  const target = rank + 1;
  const cost = target <= 3 ? 1 : target <= 6 ? 2 : target <= 8 ? 3 : 4;
  if (wallet.competencyPoints < cost) throw new RangeError("Punti competenza insufficienti.");
  const skills = character.skills.map((skill, i) => i === index ? { ...skill, level: target } : { ...skill });
  return {
    character: { ...character, skills },
    wallet: { ...wallet, competencyPoints: wallet.competencyPoints - cost }
  };
}

/** Aumenta un attributo permanente pagando un punto per il valore di destinazione.
 * Il tetto per livello e i costi oltre 26 restano da definire con le simulazioni.
 */
export function increaseAttribute(
  character: Character,
  progression: CharacterProgression,
  wallet: GrowthWallet,
  attribute: AttributeKey
): { character: Character; wallet: GrowthWallet } {
  validateGrowthWallet(wallet);
  const target = character.attributes[attribute] + 1;
  const cost = target <= 12 ? 1 : target <= 16 ? 2 : target <= 20 ? 3 : target <= 24 ? 4 : target <= 26 ? 5 : 0;
  if (cost === 0) throw new RangeError("Costo oltre il valore 26 non ancora definito.");
  if (wallet.attributePoints < cost) throw new RangeError("Punti attributo insufficienti.");
  const cap = progression.level <= 20 ? 18 : progression.level <= 40 ? 20 :
    progression.level <= 60 ? 22 : progression.level <= 80 ? 24 : progression.level <= 100 ? 26 : undefined;
  if (cap !== undefined && target > cap) throw new RangeError("Tetto attributo per il livello raggiunto.");
  return {
    character: updateAttribute(character, attribute, target),
    wallet: { ...wallet, attributePoints: wallet.attributePoints - cost }
  };
}
