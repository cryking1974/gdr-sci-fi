/**
 * CORE 0.1 - modello centrale dello stato di gioco.
 * API pure: le funzioni restituiscono nuovi stati e non mutano l'input.
 *
 * La posizione usa coordinate di griglia e orientamento cardinale.
 * Questo modulo definisce strutture e validazioni, non regole di progressione,
 * trasferimento, economia o simulazione del mondo.
 */

import { createCharacter, type Character } from "./character.js";
import { awardCharacterExperience } from "./progression.js";
import { acquireCompetency, addGrowthRewards, calculateGrowthPointReward, increaseAttribute, increaseCompetencyRank, type GrowthWallet } from "./growth.js";

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };

export type ItemTransferPolicy = "portable" | "local-only" | "author-approved";

export interface InventoryItem {
  id: string;
  templateId: string;
  name: string;
  quantity: number;
  transferPolicy: ItemTransferPolicy;
}

export interface CharacterProgression {
  /** Livello persistente. Le soglie e le regole di avanzamento sono da definire. */
  level: number;
  /** Esperienza persistente. Le formule di assegnazione e spesa sono da definire. */
  experience: number;
  /** Saldi non spesi, persistenti e separati per tipo di crescita. */
  growthPoints?: GrowthWallet;
}

export interface PersistentCharacter {
  character: Character;
  progression: CharacterProgression;
}

export interface PlayerProfile {
  id: string;
  /** Oggetti conservati nell'hub, separati dagli inventari delle singole Run. */
  permanentStorage: InventoryItem[];
}

export type CardinalDirection = "north" | "east" | "south" | "west";

export interface MapPosition {
  mapId: string;
  x: number;
  y: number;
  facing: CardinalDirection;
}

export interface AdventureDefinition {
  id: string;
  title: string;
  settingId: string;
  contentVersion: string;
  recommendedLevelRange: {
    min: number;
    max: number;
  };
  /** Posizione e orientamento da cui parte ogni nuova Run. */
  startPosition: MapPosition;
}

export type RunStatus = "active" | "completed" | "abandoned";

export interface GameRun {
  id: string;
  characterId: string;
  adventureId: string;
  /** Versione immutabile del contenuto fissata all'avvio della Run. */
  contentVersion: string;
  status: RunStatus;
  /** Posizione corrente, indipendente per ogni Run. */
  position: MapPosition;
  /** Stato narrativo e simulativo specifico di questa partita. */
  worldState: JsonObject;
  /** Inventario locale: non confluisce automaticamente nel deposito dell'hub. */
  localInventory: InventoryItem[];
}

export interface GameState {
  schemaVersion: 1;
  profile: PlayerProfile;
  characters: PersistentCharacter[];
  adventures: AdventureDefinition[];
  runs: GameRun[];
}

export class GameStateValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GameStateValidationError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireText(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new GameStateValidationError(`${field} deve essere una stringa non vuota.`);
  }
}

function requireNonNegativeInteger(value: unknown, field: string): asserts value is number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new GameStateValidationError(`${field} deve essere un numero intero non negativo.`);
  }
}

function validateInventory(items: unknown, field: string): asserts items is InventoryItem[] {
  if (!Array.isArray(items)) {
    throw new GameStateValidationError(`${field} deve essere una lista.`);
  }

  const ids = new Set<string>();
  for (const item of items) {
    if (typeof item !== "object" || item === null) {
      throw new GameStateValidationError(`Ogni elemento di ${field} deve essere un oggetto valido.`);
    }
    const candidate = item as Record<string, unknown>;
    requireText(candidate.id, `ID oggetto in ${field}`);
    requireText(candidate.templateId, `Template oggetto in ${field}`);
    requireText(candidate.name, `Nome oggetto in ${field}`);
    requireNonNegativeInteger(candidate.quantity, `Quantità oggetto in ${field}`);
    if (candidate.quantity === 0) {
      throw new GameStateValidationError(`La quantità di un oggetto in ${field} deve essere maggiore di zero.`);
    }
    if (!["portable", "local-only", "author-approved"].includes(String(candidate.transferPolicy))) {
      throw new GameStateValidationError(`Politica di trasferimento non valida in ${field}.`);
    }
    if (ids.has(candidate.id)) {
      throw new GameStateValidationError(`ID oggetto duplicato in ${field}: ${candidate.id}.`);
    }
    ids.add(candidate.id);
  }
}

