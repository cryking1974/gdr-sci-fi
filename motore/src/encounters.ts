import type { CatalogRegistry } from "./catalog.js";
import { findCatalogCreature } from "./catalog.js";

export type EncounterStatus = "prepared" | "active" | "finished";
export type EncounterOutcome = "victory" | "defeat" | "escaped";
export type CombatantKind = "character" | "creature";
export type CombatantSide = "party" | "opponent";
export type CombatantStatus = "present" | "defeated" | "withdrawn";

export interface CombatProfile {
  maxHealth: number;
  attack: number;
  defense: number;
  initiative: number;
}

export interface CombatStatusEffect {
  id: string;
  kind: "defense-bonus";
  amount: number;
  expiresAtRound: number;
}

export interface CombatRuntime {
  maxHealth: number;
  currentHealth: number;
  attack: number;
  defense: number;
  initiative: number;
  statusEffects: CombatStatusEffect[];
}

export interface EncounterParticipantInput {
  instanceId: string;
  kind: CombatantKind;
  definitionId: string;
  side: CombatantSide;
  combatProfile?: CombatProfile;
}

export interface EncounterParticipant extends EncounterParticipantInput {
  status: CombatantStatus;
  combat?: CombatRuntime;
}

export type CombatActionKind = "attack" | "ability" | "item" | "defend" | "escape" | "pass";

export interface CombatActionRecord {
  sequence: number;
  round: number;
  actorInstanceId: string;
  kind: CombatActionKind;
  actionId?: string;
  targetInstanceId?: string;
}

export interface CombatEncounter {
  schemaVersion: 1;
  id: string;
  status: EncounterStatus;
  outcome?: EncounterOutcome;
  participants: EncounterParticipant[];
  turnOrder?: string[];
  currentTurnIndex?: number;
  round?: number;
  actionLog?: CombatActionRecord[];
}

export class EncounterValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EncounterValidationError";
  }
}

function requireText(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new EncounterValidationError(field + " deve essere una stringa non vuota.");
  }
}

/** Crea un incontro preparato, risolvendo ogni riferimento creatura nel catalogo. */
export function createEncounter(
  id: string,
  participants: EncounterParticipantInput[],
  catalog: CatalogRegistry
): CombatEncounter {
  requireText(id, "ID incontro");
  if (!Array.isArray(participants) || participants.length < 2) {
    throw new EncounterValidationError("Un incontro deve avere almeno due partecipanti.");
  }
  const ids = new Set<string>();
  let partyCount = 0;
  let opponentCount = 0;
  const runtimeParticipants = participants.map((participant): EncounterParticipant => {
    requireText(participant.instanceId, "ID istanza partecipante");
    requireText(participant.definitionId, "ID definizione partecipante");
    if (ids.has(participant.instanceId)) {
      throw new EncounterValidationError("ID partecipante duplicato: " + participant.instanceId + ".");
    }
    ids.add(participant.instanceId);
    if (participant.kind !== "character" && participant.kind !== "creature") {
      throw new EncounterValidationError("Tipo partecipante non valido.");
    }
    if (participant.side !== "party" && participant.side !== "opponent") {
      throw new EncounterValidationError("Schieramento partecipante non valido.");
    }
    if (participant.kind === "creature" && !findCatalogCreature(catalog, participant.definitionId)) {
      throw new EncounterValidationError("Creatura non presente nel catalogo: " + participant.definitionId + ".");
    }
    if (participant.kind === "character" && participant.side !== "party") {
      throw new EncounterValidationError("Un personaggio deve appartenere al gruppo del giocatore.");
    }
    if (participant.side === "party") partyCount += 1;
    else opponentCount += 1;
    if (participant.combatProfile) {
      const profile = participant.combatProfile;
      for (const [field, value] of Object.entries(profile)) {
        if (!Number.isFinite(value) || value < 0) {
          throw new EncounterValidationError("Il valore " + field + " del profilo combattimento deve essere finito e non negativo.");
        }
      }
      if (!Number.isInteger(profile.maxHealth) || profile.maxHealth < 1) {
        throw new EncounterValidationError("La salute massima deve essere un intero positivo.");
      }
      return {
        ...structuredClone(participant),
        status: "present",
        combat: {
          maxHealth: profile.maxHealth,
          currentHealth: profile.maxHealth,
          attack: profile.attack,
          defense: profile.defense,
          initiative: profile.initiative,
          statusEffects: []
        }
      };
    }
    return { ...structuredClone(participant), status: "present" };
  });
  if (partyCount === 0 || opponentCount === 0) {
    throw new EncounterValidationError("L'incontro deve contenere almeno un partecipante per ciascuno schieramento.");
  }
  return { schemaVersion: 1, id, status: "prepared", participants: runtimeParticipants };
}

