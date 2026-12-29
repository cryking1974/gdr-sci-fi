export {
  ATTRIBUTE_KEYS,
  CHARACTER_CREATION_RULES,
  CharacterValidationError,
  addSkill,
  createCharacter,
  createCharacterFromAllocation,
  deserializeCharacter,
  serializeCharacter,
  updateAttribute,
  validateCharacterAllocation
} from "./character.js";

export type {
  AttributeKey,
  Attributes,
  Character,
  CharacterSkill,
  CreateCharacterInput,
  SkillKind
} from "./character.js";

// API pubblica del Game State e del ciclo di vita delle Run.
export {
  GameStateValidationError,
  createGameState,
  awardExperienceToCharacter,
  acquireCharacterCompetency,
  increaseCharacterCompetencyRank,
  increaseCharacterAttribute,
  closeRun,
  findRun,
  startRun,
  updateRunSnapshot,
  updateRunPosition,
  deserializeGameState,
  serializeGameState
} from "./game-state.js";

export type {
  AdventureDefinition,
  CardinalDirection,
  MapPosition,
  CharacterProgression,
  GameRun,
  GameState,
  InventoryItem,
  ItemTransferPolicy,
  JsonObject,
  JsonPrimitive,
  JsonValue,
  PersistentCharacter,
  PlayerProfile,
  RunStatus,
  StartRunInput,
  RunSnapshotInput
} from "./game-state.js";

export { moveRun, turnRun } from "./movement.js";
export type { GridCell, GridMap, MovementDirection, MovementResult, TurnDirection } from "./movement.js";

export { COMPETENCY_CATALOG } from "./competencies.js";
export type { CompetencyDefinition } from "./competencies.js";


// API generica per interazioni, condizioni ed effetti sullo stato della Run.
export {
  executeInteractionAction,
  getInteractionOptions,
  InteractionUnavailableError
} from "./interactions.js";
export type {
  InteractionActionDefinition,
  InteractionCondition,
  InteractionDefinition,
  InteractionEffect,
  InteractionExecution,
  InteractionOption
} from "./interactions.js";

// API generica per porte automatiche, a chiave e comandate da congegni.
export { closeDoor, getDoorStatus, openAutomaticDoor, openDoorFromDevice, useDoorKey, DoorUnavailableError } from "./doors.js";
export type { DoorDefinition, DoorKind, DoorOperationResult, DoorStatus } from "./doors.js";

 
// Catalogo centrale: definizioni condivise e istanze collegate agli inventari.
export {
  CatalogValidationError,
  createCatalogRegistry,
  createInventoryItem,
  findCatalogCreature,
  findCatalogItem
} from "./catalog.js";
export type { CatalogRegistry, CreatureDefinition, ItemDefinition } from "./catalog.js";

 
// Modello runtime degli incontri, separato dalle definizioni statiche del catalogo.
export {
  createEncounter,
  finishEncounter,
  startEncounter,
  updateEncounterParticipant,
  EncounterValidationError
} from "./encounters.js";
export type {
  CombatantKind,
  CombatantSide,
  CombatantStatus,
  CombatEncounter,
  EncounterOutcome,
  EncounterParticipant,
  EncounterParticipantInput,
  EncounterStatus
} from "./encounters.js";

 
// Ciclo dei turni con ordine esplicito; l'iniziativa resta indipendente.
export { advanceEncounterTurn, getCurrentEncounterTurn, setEncounterTurnOrder } from "./encounters.js";

 
// Dichiarazione e registrazione delle azioni nel turno corrente.
export { recordEncounterAction } from "./encounters.js";
export type { CombatActionKind, CombatActionRecord } from "./encounters.js";

 
// Profili espliciti e snapshot runtime dei combattenti.
export { setCombatantHealth } from "./encounters.js";
export type { CombatProfile, CombatRuntime } from "./encounters.js";

 
// Applicazione del danno finale allo stato runtime.
export { applyCombatDamage } from "./encounters.js";

 
// Risoluzione atomica di un attacco con danno finale fornito dal chiamante.
export { resolveCombatAttack } from "./encounters.js";

 
// Abilità di combattimento con bersagli ed effetti dichiarativi.
export { AbilityValidationError, resolveCombatAbility } from "./abilities.js";
export type { AbilityDefinition, AbilityEffect, AbilityTargetMode } from "./abilities.js";

 
// Effetti di stato temporanei dei combattenti.
export type { CombatStatusEffect } from "./encounters.js";

export { getEffectiveCombatDefense } from "./encounters.js";

 
// Calcolo centralizzato del danno e risoluzione degli attacchi tramite statistiche.
export { calculateCombatDamage, resolveCombatAttackUsingStats } from "./encounters.js";

 
// IA deterministica iniziale per la selezione del bersaglio e l'azione nemica.
export { resolveEnemyCombatTurn } from "./enemy-ai.js";

// Progressione persistente basata su XP cumulativa, senza livello massimo teorico.
export { PROGRESSION_RULES, awardCharacterExperience, getCharacterLevelFromExperience, getExperienceToNextLevel, getTotalExperienceForLevel } from "./progression.js";
export type { ExperienceAwardResult } from "./progression.js";


// Budget di crescita, acquisizione competenze e aumento attributi.
export {
  GROWTH_RULES,
  acquireCompetency,
  addGrowthRewards,
  calculateGrowthPointReward,
  increaseAttribute,
  increaseCompetencyRank,
  validateGrowthWallet
} from "./growth.js";
export type { GrowthPointReward, GrowthWallet } from "./growth.js";
