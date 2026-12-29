import type { InventoryItem } from "./game-state.js";

export class InventoryOperationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InventoryOperationError";
  }
}

function requirePositiveQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new InventoryOperationError("La quantità deve essere un intero maggiore di zero.");
  }
}

/**
 * Aggiunge oggetti all'inventario locale.
 * Gli oggetti con lo stesso template e la stessa politica si accumulano in uno stack.
 * Lo stato originale e gli oggetti ricevuti non vengono mai mutati.
 */
export function addInventoryItem(
  inventory: InventoryItem[],
  item: InventoryItem
): InventoryItem[] {
  requirePositiveQuantity(item.quantity);
  if (!item.id.trim() || !item.templateId.trim() || !item.name.trim()) {
    throw new InventoryOperationError("ID, template e nome dell'oggetto sono obbligatori.");
  }

  const stackIndex = inventory.findIndex(
    (entry) =>
      entry.templateId === item.templateId &&
      entry.transferPolicy === item.transferPolicy
  );

  if (stackIndex >= 0) {
    return inventory.map((entry, index) =>
      index === stackIndex
        ? { ...entry, quantity: entry.quantity + item.quantity }
        : { ...entry }
    );
  }

  if (inventory.some((entry) => entry.id === item.id)) {
    throw new InventoryOperationError(`ID oggetto già presente: ${item.id}.`);
  }

  return [...inventory.map((entry) => ({ ...entry })), { ...item }];
}

/**
 * Rimuove una quantità da uno stack. Lo stack viene eliminato quando arriva a zero.
 */
export function removeInventoryItem(
  inventory: InventoryItem[],
  itemId: string,
  quantity = 1
): InventoryItem[] {
  requirePositiveQuantity(quantity);
  const item = inventory.find((entry) => entry.id === itemId);
  if (!item) {
    throw new InventoryOperationError(`Oggetto non trovato: ${itemId}.`);
  }
  if (item.quantity < quantity) {
    throw new InventoryOperationError("Quantità insufficiente nell'inventario.");
  }

  return inventory.flatMap((entry) => {
    if (entry.id !== itemId) return [{ ...entry }];
    const remaining = entry.quantity - quantity;
    return remaining > 0 ? [{ ...entry, quantity: remaining }] : [];
  });
}

/** Restituisce una copia dell'inventario con gli stack ordinati per nome. */
export function sortInventory(inventory: InventoryItem[]): InventoryItem[] {
  return inventory
    .map((item) => ({ ...item }))
    .sort((a, b) => a.name.localeCompare(b.name, "it"));
}
