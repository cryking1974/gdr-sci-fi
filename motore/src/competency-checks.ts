import type { Character } from "./character.js";

/** Requisito dichiarato da una singola azione, mai dalla competenza in modo globale. */
export interface CompetencyRequirement {
  catalogId: string;
  minimumLevel: number;
  specializationCatalogId?: string;
}

export interface CompetencyRequirementResult {
  allowed: boolean;
  failures: string[];
}

/**
 * Verifica i requisiti di competenza di un'azione.
 * Non calcola bonus, prove o difficoltà: questi restano responsabilità dell'azione.
 */
export function checkCompetencyRequirements(
  character: Character,
  requirements: readonly CompetencyRequirement[]
): CompetencyRequirementResult {
  const failures: string[] = [];
  const seen = new Set<string>();

  for (const requirement of requirements) {
    if (!requirement.catalogId.trim()) throw new RangeError("Il catalogId del requisito è obbligatorio.");
    if (!Number.isInteger(requirement.minimumLevel) || requirement.minimumLevel < 1) {
      throw new RangeError("Il livello minimo richiesto deve essere un intero positivo.");
    }
    const key = `${requirement.catalogId}:${requirement.specializationCatalogId ?? ""}`;
    if (seen.has(key)) throw new RangeError("Requisito competenza duplicato.");
    seen.add(key);

    const competency = character.skills.find(
      (skill) => skill.kind === "competency" && skill.catalogId === requirement.catalogId
    );
    if (!competency) {
      failures.push(`Competenza non posseduta: ${requirement.catalogId}.`);
      continue;
    }
    if ((competency.level ?? 1) < requirement.minimumLevel) {
      failures.push(`La competenza ${requirement.catalogId} richiede il livello ${requirement.minimumLevel}.`);
    }
    if (requirement.specializationCatalogId &&
        !(competency.specializations ?? []).some((specialization) =>
          specialization.catalogId === requirement.specializationCatalogId
        )) {
      failures.push(`Specializzazione richiesta non posseduta: ${requirement.specializationCatalogId}.`);
    }
  }

  return { allowed: failures.length === 0, failures };
}
