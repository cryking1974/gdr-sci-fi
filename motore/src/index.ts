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
