/**
 * Modello iniziale del personaggio.
 * Le regole di creazione e progressione restano parametri del prototipo.
 */
export const ATTRIBUTE_KEYS = ["forza", "destrezza", "costituzione", "intelligenza", "saggezza", "carisma"] as const;
export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number];
export type Attributes = Record<AttributeKey, number>;

export const CHARACTER_CREATION_RULES = {
  totalPoints: 64, startingPerAttribute: 7, minimumPerAttribute: 1,
  maximumAtCreation: 18, minimumInitialCompetencies: 1, maximumInitialCompetencies: 1
} as const;

export type SkillKind = "ability" | "competency";

export interface CharacterSpecialization {
  id: string;
  name: string;
  catalogId: string;
}

export interface CharacterSkill {
  id: string;
  name: string;
  kind: SkillKind;
  /** Attributo guida legacy, mantenuto solo per compatibilità con vecchi salvataggi. */
  governingAttribute?: AttributeKey;
  catalogId?: string;
  origin?: "starting" | "acquired";
  initialType?: "native" | "alternative";
  level?: number;
  bonus?: number;
  /** Specializzazioni scelte: non applicano bonus automatici finché non definiti dal catalogo. */
  specializations?: CharacterSpecialization[];
}

export interface Character {
  schemaVersion: 1;
  id: string;
  name: string;
  sex?: string;
  gender?: string;
  background?: string;
  backgroundReward?: string;
  attributes: Attributes;
  skills: CharacterSkill[];
}

export interface CreateCharacterInput {
  id: string; name: string; sex?: string; gender?: string;
  background?: string; backgroundReward?: string;
  attributes: Attributes; skills?: CharacterSkill[];
}

export class CharacterValidationError extends Error {
  constructor(message: string) { super(message); this.name = "CharacterValidationError"; }
}

function requireText(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new CharacterValidationError(`${field} deve essere una stringa non vuota.`);
  }
}
function isAttributeKey(value: unknown): value is AttributeKey {
  return typeof value === "string" && (ATTRIBUTE_KEYS as readonly string[]).includes(value);
}
function validateAttributes(value: unknown): asserts value is Attributes {
  if (typeof value !== "object" || value === null) throw new CharacterValidationError("Gli attributi devono essere un oggetto.");
  const attributes = value as Record<string, unknown>;
  for (const key of ATTRIBUTE_KEYS) {
    if (typeof attributes[key] !== "number" || !Number.isFinite(attributes[key])) {
      throw new CharacterValidationError(`L'attributo ${key} deve avere un valore numerico finito.`);
    }
  }
}

export function validateCharacterAllocation(attributes: Attributes): void {
  validateAttributes(attributes);
  const values = ATTRIBUTE_KEYS.map((key) => attributes[key]);
  if (values.some((value) => !Number.isInteger(value))) throw new CharacterValidationError("I punti attributo devono essere numeri interi.");
  if (values.some((value) => value < CHARACTER_CREATION_RULES.minimumPerAttribute)) {
    throw new CharacterValidationError(`Ogni attributo deve avere almeno ${CHARACTER_CREATION_RULES.minimumPerAttribute} punti.`);
  }
  if (values.some((value) => value > CHARACTER_CREATION_RULES.maximumAtCreation)) {
    throw new CharacterValidationError(`In creazione nessun attributo può superare ${CHARACTER_CREATION_RULES.maximumAtCreation} punti.`);
  }
  const total = values.reduce((sum, value) => sum + value, 0);
  if (total !== CHARACTER_CREATION_RULES.totalPoints) {
    throw new CharacterValidationError(`Devi distribuire esattamente ${CHARACTER_CREATION_RULES.totalPoints} punti (attualmente ${total}).`);
  }
}

