/**
 * Modello iniziale del personaggio.
 *
 * Non contiene formule, limiti, valori predefiniti o bilanciamento:
 * questi aspetti devono essere decisi dal Game Designer.
 */

export const ATTRIBUTE_KEYS = [
  "forza",
  "destrezza",
  "costituzione",
  "intelligenza",
  "saggezza",
  "carisma"
] as const;

export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number];

export type Attributes = Record<AttributeKey, number>;

export type SkillKind = "ability" | "competency";

export interface CharacterSkill {
  id: string;
  name: string;
  kind: SkillKind;
  governingAttribute: AttributeKey;
}

export interface Character {
  schemaVersion: 1;
  id: string;
  name: string;
  attributes: Attributes;
  skills: CharacterSkill[];
}

export interface CreateCharacterInput {
  id: string;
  name: string;
  attributes: Attributes;
  skills?: CharacterSkill[];
}

export class CharacterValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CharacterValidationError";
  }
}

function requireText(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new CharacterValidationError(`${field} deve essere una stringa non vuota.`);
  }
}

function isAttributeKey(value: unknown): value is AttributeKey {
  return typeof value === "string" &&
    (ATTRIBUTE_KEYS as readonly string[]).includes(value);
}

function validateAttributes(value: unknown): asserts value is Attributes {
  if (typeof value !== "object" || value === null) {
    throw new CharacterValidationError("Gli attributi devono essere un oggetto.");
  }

  const attributes = value as Record<string, unknown>;
  for (const key of ATTRIBUTE_KEYS) {
    if (typeof attributes[key] !== "number" || !Number.isFinite(attributes[key])) {
      throw new CharacterValidationError(`L'attributo ${key} deve avere un valore numerico finito.`);
    }
  }
}

function validateSkills(value: unknown): asserts value is CharacterSkill[] {
  if (!Array.isArray(value)) {
    throw new CharacterValidationError("Abilità e competenze devono essere una lista.");
  }

  const ids = new Set<string>();
  for (const skill of value) {
    if (typeof skill !== "object" || skill === null) {
      throw new CharacterValidationError("Ogni abilità o competenza deve essere un oggetto valido.");
    }

    const candidate = skill as Record<string, unknown>;
    requireText(candidate.id, "L'identificativo dell'abilità");
    requireText(candidate.name, "Il nome dell'abilità");

    if (ids.has(candidate.id)) {
      throw new CharacterValidationError(`Identificativo abilità duplicato: ${candidate.id}.`);
    }
    ids.add(candidate.id);

    if (candidate.kind !== "ability" && candidate.kind !== "competency") {
      throw new CharacterValidationError("Il tipo deve essere ability oppure competency.");
    }

    if (!isAttributeKey(candidate.governingAttribute)) {
      throw new CharacterValidationError("L'attributo principale indicato non è valido.");
    }
  }
}

export function createCharacter(input: CreateCharacterInput): Character {
  requireText(input.id, "L'identificativo del personaggio");
  requireText(input.name, "Il nome del personaggio");
  validateAttributes(input.attributes);

  const skills = input.skills ?? [];
  validateSkills(skills);

  return {
    schemaVersion: 1,
    id: input.id.trim(),
    name: input.name.trim(),
    attributes: { ...input.attributes },
    skills: skills.map((skill) => ({ ...skill }))
  };
}

export function updateAttribute(
  character: Character,
  attribute: AttributeKey,
  value: number
): Character {
  if (!Number.isFinite(value)) {
    throw new CharacterValidationError("Il valore dell'attributo deve essere numerico e finito.");
  }

  return {
    ...character,
    attributes: {
      ...character.attributes,
      [attribute]: value
    }
  };
}

export function addSkill(character: Character, skill: CharacterSkill): Character {
  const nextSkills = [...character.skills, skill];
  validateSkills(nextSkills);

  return {
    ...character,
    skills: nextSkills.map((entry) => ({ ...entry }))
  };
}

/** Serializzazione JSON versionata, indipendente dalla piattaforma. */
export function serializeCharacter(character: Character): string {
  // Ricrea e valida il modello prima di esportarlo.
  const validated = createCharacter(character);
  return JSON.stringify(validated);
}

/** Ripristina un personaggio da JSON e rifiuta dati malformati o non supportati. */
export function deserializeCharacter(serialized: string): Character {
  let parsed: unknown;

  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new CharacterValidationError("Il salvataggio non contiene JSON valido.");
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new CharacterValidationError("Il salvataggio del personaggio non è valido.");
  }

  const candidate = parsed as Record<string, unknown>;
  if (candidate.schemaVersion !== 1) {
    throw new CharacterValidationError("Versione del salvataggio non supportata.");
  }

  return createCharacter({
    id: candidate.id as string,
    name: candidate.name as string,
    attributes: candidate.attributes as Attributes,
    skills: candidate.skills as CharacterSkill[]
  });
}
