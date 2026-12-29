import { describe, expect, it } from "vitest";
import {
  addInventoryItem,
  InventoryOperationError,
  removeInventoryItem,
  sortInventory
} from "./inventory.js";
import type { InventoryItem } from "./game-state.js";

const potion: InventoryItem = {
  id: "potion-1",
  templateId: "healing-potion",
  name: "Pozione curativa",
  quantity: 2,
  transferPolicy: "portable"
};

describe("operazioni inventario", () => {
  it("aggiunge un nuovo oggetto senza mutare l'inventario originale", () => {
    const result = addInventoryItem([], potion);
    expect(result).toEqual([potion]);
    expect(result).not.toBe([]);
  });

  it("accumula gli oggetti dello stesso template e politica", () => {
    const result = addInventoryItem([potion], { ...potion, id: "potion-2", quantity: 3 });
    expect(result).toEqual([{ ...potion, quantity: 5 }]);
  });

  it("mantiene separati gli oggetti con politiche di trasferimento diverse", () => {
    const result = addInventoryItem([potion], {
      ...potion,
      id: "potion-local",
      quantity: 1,
      transferPolicy: "local-only"
    });
    expect(result).toHaveLength(2);
  });

  it("rimuove una quantità parziale", () => {
    expect(removeInventoryItem([potion], "potion-1", 1)).toEqual([
      { ...potion, quantity: 1 }
    ]);
  });

  it("rimuove lo stack quando la quantità raggiunge zero", () => {
    expect(removeInventoryItem([potion], "potion-1", 2)).toEqual([]);
  });

  it("rifiuta quantità insufficienti o non valide", () => {
    expect(() => removeInventoryItem([potion], "potion-1", 3))
      .toThrow(InventoryOperationError);
    expect(() => addInventoryItem([], { ...potion, quantity: 0 }))
      .toThrow(InventoryOperationError);
  });

  it("ordina una copia per nome senza mutare l'originale", () => {
    const input = [potion, { ...potion, id: "scrap", templateId: "scrap", name: "Rottame" }];
    expect(sortInventory(input).map((item) => item.name))
      .toEqual(["Pozione curativa", "Rottame"]);
    expect(input[0].name).toBe("Pozione curativa");
  });
});