function validateMapPosition(value: unknown, field: string): asserts value is MapPosition {
  if (!isRecord(value)) {
    throw new GameStateValidationError(`${field} deve essere un oggetto valido.`);
  }
  requireText(value.mapId, `${field}.mapId`);
  requireNonNegativeInteger(value.x, `${field}.x`);
  requireNonNegativeInteger(value.y, `${field}.y`);
  if (!["north", "east", "south", "west"].includes(String(value.facing))) {
    throw new GameStateValidationError(`${field}.facing deve essere north, east, south o west.`);
  }
}

function validateJsonValue(value: unknown): value is JsonValue {
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(validateJsonValue);
  if (typeof value === "object") {
    return Object.values(value as Record<string, unknown>).every(validateJsonValue);
  }
  return false;
}

export function createGameState(input: Omit<GameState, "schemaVersion">): GameState {
  if (!isRecord(input)) {
    throw new GameStateValidationError("Lo stato di gioco deve essere un oggetto valido.");
  }
  if (!isRecord(input.profile)) {
    throw new GameStateValidationError("Il profilo giocatore deve essere un oggetto valido.");
  }
  if (!Array.isArray(input.characters) || !Array.isArray(input.adventures) || !Array.isArray(input.runs)) {
    throw new GameStateValidationError("Personaggi, avventure e partite devono essere liste.");
  }

  requireText(input.profile.id, "ID profilo");
  validateInventory(input.profile.permanentStorage, "deposito permanente");

  const characterIds = new Set<string>();
  for (const entry of input.characters) {
    if (!isRecord(entry) || !isRecord(entry.character) || !isRecord(entry.progression)) {
      throw new GameStateValidationError("Ogni personaggio persistente deve contenere personaggio e progressione validi.");
    }
    if (entry.character.schemaVersion !== 1) {
      throw new GameStateValidationError("Versione del personaggio non supportata nello stato di gioco.");
    }
    const validatedCharacter = createCharacter(entry.character as unknown as Character);
    requireNonNegativeInteger(entry.progression.level, "Livello personaggio");
    requireNonNegativeInteger(entry.progression.experience, "Esperienza personaggio");
    const growthPoints = entry.progression.growthPoints ?? { attributePoints: 0, competencyPoints: 0 };
    try {
      addGrowthRewards(growthPoints, { attributePoints: 0, competencyPoints: 0 });
    } catch (error) {
      throw new GameStateValidationError(error instanceof Error ? error.message : "Punti crescita non validi.");
    }
    if (characterIds.has(validatedCharacter.id)) {
      throw new GameStateValidationError(`Personaggio duplicato: ${validatedCharacter.id}.`);
    }
    characterIds.add(validatedCharacter.id);
  }

  const adventureIds = new Set<string>();
  for (const adventure of input.adventures) {
    if (!isRecord(adventure) || !isRecord(adventure.recommendedLevelRange)) {
      throw new GameStateValidationError("Ogni avventura deve contenere una fascia di livello valida.");
    }
    requireText(adventure.id, "ID avventura");
    requireText(adventure.title, "Titolo avventura");
    requireText(adventure.settingId, "ID ambientazione");
    requireText(adventure.contentVersion, "Versione contenuto");
    requireNonNegativeInteger(adventure.recommendedLevelRange.min, "Livello minimo consigliato");
    requireNonNegativeInteger(adventure.recommendedLevelRange.max, "Livello massimo consigliato");
    if ((adventure.recommendedLevelRange.min as number) > (adventure.recommendedLevelRange.max as number)) {
      throw new GameStateValidationError("La fascia di livello consigliata dell'avventura non è valida.");
    }
    validateMapPosition(adventure.startPosition, "Punto iniziale avventura");
    if (adventureIds.has(adventure.id as string)) {
      throw new GameStateValidationError(`Avventura duplicata: ${String(adventure.id)}.`);
    }
    adventureIds.add(adventure.id as string);
  }

  const runIds = new Set<string>();
  for (const run of input.runs) {
    if (!isRecord(run)) {
      throw new GameStateValidationError("Ogni partita deve essere un oggetto valido.");
    }
    requireText(run.id, "ID partita");
    requireText(run.characterId, "ID personaggio della partita");
    requireText(run.adventureId, "ID avventura della partita");
    requireText(run.contentVersion, "Versione contenuto della partita");
    if (!characterIds.has(run.characterId)) {
      throw new GameStateValidationError(`Il personaggio ${run.characterId} della partita non esiste nello stato.`);
    }
    if (!adventureIds.has(run.adventureId)) {
      throw new GameStateValidationError(`L'avventura ${run.adventureId} della partita non esiste nello stato.`);
    }
    validateMapPosition(run.position, "Posizione partita");
    if (run.status !== "active" && run.status !== "completed" && run.status !== "abandoned") {
      throw new GameStateValidationError("Lo stato della partita non è valido.");
    }
    if (!isRecord(run.worldState) || !validateJsonValue(run.worldState)) {
      throw new GameStateValidationError("Lo stato del mondo deve essere un oggetto JSON valido.");
    }
    validateInventory(run.localInventory, `inventario della partita ${run.id}`);
    if (runIds.has(run.id)) {
      throw new GameStateValidationError(`Partita duplicata: ${run.id}.`);
    }
    runIds.add(run.id);
  }

  return structuredClone({
    schemaVersion: 1 as const,
    profile: input.profile,
    characters: input.characters,
    adventures: input.adventures,
    runs: input.runs
  });
}