function validateSkills(value: unknown): asserts value is CharacterSkill[] {
  if (!Array.isArray(value)) throw new CharacterValidationError("Abilità e competenze devono essere una lista.");
  const ids = new Set<string>();
  for (const skill of value) {
    if (typeof skill !== "object" || skill === null) throw new CharacterValidationError("Ogni abilità o competenza deve essere un oggetto valido.");
    const candidate = skill as Record<string, unknown>;
    requireText(candidate.id, "L'identificativo dell'abilità");
    requireText(candidate.name, "Il nome dell'abilità");
    if (ids.has(candidate.id)) throw new CharacterValidationError(`Identificativo abilità duplicato: ${candidate.id}.`);
    ids.add(candidate.id);
    if (candidate.kind !== "ability" && candidate.kind !== "competency") throw new CharacterValidationError("Il tipo deve essere ability oppure competency.");
    if (candidate.governingAttribute !== undefined && !isAttributeKey(candidate.governingAttribute)) {
      throw new CharacterValidationError("L'attributo guida legacy indicato non è valido.");
    }
    if (candidate.catalogId !== undefined) requireText(candidate.catalogId, "Identificativo competenza");
    if (candidate.origin !== undefined && candidate.origin !== "starting" && candidate.origin !== "acquired") {
      throw new CharacterValidationError("La provenienza della competenza non è valida.");
    }
    if (candidate.initialType !== undefined && candidate.initialType !== "native" && candidate.initialType !== "alternative") {
      throw new CharacterValidationError("Il tipo di competenza iniziale non è valido.");
    }
    if (candidate.level !== undefined && (typeof candidate.level !== "number" || !Number.isInteger(candidate.level) || candidate.level < 1)) {
      throw new CharacterValidationError("Il livello della competenza deve essere un intero positivo.");
    }
    if (candidate.bonus !== undefined && (typeof candidate.bonus !== "number" || !Number.isInteger(candidate.bonus))) {
      throw new CharacterValidationError("Il bonus della competenza deve essere un numero intero.");
    }
    if (candidate.specializations !== undefined) {
      if (!Array.isArray(candidate.specializations)) throw new CharacterValidationError("Le specializzazioni devono essere una lista.");
      const specializationIds = new Set<string>();
      for (const specialization of candidate.specializations) {
        if (typeof specialization !== "object" || specialization === null) throw new CharacterValidationError("Specializzazione non valida.");
        const item = specialization as Record<string, unknown>;
        requireText(item.id, "ID specializzazione");
        requireText(item.name, "Nome specializzazione");
        requireText(item.catalogId, "Catalog ID specializzazione");
        if (specializationIds.has(item.catalogId)) throw new CharacterValidationError("Specializzazione duplicata.");
        specializationIds.add(item.catalogId);
      }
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
    schemaVersion: 1, id: input.id.trim(), name: input.name.trim(),
    ...(input.sex ? { sex: input.sex.trim() } : {}),
    ...(input.gender ? { gender: input.gender.trim() } : {}),
    ...(input.background ? { background: input.background.trim() } : {}),
    ...(input.backgroundReward ? { backgroundReward: input.backgroundReward.trim() } : {}),
    attributes: { ...input.attributes },
    skills: skills.map((skill) => ({ ...skill, ...(skill.specializations ? { specializations: skill.specializations.map((item) => ({ ...item })) } : {}) }))
  };
}

export function createCharacterFromAllocation(input: Omit<CreateCharacterInput, "attributes"> & { attributes: Attributes }): Character {
  validateCharacterAllocation(input.attributes);
  const initialSkills = input.skills ?? [];
  if (initialSkills.length < CHARACTER_CREATION_RULES.minimumInitialCompetencies ||
      initialSkills.length > CHARACTER_CREATION_RULES.maximumInitialCompetencies) {
    throw new CharacterValidationError(`Alla creazione scegli da ${CHARACTER_CREATION_RULES.minimumInitialCompetencies} a ${CHARACTER_CREATION_RULES.maximumInitialCompetencies} competenze.`);
  }
  if (initialSkills.some((skill) => skill.kind !== "competency")) throw new CharacterValidationError("Le scelte iniziali devono essere competenze.");
  return createCharacter(input);
}

export function updateAttribute(character: Character, attribute: AttributeKey, value: number): Character {
  if (!Number.isFinite(value) || value < 0) throw new CharacterValidationError("Il valore dell'attributo deve essere un numero finito non negativo.");
  return { ...character, attributes: { ...character.attributes, [attribute]: value } };
}

export function addSkill(character: Character, skill: CharacterSkill): Character {
  if (skill.catalogId && character.skills.some((entry) => entry.catalogId === skill.catalogId)) {
    throw new CharacterValidationError("Competenza già presente nella scheda.");
  }
  const nextSkills = [...character.skills, skill];
  validateSkills(nextSkills);
  return { ...character, skills: nextSkills.map((entry) => ({ ...entry })) };
}

export function serializeCharacter(character: Character): string {
  return JSON.stringify(createCharacter(character));
}
export function deserializeCharacter(serialized: string): Character {
  let parsed: unknown;
  try { parsed = JSON.parse(serialized); }
  catch { throw new CharacterValidationError("Il salvataggio non contiene JSON valido."); }
  if (typeof parsed !== "object" || parsed === null) throw new CharacterValidationError("Il salvataggio del personaggio non è valido.");
  const candidate = parsed as Record<string, unknown>;
  if (candidate.schemaVersion !== 1) throw new CharacterValidationError("Versione del salvataggio non supportata.");
  return createCharacter({
    id: candidate.id as string, name: candidate.name as string,
    sex: typeof candidate.sex === "string" ? candidate.sex : undefined,
    gender: typeof candidate.gender === "string" ? candidate.gender : undefined,
    background: typeof candidate.background === "string" ? candidate.background : undefined,
    backgroundReward: typeof candidate.backgroundReward === "string" ? candidate.backgroundReward : undefined,
    attributes: candidate.attributes as Attributes, skills: candidate.skills as CharacterSkill[]
  });
}