/** Avvia un incontro preparato senza modificare l'originale. */
export function startEncounter(encounter: CombatEncounter): CombatEncounter {
  if (encounter.status !== "prepared") {
    throw new EncounterValidationError("È possibile avviare soltanto un incontro preparato.");
  }
  return { ...structuredClone(encounter), status: "active" };
}

/** Applica una variazione esplicita di salute al profilo runtime, senza decidere le regole del danno. */
export function setCombatantHealth(
  encounter: CombatEncounter,
  instanceId: string,
  currentHealth: number
): CombatEncounter {
  if (encounter.status !== "active") {
    throw new EncounterValidationError("La salute può essere aggiornata soltanto durante un incontro attivo.");
  }
  if (!Number.isInteger(currentHealth) || currentHealth < 0) {
    throw new EncounterValidationError("La salute corrente deve essere un intero non negativo.");
  }
  const participant = encounter.participants.find((entry) => entry.instanceId === instanceId);
  if (!participant?.combat) {
    throw new EncounterValidationError("Profilo combattimento non disponibile per il partecipante.");
  }
  if (currentHealth > participant.combat.maxHealth) {
    throw new EncounterValidationError("La salute corrente non può superare il massimo.");
  }
  return {
    ...structuredClone(encounter),
    participants: encounter.participants.map((entry) =>
      entry.instanceId === instanceId
        ? {
            ...entry,
            combat: { ...entry.combat!, currentHealth },
            status: currentHealth === 0 ? "defeated" : "present"
          }
        : entry
    )
  };
}

/**
 * Applica un ammontare di danno già calcolato a un bersaglio presente.
 * Il valore ricevuto è il danno finale: formule, armature e resistenze
 * appartengono al livello che calcola il danno, non a questa funzione.
 */
/** Restituisce la difesa effettiva, sommando i bonus temporanei ancora attivi. */
export function getEffectiveCombatDefense(
  encounter: CombatEncounter,
  instanceId: string
): number {
  const participant = encounter.participants.find((entry) => entry.instanceId === instanceId);
  if (!participant?.combat) {
    throw new EncounterValidationError("Profilo combattimento non disponibile per il partecipante.");
  }
  const round = encounter.round ?? 1;
  const bonus = participant.combat.statusEffects
    .filter((effect) => effect.kind === "defense-bonus" && effect.expiresAtRound >= round)
    .reduce((total, effect) => total + effect.amount, 0);
  return participant.combat.defense + bonus;
}

export function applyCombatDamage(
  encounter: CombatEncounter,
  targetInstanceId: string,
  finalDamage: number
): CombatEncounter {
  if (encounter.status !== "active") {
    throw new EncounterValidationError("Il danno può essere applicato soltanto durante un incontro attivo.");
  }
  if (!Number.isInteger(finalDamage) || finalDamage < 0) {
    throw new EncounterValidationError("Il danno finale deve essere un intero non negativo.");
  }
  const target = encounter.participants.find((entry) => entry.instanceId === targetInstanceId);
  if (!target?.combat || target.status !== "present") {
    throw new EncounterValidationError("Il bersaglio non è presente o non possiede un profilo combattimento.");
  }
  const currentHealth = Math.max(0, target.combat.currentHealth - finalDamage);
  return {
    ...structuredClone(encounter),
    participants: encounter.participants.map((entry) =>
      entry.instanceId === targetInstanceId
        ? {
            ...entry,
            combat: { ...entry.combat!, currentHealth },
            status: currentHealth === 0 ? "defeated" : "present"
          }
        : entry
    )
  };
}

/** Aggiorna lo stato di un partecipante durante un incontro attivo. */
export function updateEncounterParticipant(
  encounter: CombatEncounter,
  instanceId: string,
  status: CombatantStatus
): CombatEncounter {
  if (encounter.status !== "active") {
    throw new EncounterValidationError("È possibile modificare i partecipanti soltanto durante un incontro attivo.");
  }
  if (status !== "present" && status !== "defeated" && status !== "withdrawn") {
    throw new EncounterValidationError("Stato partecipante non valido.");
  }
  if (!encounter.participants.some((participant) => participant.instanceId === instanceId)) {
    throw new EncounterValidationError("Partecipante non trovato: " + instanceId + ".");
  }
  return {
    ...structuredClone(encounter),
    participants: encounter.participants.map((participant) =>
      participant.instanceId === instanceId ? { ...participant, status } : participant
    )
  };
}

/**
 * Imposta un ordine esplicito dei turni. L'ordine deve includere una sola volta
 * ogni partecipante presente; non calcola iniziativa o modificatori.
 */