/** Assegna XP al personaggio persistente e aggiorna il livello senza alterare le Run. */
export function awardExperienceToCharacter(
  state: GameState,
  characterId: string,
  amount: number
): GameState {
  const entry = state.characters.find((candidate) => candidate.character.id === characterId);
  if (!entry) {
    throw new GameStateValidationError(`Personaggio non trovato: ${characterId}.`);
  }

  let result: ReturnType<typeof awardCharacterExperience>;
  try {
    result = awardCharacterExperience(entry.progression, amount);
  } catch (error) {
    throw new GameStateValidationError(
      error instanceof Error ? error.message : "Impossibile assegnare esperienza."
    );
  }

  return createGameState({
    profile: state.profile,
    characters: state.characters.map((candidate) =>
      candidate.character.id === characterId
        ? { ...candidate, progression: result.progression }
        : candidate
    ),
    adventures: state.adventures,
    runs: state.runs
  });
}

/** Acquisisce una competenza usando il saldo persistente del personaggio. */
export function acquireCharacterCompetency(
  state: GameState,
  characterId: string,
  skill: import("./character.js").CharacterSkill
): GameState {
  const entry = state.characters.find((candidate) => candidate.character.id === characterId);
  if (!entry) throw new GameStateValidationError(`Personaggio non trovato: ${characterId}.`);
  try {
    const result = acquireCompetency(entry.character, entry.progression.growthPoints ?? { attributePoints: 0, competencyPoints: 0 }, skill);
    return createGameState({
      profile: state.profile,
      characters: state.characters.map((candidate) => candidate.character.id === characterId
        ? { ...candidate, character: result.character, progression: { ...candidate.progression, growthPoints: result.wallet } }
        : candidate),
      adventures: state.adventures,
      runs: state.runs
    });
  } catch (error) {
    throw new GameStateValidationError(error instanceof Error ? error.message : "Impossibile acquisire la competenza.");
  }
}

/** Aumenta il grado di una competenza usando i punti persistenti. */
export function increaseCharacterCompetencyRank(
  state: GameState,
  characterId: string,
  catalogId: string
): GameState {
  const entry = state.characters.find((candidate) => candidate.character.id === characterId);
  if (!entry) throw new GameStateValidationError(`Personaggio non trovato: ${characterId}.`);
  try {
    const result = increaseCompetencyRank(entry.character, entry.progression.growthPoints ?? { attributePoints: 0, competencyPoints: 0 }, catalogId);
    return createGameState({
      profile: state.profile,
      characters: state.characters.map((candidate) => candidate.character.id === characterId
        ? { ...candidate, character: result.character, progression: { ...candidate.progression, growthPoints: result.wallet } }
        : candidate),
      adventures: state.adventures,
      runs: state.runs
    });
  } catch (error) {
    throw new GameStateValidationError(error instanceof Error ? error.message : "Impossibile aumentare la competenza.");
  }
}

/** Aumenta un attributo permanente usando il saldo persistente. */
export function increaseCharacterAttribute(
  state: GameState,
  characterId: string,
  attribute: import("./character.js").AttributeKey
): GameState {
  const entry = state.characters.find((candidate) => candidate.character.id === characterId);
  if (!entry) throw new GameStateValidationError(`Personaggio non trovato: ${characterId}.`);
  try {
    const result = increaseAttribute(entry.character, entry.progression, entry.progression.growthPoints ?? { attributePoints: 0, competencyPoints: 0 }, attribute);
    return createGameState({
      profile: state.profile,
      characters: state.characters.map((candidate) => candidate.character.id === characterId
        ? { ...candidate, character: result.character, progression: { ...candidate.progression, growthPoints: result.wallet } }
        : candidate),
      adventures: state.adventures,
      runs: state.runs
    });
  } catch (error) {
    throw new GameStateValidationError(error instanceof Error ? error.message : "Impossibile aumentare l'attributo.");
  }
}

export interface StartRunInput {
  id: string;
  characterId: string;
  adventureId: string;
  /** Stato iniziale fornito dal contenuto dell'avventura. */
  worldState?: JsonObject;
  /** Dotazione iniziale già autorizzata per questa partita. */
  initialInventory?: InventoryItem[];
}

