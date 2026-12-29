export {
  ATTRIBUTE_KEYS, CHARACTER_CREATION_RULES, CharacterValidationError, addSkill,
  createCharacter, createCharacterFromAllocation, deserializeCharacter, serializeCharacter,
  updateAttribute, validateCharacterAllocation
} from "./character.js";
export type {
  AttributeKey, Attributes, Character, CharacterSkill, CharacterSpecialization,
  CreateCharacterInput, SkillKind
} from "./character.js";

export {
  GameStateValidationError, createGameState, awardExperienceToCharacter,
  acquireCharacterCompetency, increaseCharacterCompetencyRank, increaseCharacterAttribute,
  closeRun, findRun, startRun, updateRunSnapshot, updateRunPosition,
  deserializeGameState, serializeGameState
} from "./game-state.js";
export type {
  AdventureDefinition, CardinalDirection, MapPosition, CharacterProgression, GameRun,
  GameState, InventoryItem, ItemTransferPolicy, JsonObject, JsonPrimitive, JsonValue,
  PersistentCharacter, PlayerProfile, RunStatus, StartRunInput, RunSnapshotInput
} from "./game-state.js";
export { acquireCharacterSpecialization } from "./specializations.js";

export { moveRun, turnRun } from "./movement.js";
export type { GridCell, GridMap, MovementDirection, MovementResult, TurnDirection } from "./movement.js";
export { COMPETENCY_CATALOG } from "./competencies.js";
export type { CompetencyDefinition } from "./competencies.js";

export {
  executeInteractionAction, getInteractionOptions, InteractionUnavailableError
} from "./interactions.js";
export type {
  InteractionActionDefinition, InteractionCondition, InteractionDefinition,
  InteractionEffect, InteractionExecution, InteractionOption
} from "./interactions.js";

export { closeDoor, getDoorStatus, openAutomaticDoor, openDoorFromDevice, useDoorKey, DoorUnavailableError } from "./doors.js";
export type { DoorDefinition, DoorKind, DoorOperationResult, DoorStatus } from "./doors.js";

export {
  CatalogValidationError, createCatalogRegistry, createInventoryItem,
  findCatalogCreature, findCatalogItem
} from "./catalog.js";
export type { CatalogRegistry, CreatureDefinition, ItemDefinition } from "./catalog.js";

export {
  createEncounter, finishEncounter, startEncounter, updateEncounterParticipant,
  EncounterValidationError, advanceEncounterTurn, getCurrentEncounterTurn,
  setEncounterTurnOrder, recordEncounterAction, setCombatantHealth, applyCombatDamage,
  resolveCombatAttack, getEffectiveCombatDefense, calculateCombatDamage,
  resolveCombatAttackUsingStats
} from "./encounters.js";
export type {
  CombatantKind, CombatantSide, CombatantStatus, CombatEncounter, EncounterOutcome,
  EncounterParticipant, EncounterParticipantInput, EncounterStatus, CombatActionKind,
  CombatActionRecord, CombatProfile, CombatRuntime, CombatStatusEffect
} from "./encounters.js";
export { AbilityValidationError, resolveCombatAbility } from "./abilities.js";
export type { AbilityDefinition, AbilityEffect, AbilityTargetMode } from "./abilities.js";
export { resolveEnemyCombatTurn } from "./enemy-ai.js";

export {
  PROGRESSION_RULES, awardCharacterExperience, getCharacterLevelFromExperience,
  getExperienceToNextLevel, getTotalExperienceForLevel
} from "./progression.js";
export type { ExperienceAwardResult } from "./progression.js";

export {
  GROWTH_RULES, acquireCompetency, acquireCompetencySpecialization, addGrowthRewards,
  calculateGrowthPointReward, increaseAttribute, increaseCompetencyRank, validateGrowthWallet
} from "./growth.js";
export type { GrowthPointReward, GrowthWallet } from "./growth.js";

export { checkCompetencyRequirements } from "./competency-checks.js";
export type { CompetencyRequirement, CompetencyRequirementResult } from "./competency-checks.js";
\nexport { resolveSkillCheck, SkillCheckValidationError } from "./skill-checks.js";\nexport type { SkillCheckDefinition, SkillCheckResult } from "./skill-checks.js";\n