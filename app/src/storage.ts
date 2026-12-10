import {
  deserializeCharacter,
  serializeCharacter,
  type Character
} from "../../motore/src/index";

const LEGACY_KEY = "gdr-sci-fi.character.v1";
const ARCHIVE_KEY = "gdr-sci-fi.characters.v1";

export interface CharacterArchive {
  schemaVersion: 1;
  activeCharacterId: string | null;
  characters: Character[];
}

function emptyArchive(): CharacterArchive {
  return { schemaVersion: 1, activeCharacterId: null, characters: [] };
}

export function loadArchive(): CharacterArchive {
  try {
    const savedArchive = localStorage.getItem(ARCHIVE_KEY);
    if (savedArchive) {
      const parsed: unknown = JSON.parse(savedArchive);
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        (parsed as Record<string, unknown>).schemaVersion === 1 &&
        Array.isArray((parsed as Record<string, unknown>).characters)
      ) {
        const data = parsed as Record<string, unknown>;
        const characters = (data.characters as unknown[]).map((item) =>
          deserializeCharacter(JSON.stringify(item))
        );
        const requestedActive = typeof data.activeCharacterId === "string"
          ? data.activeCharacterId
          : null;
        const activeCharacterId = characters.some((item) => item.id === requestedActive)
          ? requestedActive
          : characters[0]?.id ?? null;
        return { schemaVersion: 1, activeCharacterId, characters };
      }
    }
  } catch {
    // Un archivio danneggiato non deve impedire l'apertura dell'app.
  }

  // Migrazione automatica del vecchio salvataggio singolo.
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const character = deserializeCharacter(legacy);
      return {
        schemaVersion: 1,
        activeCharacterId: character.id,
        characters: [character]
      };
    }
  } catch {
    // Se il vecchio dato non è valido, si parte da un archivio vuoto.
  }

  return emptyArchive();
}

export function saveArchive(archive: CharacterArchive): void {
  const validated: CharacterArchive = {
    schemaVersion: 1,
    activeCharacterId: archive.activeCharacterId,
    characters: archive.characters.map((character) =>
      deserializeCharacter(serializeCharacter(character))
    )
  };
  localStorage.setItem(ARCHIVE_KEY, JSON.stringify(validated));
  // La chiave legacy viene mantenuta finché l'utente non conferma di avere
  // verificato la migrazione: non cancelliamo il vecchio salvataggio.
}

export function createArchiveBackup(archive: CharacterArchive): string {
  return JSON.stringify({
    application: "GDR SCI-FI",
    archive: {
      schemaVersion: 1,
      activeCharacterId: archive.activeCharacterId,
      characters: archive.characters
    }
  }, null, 2);
}

export function parseArchiveBackup(serialized: string): Character[] {
  const parsed: unknown = JSON.parse(serialized);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Il file non contiene un archivio valido.");
  }
  const root = parsed as Record<string, unknown>;
  const archive = root.archive && typeof root.archive === "object"
    ? root.archive as Record<string, unknown>
    : root;
  if (archive.schemaVersion !== 1 || !Array.isArray(archive.characters)) {
    throw new Error("Formato archivio non supportato.");
  }
  return (archive.characters as unknown[]).map((item) =>
    deserializeCharacter(JSON.stringify(item))
  );
}