export function setEncounterTurnOrder(
  encounter: CombatEncounter,
  orderedInstanceIds: string[]
): CombatEncounter {
  if (encounter.status !== "active") {
    throw new EncounterValidationError("L'ordine dei turni può essere impostato soltanto in un incontro attivo.");
  }
  const presentIds = encounter.participants
    .filter((participant) => participant.status === "present")
    .map((participant) => participant.instanceId);
  if (!Array.isArray(orderedInstanceIds) || orderedInstanceIds.length !== presentIds.length) {
    throw new EncounterValidationError("L'ordine deve includere tutti e soli i partecipanti presenti.");
  }
  if (new Set(orderedInstanceIds).size !== orderedInstanceIds.length ||
      presentIds.some((id) => !orderedInstanceIds.includes(id))) {
    throw new EncounterValidationError("L'ordine dei turni contiene ID mancanti o duplicati.");
  }
  return {
    ...structuredClone(encounter),
    turnOrder: [...orderedInstanceIds],
    currentTurnIndex: 0,
    round: 1
  };
}

/** Restituisce il partecipante a cui spetta il turno corrente. */
export function getCurrentEncounterTurn(encounter: CombatEncounter): EncounterParticipant | undefined {
  if (encounter.status !== "active" || !encounter.turnOrder || encounter.currentTurnIndex === undefined) {
    return undefined;
  }
  const currentId = encounter.turnOrder[encounter.currentTurnIndex];
  return encounter.participants.find((participant) => participant.instanceId === currentId && participant.status === "present");
}

/** Avanza al prossimo partecipante ancora presente e incrementa il round al cambio ciclo. */
export function advanceEncounterTurn(encounter: CombatEncounter): CombatEncounter {
  if (encounter.status !== "active" || !encounter.turnOrder || encounter.currentTurnIndex === undefined) {
    throw new EncounterValidationError("L'incontro non dispone di un ordine turni attivo.");
  }
  const order = encounter.turnOrder;
  if (order.length === 0) throw new EncounterValidationError("L'ordine dei turni è vuoto.");
  let nextIndex = encounter.currentTurnIndex;
  let wrapped = false;
  for (let checked = 0; checked < order.length; checked += 1) {
    nextIndex += 1;
    if (nextIndex >= order.length) {
      nextIndex = 0;
      wrapped = true;
    }
    const candidate = encounter.participants.find(
      (participant) => participant.instanceId === order[nextIndex] && participant.status === "present"
    );
    if (candidate) {
      return {
        ...structuredClone(encounter),
        currentTurnIndex: nextIndex,
        round: (encounter.round ?? 1) + (wrapped ? 1 : 0),
        participants: encounter.participants.map((participant) => {
          if (!participant.combat || !wrapped) return participant;
          const nextRound = (encounter.round ?? 1) + 1;
          return {
            ...participant,
            combat: {
              ...participant.combat,
              statusEffects: participant.combat.statusEffects.filter((effect) => effect.expiresAtRound >= nextRound)
            }
          };
        })
      };
    }
  }
  throw new EncounterValidationError("Non ci sono partecipanti disponibili per il prossimo turno.");
}

/**
 * Registra la dichiarazione di un'azione per il partecipante del turno corrente.
 * Questa fase non applica danni o effetti: registra l'intento e consuma il turno.
 */
export function recordEncounterAction(
  encounter: CombatEncounter,
  input: {
    actorInstanceId: string;
    kind: CombatActionKind;
    actionId?: string;
    targetInstanceId?: string;
  }
): CombatEncounter {
  if (encounter.status !== "active") {
    throw new EncounterValidationError("Le azioni sono ammesse soltanto durante un incontro attivo.");
  }
  const current = getCurrentEncounterTurn(encounter);
  if (!current || current.instanceId !== input.actorInstanceId) {
    throw new EncounterValidationError("Può agire soltanto il partecipante a cui spetta il turno.");
  }
  if (!["attack", "ability", "item", "defend", "escape", "pass"].includes(input.kind)) {
    throw new EncounterValidationError("Tipo di azione non valido.");
  }
  if ((input.kind === "ability" || input.kind === "item") && (!input.actionId || !input.actionId.trim())) {
    throw new EncounterValidationError("Questa azione richiede un identificativo.");
  }
  if (input.targetInstanceId) {
    const target = encounter.participants.find((participant) =>
      participant.instanceId === input.targetInstanceId && participant.status === "present"
    );
    if (!target) throw new EncounterValidationError("Il bersaglio non è presente nell'incontro.");
  }
  const log = encounter.actionLog ?? [];
  const record: CombatActionRecord = {
    sequence: log.length + 1,
    round: encounter.round ?? 1,
    actorInstanceId: input.actorInstanceId,
    kind: input.kind,
    ...(input.actionId ? { actionId: input.actionId } : {}),
    ...(input.targetInstanceId ? { targetInstanceId: input.targetInstanceId } : {})
  };
  const advanced = advanceEncounterTurn(encounter);
  return { ...advanced, actionLog: [...structuredClone(log), record] };
}


