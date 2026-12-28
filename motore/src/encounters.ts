import type { CatalogRegistry } from "./catalog.js";
import { findCatalogCreature } from "./catalog.js";

export type EncounterStatus = "prepared" | "active" | "finished";
export type EncounterOutcome = "victory" | "defeat" | "escaped";
export type CombatantKind = "character" | "creature";
export type CombatantSide = "party" | "opponent";
export type CombatantStatus = "present" | "defeated" | "withdrawn";

export interface EncounterParticipantInput {
  instanceId: string;
  kind: CombatantKind;
  definitionId: string;
  side: CombatantSide;
}

export interface EncounterParticipant extends EncounterParticipantInput {
  status: CombatantStatus;
}

export interface CombatEncounter {
  schemaVersion: 1;
  id: string;
  status: EncounterStatus;
  outcome?: EncounterOutcome;
  participants: EncounterParticipant[];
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
