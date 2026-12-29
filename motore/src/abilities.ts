import type { Character } from "./character.js";
import { checkCompetencyRequirements, type CompetencyRequirement } from "./competency-checks.js";
import {
  applyCombatDamage,
  getCurrentEncounterTurn,
  recordEncounterAction,
  type CombatEncounter
} from "./encounters.js";

export type AbilityTargetMode = "self" | "ally" | "opponent";

export type AbilityEffect =
  | { type: "damage"; amount: number }
  | { type: "heal"; amount: number }
  | { type: "defense-bonus"; amount: number; durationRounds: number };

export interface AbilityDefinition {
  id: string;
  name: string;
  description: string;
  targetMode: AbilityTargetMode;
  effect: AbilityEffect;
  /** Requisiti opzionali dichiarati dalla singola abilità. */
  competencyRequirements?: CompetencyRequirement[];
}

export class AbilityValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AbilityValidationError";
  }
}

function validateAbility(ability: AbilityDefinition): void {
  if (!ability.id.trim() || !ability.name.trim() || !ability.description.trim()) {
    throw new AbilityValidationError("ID, nome e descrizione dell'abilità sono obbligatori.");
  }
  if (ability.targetMode !== "self" && ability.targetMode !== "ally" && ability.targetMode !== "opponent") {
    throw new AbilityValidationError("Modalità bersaglio non valida.");
  }
  if (!Number.isInteger(ability.effect.amount) || ability.effect.amount < 0) {
    throw new AbilityValidationError("La quantità dell'effetto deve essere un intero non negativo.");
  }
  if (ability.effect.type === "defense-bonus" &&
      (!Number.isInteger(ability.effect.durationRounds) || ability.effect.durationRounds < 1)) {
    throw new AbilityValidationError("La durata del bonus difesa deve essere un intero positivo.");
  }
  if (ability.effect.type !== "damage" && ability.effect.type !== "heal" && ability.effect.type !== "defense-bonus") {
    throw new AbilityValidationError("Tipo di effetto non supportato.");
  }
}

/** Applica un'abilità semplice e registra l'azione; non gestisce costi o ricariche. */
export function resolveCombatAbility(
  encounter: CombatEncounter,
  actorInstanceId: string,
  targetInstanceId: string,
  ability: AbilityDefinition,
  character?: Character
): CombatEncounter {
  if (encounter.status !== "active") {
    throw new AbilityValidationError("L'abilità può essere usata soltanto durante un incontro attivo.");
  }
  validateAbility(ability);
  if (ability.competencyRequirements?.length) {
    if (!character) throw new AbilityValidationError("Il personaggio è necessario per verificare i requisiti di competenza.");
    const requirements = checkCompetencyRequirements(character, ability.competencyRequirements);
    if (!requirements.allowed) throw new AbilityValidationError(requirements.failures.join(" "));
  }
  const actor = getCurrentEncounterTurn(encounter);
  if (!actor || actor.instanceId !== actorInstanceId) {
    throw new AbilityValidationError("Può usare l'abilità soltanto il partecipante del turno corrente.");
  }
  const target = encounter.participants.find(
    (participant) => participant.instanceId === targetInstanceId && participant.status === "present"
  );
  if (!target || !target.combat) {
    throw new AbilityValidationError("Il bersaglio deve essere presente e avere un profilo combattimento.");
  }
  const validTarget =
    ability.targetMode === "self"
      ? target.instanceId === actor.instanceId
      : ability.targetMode === "ally"
        ? target.side === actor.side
        : target.side !== actor.side;
  if (!validTarget) throw new AbilityValidationError("Il bersaglio non rispetta la modalità dell'abilità.");

  let updated: CombatEncounter;
  if (ability.effect.type === "damage") {
    updated = applyCombatDamage(encounter, targetInstanceId, ability.effect.amount);
  } else if (ability.effect.type === "heal") {
    const nextHealth = Math.min(target.combat.maxHealth, target.combat.currentHealth + ability.effect.amount);
    updated = {
      ...structuredClone(encounter),
      participants: encounter.participants.map((participant) =>
        participant.instanceId === targetInstanceId
          ? { ...participant, combat: { ...participant.combat!, currentHealth: nextHealth } }
          : participant
      )
    };
  } else {
    const currentRound = encounter.round ?? 1;
    const effect = {
      id: ability.id,
      kind: "defense-bonus" as const,
      amount: ability.effect.amount,
      expiresAtRound: currentRound + ability.effect.durationRounds - 1
    };
    updated = {
      ...structuredClone(encounter),
      participants: encounter.participants.map((participant) =>
        participant.instanceId === targetInstanceId
          ? {
              ...participant,
              combat: {
                ...participant.combat!,
                statusEffects: [
                  ...participant.combat!.statusEffects.filter((entry) => entry.id !== effect.id),
                  effect
                ]
              }
            }
          : participant
      )
    };
  }
  return recordEncounterAction(updated, {
    actorInstanceId,
    kind: "ability",
    actionId: ability.id,
    targetInstanceId
  });
}
