import type { JsonObject, JsonPrimitive, JsonValue } from "./game-state.js";
import type { Character } from "./character.js";
import { checkCompetencyRequirements, type CompetencyRequirement } from "./competency-checks.js";

/**
 * Definizioni di interazione indipendenti da scenario e interfaccia.
 * I contenuti dichiarano condizioni ed effetti; il motore li valuta.
 */
export interface InteractionCondition {
  type: "state-equals" | "state-exists" | "state-missing";
  key: string;
  value?: JsonPrimitive;
}

export type InteractionEffect =
  | { type: "set-state"; key: string; value: JsonValue }
  | { type: "delete-state"; key: string };

export interface InteractionActionDefinition {
  id: string;
  label: string;
  response: string;
  conditions?: InteractionCondition[];
  effects?: InteractionEffect[];
  /** Requisiti di competenza dichiarati da questa specifica azione. */
  competencyRequirements?: CompetencyRequirement[];
}

export interface InteractionDefinition {
  id: string;
  targetId: string;
  title: string;
  actions: InteractionActionDefinition[];
}

export interface InteractionOption {
  id: string;
  label: string;
  available: boolean;
}

export interface InteractionExecution {
  actionId: string;
  response: string;
  worldState: JsonObject;
}

export class InteractionUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InteractionUnavailableError";
  }
}

function matchesCondition(state: JsonObject, condition: InteractionCondition): boolean {
  const exists = Object.prototype.hasOwnProperty.call(state, condition.key);
  if (condition.type === "state-exists") return exists;
  if (condition.type === "state-missing") return !exists;
  return exists && state[condition.key] === condition.value;
}

function isAvailable(action: InteractionActionDefinition, state: JsonObject, character?: Character): boolean {
  if (!(action.conditions ?? []).every((condition) => matchesCondition(state, condition))) return false;
  if (!action.competencyRequirements?.length) return true;
  return character !== undefined && checkCompetencyRequirements(character, action.competencyRequirements).allowed;
}

/** Restituisce le opzioni dichiarate dal contenuto e indica quali sono disponibili. */
export function getInteractionOptions(
  definition: InteractionDefinition,
  worldState: JsonObject,
  character?: Character
): InteractionOption[] {
  return definition.actions.map((action) => ({
    id: action.id,
    label: action.label,
    available: isAvailable(action, worldState, character)
  }));
}

/**
 * Esegue un'azione disponibile applicandone gli effetti in modo immutabile.
 * Lo stato è locale alla singola Run: il modulo non accede a storage o UI.
 */
export function executeInteractionAction(
  definition: InteractionDefinition,
  actionId: string,
  worldState: JsonObject,
  character?: Character
): InteractionExecution {
  const action = definition.actions.find((entry) => entry.id === actionId);
  if (!action) {
    throw new InteractionUnavailableError(`Azione non trovata: ${actionId}.`);
  }
  if (!isAvailable(action, worldState, character)) {
    throw new InteractionUnavailableError(`Azione non disponibile: ${actionId}.`);
  }

  const nextState: JsonObject = structuredClone(worldState);
  for (const effect of action.effects ?? []) {
    if (effect.type === "set-state") {
      nextState[effect.key] = structuredClone(effect.value);
    } else {
      delete nextState[effect.key];
    }
  }

  return {
    actionId,
    response: action.response,
    worldState: nextState
  };
}
