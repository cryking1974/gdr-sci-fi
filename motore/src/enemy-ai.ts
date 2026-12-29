import {
  getCurrentEncounterTurn,
  resolveCombatAttackUsingStats,
  EncounterValidationError,
  type CombatEncounter
} from "./encounters.js";

/**
 * IA base della SUPER ALPHA: il nemico attacca il membro del gruppo
 * presente con meno integrità residua. In caso di parità mantiene
 * l'ordine dei partecipanti dell'incontro.
 */
export function resolveEnemyCombatTurn(
  encounter: CombatEncounter,
  enemyInstanceId: string
): CombatEncounter {
  if (encounter.status !== "active") {
    throw new EncounterValidationError("Il turno nemico richiede un incontro attivo.");
  }
  const actor = getCurrentEncounterTurn(encounter);
  if (!actor || actor.instanceId !== enemyInstanceId || actor.side !== "opponent") {
    throw new EncounterValidationError("Non è il turno del nemico indicato.");
  }

  const target = encounter.participants
    .filter((participant) =>
      participant.side === "party" &&
      participant.status === "present" &&
      participant.combat !== undefined
    )
    .sort((a, b) =>
      a.combat!.currentHealth - b.combat!.currentHealth ||
      a.combat!.maxHealth - b.combat!.maxHealth
    )[0];

  if (!target) {
    throw new EncounterValidationError("Il nemico non trova bersagli validi nel gruppo.");
  }

  return resolveCombatAttackUsingStats(encounter, enemyInstanceId, target.instanceId);
}
