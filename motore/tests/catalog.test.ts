import { describe, expect, it } from "vitest";
import {
  CatalogValidationError,
  createCatalogRegistry,
  createInventoryItem,
  findCatalogItem,
  type ItemDefinition
} from "../src/catalog.js";

const key: ItemDefinition = {
  id: "ITEM_BLUE_KEY",
  kind: "item",
  name: "Chiave blu",
  description: "Una chiave per una serratura compatibile.",
  category: "key",
  stackable: false,
  transferPolicy: "local-only"
};

describe("Catalogo centrale degli oggetti", () => {
  it("valida e recupera una definizione tramite ID stabile", () => {
    const registry = createCatalogRegistry({ schemaVersion: 1, contentVersion: "0.1.0", items: [key] });
    expect(findCatalogItem(registry, "ITEM_BLUE_KEY")).toEqual(key);
    expect(findCatalogItem(registry, "missing")).toBeUndefined();
  });

  it("rifiuta ID duplicati", () => {
    expect(() => createCatalogRegistry({
      schemaVersion: 1, contentVersion: "0.1.0", items: [key, { ...key, name: "Copia" }]
    })).toThrow(CatalogValidationError);
  });

  it("crea un'istanza inventario collegata al template del catalogo", () => {
    const item = createInventoryItem(key, "key-instance-1");
    expect(item).toEqual({
      id: "key-instance-1", templateId: "ITEM_BLUE_KEY", name: "Chiave blu",
      quantity: 1, transferPolicy: "local-only"
    });
  });

  it("rifiuta quantità multiple per oggetti non accumulabili", () => {
    expect(() => createInventoryItem(key, "key-instance-2", 2)).toThrow(CatalogValidationError);
  });

  it("consente quantità multiple per oggetti accumulabili", () => {
    const stackable = { ...key, id: "ITEM_CELLS", name: "Celle energetiche", stackable: true };
    expect(createInventoryItem(stackable, "cells-1", 4).quantity).toBe(4);
  });

  it("non espone riferimenti mutabili al registro", () => {
    const registry = createCatalogRegistry({ schemaVersion: 1, contentVersion: "0.1.0", items: [key] });
    const found = findCatalogItem(registry, key.id);
    if (found) found.name = "Modificata";
    expect(registry.items[0].name).toBe("Chiave blu");
  });
});