/**
 * Risolve un attacco usando il danno finale già determinato dal chiamante.
 * Registra l'azione, applica il danno e avanza il turno in modo atomico.
 */
export function resolveCombatAttack(
  encounter: CombatEncounter,
  actorInstanceId: string,
  targetInstanceId: string,
  finalDamage: number
): CombatEncounter {
  if (encounter.status !== "active") {
    throw new EncounterValidationError("L'attacco può essere risolto soltanto durante un incontro attivo.");
  }
  const actor = getCurrentEncounterTurn(encounter);
  if (!actor || actor.instanceId !== actorInstanceId) {
    throw new EncounterValidationError("L'attacco deve essere eseguito dal partecipante del turno corrente.");
  }
  const target = encounter.participants.find(
    (participant) => participant.instanceId === targetInstanceId && participant.status === "present"
  );
  if (!target || target.side === actor.side) {
    throw new EncounterValidationError("Il bersaglio deve essere un avversario presente.");
  }
  if (!target.combat) {
    throw new EncounterValidationError("Il bersaglio non possiede un profilo combattimento.");
  }
  if (!Number.isInteger(finalDamage) || finalDamage < 0) {
    throw new EncounterValidationError("Il danno finale deve essere un intero non negativo.");
  }
  // Registra l'attacco mentre il bersaglio è ancora presente, poi applica
  // il danno: un colpo letale deve poter essere registrato prima di sconfiggere il bersaglio.
  const recorded = recordEncounterAction(encounter, {
    actorInstanceId,
    kind: "attack",
    targetInstanceId
  });
  return applyCombatDamage(recorded, targetInstanceId, finalDamage);
}


/**
 * Formula base della demo: attacco effettivo meno difesa effettiva.
 * Il danno minimo è 1 per evitare attacchi validi senza alcun effetto.
 * I futuri modificatori, armature e resistenze potranno evolvere questa regola.
 */
export function calculateCombatDamage(
  encounter: CombatEncounter,
  actorInstanceId: string,
  targetInstanceId: string
): number {
  const actor = encounter.participants.find((entry) => entry.instanceId === actorInstanceId);
  const target = encounter.participants.find((entry) => entry.instanceId === targetInstanceId);
  if (!actor?.combat) {
    throw new EncounterValidationError("L'attaccante non possiede un profilo combattimento.");
  }
  if (!target?.combat || target.status !== "present") {
    throw new EncounterValidationError("Il bersaglio non è presente o non possiede un profilo combattimento.");
  }
  return Math.max(1, actor.combat.attack - getEffectiveCombatDefense(encounter, targetInstanceId));
}

/**
 * Risolve un attacco applicando la formula del motore, registrando l'azione
 * e avanzando il turno in modo atomico.
 */
export function resolveCombatAttackUsingStats(
  encounter: CombatEncounter,
  actorInstanceId: string,
  targetInstanceId: string
): CombatEncounter {
  if (encounter.status !== "active") {
    throw new EncounterValidationError("L'attacco può essere risolto soltanto durante un incontro attivo.");
  }
  const actor = getCurrentEncounterTurn(encounter);
  if (!actor || actor.instanceId !== actorInstanceId) {
    throw new EncounterValidationError("L'attacco deve essere eseguito dal partecipante del turno corrente.");
  }
  const target = encounter.participants.find(
    (participant) => participant.instanceId === targetInstanceId && participant.status === "present"
  );
  if (!target || target.side === actor.side) {
    throw new EncounterValidationError("Il bersaglio deve essere un avversario presente.");
  }
  const damage = calculateCombatDamage(encounter, actorInstanceId, targetInstanceId);
  return resolveCombatAttack(encounter, actorInstanceId, targetInstanceId, damage);
}

/** Conclude esplicitamente un incontro; non deduce automaticamente vittoria o sconfitta. */
export function finishEncounter(
  encounter: CombatEncounter,
  outcome: EncounterOutcome
): CombatEncounter {
  if (encounter.status !== "active") {
    throw new EncounterValidationError("È possibile concludere soltanto un incontro attivo.");
  }
  if (outcome !== "victory" && outcome !== "defeat" && outcome !== "escaped") {
    throw new EncounterValidationError("Esito incontro non valido.");
  }
  return { ...structuredClone(encounter), status: "finished", outcome };
}
