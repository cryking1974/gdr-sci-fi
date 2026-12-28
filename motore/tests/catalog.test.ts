import { describe, expect, it } from "vitest";
import {
  CatalogValidationError,
  createCatalogRegistry,
  createInventoryItem,
  findCatalogCreature,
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
    const registry = createCatalogRegistry({ schemaVersion: 1, contentVersion: "0.1.0", items: [key], creatures: [] });
    expect(findCatalogItem(registry, "ITEM_BLUE_KEY")).toEqual(key);
    expect(findCatalogItem(registry, "missing")).toBeUndefined();
  });

  it("rifiuta ID duplicati", () => {
    expect(() => createCatalogRegistry({
      schemaVersion: 1, contentVersion: "0.1.0", items: [key, { ...key, name: "Copia" }], creatures: []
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
    const registry = createCatalogRegistry({ schemaVersion: 1, contentVersion: "0.1.0", items: [key], creatures: [] });
    const found = findCatalogItem(registry, key.id);
    if (found) found.name = "Modificata";
    expect(registry.items[0].name).toBe("Chiave blu");
  });
});

const creature = {
  id: "CREATURE_MAINT_DRONE",
  kind: "creature" as const,
  name: "Drone manutentore",
  description: "Unità automatica progettata per interventi tecnici.",
  species: "robot",
  category: "synthetic",
  tags: ["mechanical", "station"]
};

describe("Catalogo centrale delle creature", () => {
  it("registra e recupera una creatura tramite ID stabile", () => {
    const registry = createCatalogRegistry({ schemaVersion: 1, contentVersion: "0.1.0", items: [], creatures: [creature] });
    expect(findCatalogCreature(registry, creature.id)).toEqual(creature);
  });

  it("valida il riferimento a una variante", () => {
    const variant = { ...creature, id: "CREATURE_MAINT_DRONE_DAMAGED", name: "Drone danneggiato", variantOf: creature.id };
    expect(() => createCatalogRegistry({ schemaVersion: 1, contentVersion: "0.1.0", items: [], creatures: [creature, variant] })).not.toThrow();
  });

  it("rifiuta una variante con creatura base inesistente", () => {
    const variant = { ...creature, id: "CREATURE_UNKNOWN_VARIANT", variantOf: "CREATURE_MISSING" };
    expect(() => createCatalogRegistry({ schemaVersion: 1, contentVersion: "0.1.0", items: [], creatures: [variant] })).toThrow(CatalogValidationError);
  });

  it("rifiuta ID duplicati tra categorie diverse", () => {
    const collision = { ...creature, id: key.id };
    expect(() => createCatalogRegistry({ schemaVersion: 1, contentVersion: "0.1.0", items: [key], creatures: [collision] })).toThrow(CatalogValidationError);
  });
});