/** Avvia una nuova Run senza modificare il personaggio persistente o il deposito. */
export function startRun(state: GameState, input: StartRunInput): GameState {
  requireText(input.id, "ID partita");
  if (state.runs.some((run) => run.id === input.id)) {
    throw new GameStateValidationError(`Partita duplicata: ${input.id}.`);
  }
  const adventure = state.adventures.find((entry) => entry.id === input.adventureId);
  if (!adventure) {
    throw new GameStateValidationError(`L'avventura ${input.adventureId} non esiste nello stato.`);
  }

  return createGameState({
    profile: state.profile,
    characters: state.characters,
    adventures: state.adventures,
    runs: [
      ...state.runs,
      {
        id: input.id,
        characterId: input.characterId,
        adventureId: input.adventureId,
        contentVersion: adventure.contentVersion,
        status: "active",
        position: adventure.startPosition,
        worldState: input.worldState ?? {},
        localInventory: input.initialInventory ?? []
      }
    ]
  });
}

/** Recupera una Run per ID. Restituisce undefined se non esiste. */
export function findRun(state: GameState, runId: string): GameRun | undefined {
  const run = state.runs.find((entry) => entry.id === runId);
  return run ? structuredClone(run) : undefined;
}

/** Conclude o abbandona una Run attiva senza trasferire automaticamente gli oggetti. */
export function closeRun(
  state: GameState,
  runId: string,
  outcome: "completed" | "abandoned"
): GameState {
  const run = state.runs.find((entry) => entry.id === runId);
  if (!run) {
    throw new GameStateValidationError(`Partita non trovata: ${runId}.`);
  }
  if (run.status !== "active") {
    throw new GameStateValidationError("È possibile concludere soltanto una partita attiva.");
  }

  return createGameState({
    profile: state.profile,
    characters: state.characters,
    adventures: state.adventures,
    runs: state.runs.map((entry) =>
      entry.id === runId ? { ...entry, status: outcome } : entry
    )
  });
}

/** Aggiorna la posizione corrente di una Run in modo immutabile. */
export function updateRunPosition(
  state: GameState,
  runId: string,
  position: MapPosition
): GameState {
  const run = state.runs.find((entry) => entry.id === runId);
  if (!run) {
    throw new GameStateValidationError(`Partita non trovata: ${runId}.`);
  }

  return createGameState({
    profile: state.profile,
    characters: state.characters,
    adventures: state.adventures,
    runs: state.runs.map((entry) =>
      entry.id === runId ? { ...entry, position } : entry
    )
  });
}

export interface RunSnapshotInput {
  /** Snapshot completo dello stato del mondo della partita. */
  worldState: JsonObject;
  /** Snapshot completo dell'inventario locale della partita. */
  localInventory: InventoryItem[];
}

/**
 * Aggiorna lo snapshot di una Run senza mutare lo stato precedente.
 * La validazione completa viene riapplicata prima di restituire il nuovo stato.
 * Non applica regole di progressione, trasferimento o chiusura della Run.
 */
export function updateRunSnapshot(
  state: GameState,
  runId: string,
  snapshot: RunSnapshotInput
): GameState {
  const run = state.runs.find((entry) => entry.id === runId);
  if (!run) {
    throw new GameStateValidationError(`Partita non trovata: ${runId}.`);
  }

  return createGameState({
    profile: state.profile,
    characters: state.characters,
    adventures: state.adventures,
    runs: state.runs.map((entry) =>
      entry.id === runId
        ? {
            ...entry,
            worldState: snapshot.worldState,
            localInventory: snapshot.localInventory
          }
        : entry
    )
  });
}

export function serializeGameState(state: GameState): string {
  const validated = createGameState({
    profile: state.profile,
    characters: state.characters,
    adventures: state.adventures,
    runs: state.runs
  });
  return JSON.stringify(validated);
}

export function deserializeGameState(serialized: string): GameState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new GameStateValidationError("Il salvataggio dello stato di gioco non contiene JSON valido.");
  }
  if (typeof parsed !== "object" || parsed === null) {
    throw new GameStateValidationError("Il salvataggio dello stato di gioco non è valido.");
  }
  const candidate = parsed as Record<string, unknown>;
  if (candidate.schemaVersion !== 1) {
    throw new GameStateValidationError("Versione dello stato di gioco non supportata.");
  }
  return createGameState({
    profile: candidate.profile as PlayerProfile,
    characters: candidate.characters as PersistentCharacter[],
    adventures: candidate.adventures as AdventureDefinition[],
    runs: candidate.runs as GameRun[]
  });
}
