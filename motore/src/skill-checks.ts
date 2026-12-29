import type { AttributeKey, Character } from "./character.js";
import { checkCompetencyRequirements, type CompetencyRequirement } from "./competency-checks.js";

/**
 * Parametri espliciti della singola prova. La tabella dei bonus è contenuto
 * dell'azione: il motore non presume una formula universale livello -> bonus.
 */
export interface SkillCheckDefinition {
  id: string;
  attribute: AttributeKey;
  difficulty: number;
  competency?: {
    catalogId: string;
    minimumLevel?: number;
    specializationCatalogId?: string;
    bonusByLevel: Record<number, number>;
  };
}

export interface SkillCheckResult {
  actionId: string;
  roll: number;
  attributeModifier: number;
  competencyLevel: number;
  competencyBonus: number;
  total: number;
  difficulty: number;
  success: boolean;
}

export class SkillCheckValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SkillCheckValidationError";
  }
}

/** Risolve una prova usando solo modificatori dichiarati dalla singola azione. */
export function resolveSkillCheck(
  character: Character,
  definition: SkillCheckDefinition,
  roll: number,
  attributeModifier: number
): SkillCheckResult {
  if (!definition.id.trim()) throw new SkillCheckValidationError("L'ID dell'azione è obbligatorio.");
  if (!Number.isInteger(definition.difficulty) || definition.difficulty < 1) {
    throw new SkillCheckValidationError("La difficoltà deve essere un intero positivo.");
  }
  if (!Number.isInteger(roll) || roll < 1 || roll > 20) {
    throw new SkillCheckValidationError("Il tiro d20 deve essere compreso tra 1 e 20.");
  }
  if (!Number.isInteger(attributeModifier)) {
    throw new SkillCheckValidationError("Il modificatore attributo deve essere un intero.");
  }

  let competencyLevel = 0;
  let competencyBonus = 0;
  if (definition.competency) {
    const rule = definition.competency;
    const requirements: CompetencyRequirement[] = [{
      catalogId: rule.catalogId,
      minimumLevel: rule.minimumLevel ?? 1,
      ...(rule.specializationCatalogId ? { specializationCatalogId: rule.specializationCatalogId } : {})
    }];
    const requirementResult = checkCompetencyRequirements(character, requirements);
    if (!requirementResult.allowed) {
      throw new SkillCheckValidationError(requirementResult.failures.join(" "));
    }
    const skill = character.skills.find(
      (entry) => entry.kind === "competency" && entry.catalogId === rule.catalogId
    )!;
    competencyLevel = skill.level ?? 1;
    const bonus = rule.bonusByLevel[competencyLevel];
    if (!Number.isInteger(bonus)) {
      throw new SkillCheckValidationError(`Bonus non definito per il livello ${competencyLevel} della competenza ${rule.catalogId}.`);
    }
    competencyBonus = bonus;
  }

  const total = roll + attributeModifier + competencyBonus;
  return {
    actionId: definition.id,
    roll,
    attributeModifier,
    competencyLevel,
    competencyBonus,
    total,
    difficulty: definition.difficulty,
    success: total >= definition.difficulty
  };
}
