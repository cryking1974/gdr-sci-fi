import {
  deserializeCharacter,
  serializeCharacter,
  type Character
} from "../../motore/src/index";

const STORAGE_KEY = "gdr-sci-fi.character.v1";

export function loadCharacter(): Character | null {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    return serialized ? deserializeCharacter(serialized) : null;
  } catch {
    return null;
  }
}

export function saveCharacter(character: Character): void {
  localStorage.setItem(STORAGE_KEY, serializeCharacter(character));
}

export function removeCharacter(): void {
  localStorage.removeItem(STORAGE_KEY);
}
