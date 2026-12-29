import type { JsonObject, JsonPrimitive, JsonValue } from "./game-state.js";
import type { Character } from "./character.js";
import { checkCompetencyRequirements, type CompetencyRequirement } from "./competency-checks.js";
import { resolveSkillCheck, type SkillCheckDefinition, type SkillCheckResult } from "./skill-checks.js";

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
  /** Prova opzionale con esiti ed effetti distinti dichiarati dal contenuto. */
  skillCheck?: {
    definition: Omit<SkillCheckDefinition, "id">;
    successResponse?: string;
    failureResponse?: string;
    successEffects?: InteractionEffect[];
    failureEffects?: InteractionEffect[];
  };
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
  skillCheck?: SkillCheckResult;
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
  if (action.competencyRequirements?.length) {
    if (!character || !checkCompetencyRequirements(character, action.competencyRequirements).allowed) return false;
  }
  const checkCompetency = action.skillCheck?.definition.competency;
  if (checkCompetency) {
    if (!character) return false;
    const requirements: CompetencyRequirement[] = [{
      catalogId: checkCompetency.catalogId,
      minimumLevel: checkCompetency.minimumLevel ?? 1,
      ...(checkCompetency.specializationCatalogId
        ? { specializationCatalogId: checkCompetency.specializationCatalogId }
        : {})
    }];
    if (!checkCompetencyRequirements(character, requirements).allowed) return false;
    const skill = character.skills.find(
      (entry) => entry.kind === "competency" && entry.catalogId === checkCompetency.catalogId
    );
    const level = skill?.level ?? 1;
    if (!Number.isInteger(checkCompetency.bonusByLevel[level])) return false;
  }
  return true;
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
  character?: Character,
  checkInput?: { roll: number; attributeModifier: number }
): InteractionExecution {
  const action = definition.actions.find((entry) => entry.id === actionId);
  if (!action) {
    throw new InteractionUnavailableError(`Azione non trovata: ${actionId}.`);
  }
  if (!isAvailable(action, worldState, character)) {
    throw new InteractionUnavailableError(`Azione non disponibile: ${actionId}.`);
  }

  let skillCheck: SkillCheckResult | undefined;
  let response = action.response;
  let effects = action.effects ?? [];
  if (action.skillCheck) {
    if (!character) throw new InteractionUnavailableError("La prova richiede un personaggio.");
    if (!checkInput) throw new InteractionUnavailableError("La prova richiede il tiro e il modificatore attributo.");
    skillCheck = resolveSkillCheck(character, { ...action.skillCheck.definition, id: action.id }, checkInput.roll, checkInput.attributeModifier);
    response = skillCheck.success
      ? action.skillCheck.successResponse ?? action.response
      : action.skillCheck.failureResponse ?? "La prova è fallita.";
    effects = skillCheck.success
      ? action.skillCheck.successEffects ?? []
      : action.skillCheck.failureEffects ?? [];
  }

  const nextState: JsonObject = structuredClone(worldState);
  for (const effect of effects) {
    if (effect.type === "set-state") {
      nextState[effect.key] = structuredClone(effect.value);
    } else {
      delete nextState[effect.key];
    }
  }

  return {
    actionId,
    response,
    worldState: nextState,
    ...(skillCheck ? { skillCheck } : {})
  };
}
