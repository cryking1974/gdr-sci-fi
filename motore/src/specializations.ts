import type { CharacterSpecialization } from "./character.js";
import { acquireCompetencySpecialization, type GrowthWallet } from "./growth.js";
import { createGameState, GameStateValidationError, type GameState } from "./game-state.js";

/** Acquisisce e salva una specializzazione sulla scheda persistente. */
export function acquireCharacterSpecialization(
  state: GameState,
  characterId: string,
  competencyCatalogId: string,
  specialization: CharacterSpecialization
): GameState {
  const entry = state.characters.find((candidate) => candidate.character.id === characterId);
  if (!entry) throw new GameStateValidationError(`Personaggio non trovato: ${characterId}.`);
  try {
    const result = acquireCompetencySpecialization(
      entry.character,
      (entry.progression.growthPoints ?? { attributePoints: 0, competencyPoints: 0 }) as GrowthWallet,
      competencyCatalogId,
      specialization
    );
    return createGameState({
      profile: state.profile,
      characters: state.characters.map((candidate) => candidate.character.id === characterId
        ? { ...candidate, character: result.character, progression: { ...candidate.progression, growthPoints: result.wallet } }
        : candidate),
      adventures: state.adventures,
      runs: state.runs
    });
  } catch (error) {
    throw new GameStateValidationError(error instanceof Error ? error.message : "Impossibile acquisire la specializzazione.");
  }
}
