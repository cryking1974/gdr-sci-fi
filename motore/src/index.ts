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

export { COMPETENCY_CATALOG, getSuggestedCompetencies } from "./competencies.js";
export type { CompetencyDefinition } from "./competencies.js";
