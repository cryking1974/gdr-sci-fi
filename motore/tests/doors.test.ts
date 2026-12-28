import { describe, expect, it } from "vitest";
import { closeDoor, getDoorStatus, openAutomaticDoor, openDoorFromDevice, useDoorKey, DoorUnavailableError, type DoorDefinition } from "../src/doors.js";
import type { InventoryItem, JsonObject } from "../src/game-state.js";
import { createInventoryItem, type ItemDefinition } from "../src/catalog.js";

const autoDoor: DoorDefinition = { id: "airlock-a", kind: "automatic" };
const keyDoor: DoorDefinition = { id: "storage-7", kind: "key", keyTemplateId: "blue-key", consumeKey: true };
const deviceDoor: DoorDefinition = { id: "east-gate", kind: "device", controllingDeviceId: "security-console" };
const key: InventoryItem = { id: "key-instance-1", templateId: "blue-key", name: "Chiave blu", quantity: 1, transferPolicy: "local-only" };

describe("Porte modulari", () => {
  it("apre una porta automatica e registra lo stato", () => { const result = openAutomaticDoor(autoDoor, {}); expect(getDoorStatus(autoDoor, result.worldState)).toBe("open"); });
  it("usa e consuma una chiave quando configurato", () => { const result = useDoorKey(keyDoor, {}, [key]); expect(result.status).toBe("open"); expect(result.inventory).toHaveLength(0); });
  it("mantiene una chiave riutilizzabile", () => { const result = useDoorKey({ ...keyDoor, consumeKey: false }, {}, [key]); expect(result.inventory).toEqual([key]); });
  it("usa una chiave generata dal catalogo centrale per aprire la porta compatibile", () => {
    const definition: ItemDefinition = {
      id: "blue-key", kind: "item", name: "Chiave blu",
      description: "Chiave per la porta del deposito.", category: "key",
      stackable: false, transferPolicy: "local-only"
    };
    const catalogItem = createInventoryItem(definition, "key-from-catalog");
    const result = useDoorKey(keyDoor, {}, [catalogItem]);
    expect(result.status).toBe("open");
    expect(result.inventory).toHaveLength(0);
  });
  it("rifiuta una chiave assente", () => { expect(() => useDoorKey(keyDoor, {}, [])).toThrow(DoorUnavailableError); });
  it("apre una porta a congegno solo se il dispositivo associato è attivo", () => { expect(() => openDoorFromDevice(deviceDoor, {}, "security-console")).toThrow(DoorUnavailableError); const result = openDoorFromDevice(deviceDoor, { "device:security-console:activated": true }, "security-console"); expect(result.status).toBe("open"); });
  it("rifiuta un congegno non associato", () => { expect(() => openDoorFromDevice(deviceDoor, { "device:other:activated": true }, "other")).toThrow(DoorUnavailableError); });
  it("richiude una porta aperta", () => { const opened = openAutomaticDoor(autoDoor, {}); expect(closeDoor(autoDoor, opened.worldState).status).toBe("closed"); });
  it("non muta lo stato iniziale", () => { const initial: JsonObject = { visited: true }; openAutomaticDoor(autoDoor, initial); expect(initial["door:airlock-a:status"]).toBeUndefined(); });
});