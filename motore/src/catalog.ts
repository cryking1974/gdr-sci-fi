import type { InventoryItem, ItemTransferPolicy } from "./game-state.js";

/** Prima categoria del catalogo centrale: oggetto riutilizzabile tra sistemi e avventure. */
export interface ItemDefinition {
  id: string;
  kind: "item";
  name: string;
  description: string;
  category: string;
  stackable: boolean;
  transferPolicy: ItemTransferPolicy;
}

export interface CatalogRegistry {
  schemaVersion: 1;
  contentVersion: string;
  items: ItemDefinition[];
}

export class CatalogValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CatalogValidationError";
  }
}

function requireText(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new CatalogValidationError(field + " deve essere una stringa non vuota.");
  }
}

function validateItem(value: unknown): asserts value is ItemDefinition {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new CatalogValidationError("Ogni voce del catalogo deve essere un oggetto valido.");
  }
  const item = value as Record<string, unknown>;
  requireText(item.id, "ID oggetto");
  requireText(item.name, "Nome oggetto");
  requireText(item.description, "Descrizione oggetto");
  requireText(item.category, "Categoria oggetto");
  if (item.kind !== "item") throw new CatalogValidationError("Tipo di voce catalogo non supportato.");
  if (typeof item.stackable !== "boolean") {
    throw new CatalogValidationError("stackable deve essere booleano.");
  }
  if (!["portable", "local-only", "author-approved"].includes(String(item.transferPolicy))) {
    throw new CatalogValidationError("Politica di trasferimento oggetto non valida.");
  }
}

/** Valida e clona un registro; gli ID delle voci devono essere univoci. */
export function createCatalogRegistry(input: CatalogRegistry): CatalogRegistry {
  if (typeof input !== "object" || input === null || input.schemaVersion !== 1) {
    throw new CatalogValidationError("Versione o struttura del catalogo non supportata.");
  }
  requireText(input.contentVersion, "Versione contenuto catalogo");
  if (!Array.isArray(input.items)) throw new CatalogValidationError("items deve essere una lista.");
  const ids = new Set<string>();
  for (const item of input.items) {
    validateItem(item);
    if (ids.has(item.id)) throw new CatalogValidationError("ID catalogo duplicato: " + item.id + ".");
    ids.add(item.id);
  }
  return structuredClone(input);
}

/** Recupera una definizione senza esporre riferimenti mutabili al registro. */
export function findCatalogItem(registry: CatalogRegistry, itemId: string): ItemDefinition | undefined {
  const item = registry.items.find((entry) => entry.id === itemId);
  return item ? structuredClone(item) : undefined;
}

/**
 * Crea un'istanza d'inventario da una definizione centrale.
 * Nome e politica di trasferimento derivano dal catalogo; quantità e ID
 * dell'istanza appartengono invece alla singola partita.
 */
export function createInventoryItem(
  definition: ItemDefinition,
  instanceId: string,
  quantity = 1
): InventoryItem {
  requireText(instanceId, "ID istanza oggetto");
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new CatalogValidationError("La quantità deve essere un intero positivo.");
  }
  if (!definition.stackable && quantity !== 1) {
    throw new CatalogValidationError("Questo oggetto non può essere accumulato.");
  }
  return {
    id: instanceId,
    templateId: definition.id,
    name: definition.name,
    quantity,
    transferPolicy: definition.transferPolicy
  };
}
