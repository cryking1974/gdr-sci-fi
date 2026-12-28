import type { InventoryItem, JsonObject } from "./game-state.js";

export type DoorKind = "automatic" | "key" | "device";
export type DoorStatus = "closed" | "open" | "locked";

export interface DoorDefinition {
  id: string;
  kind: DoorKind;
  initialStatus?: DoorStatus;
  keyTemplateId?: string;
  consumeKey?: boolean;
  controllingDeviceId?: string;
}

export interface DoorOperationResult { status: DoorStatus; worldState: JsonObject; inventory: InventoryItem[]; }

export class DoorUnavailableError extends Error {
  constructor(message: string) { super(message); this.name = "DoorUnavailableError"; }
}

const stateKey = (doorId: string) => "door:" + doorId + ":status";

export function getDoorStatus(door: DoorDefinition, worldState: JsonObject): DoorStatus {
  if (!door.id.trim()) throw new DoorUnavailableError("La porta deve avere un ID.");
  const value = worldState[stateKey(door.id)];
  if (value === "open" || value === "closed" || value === "locked") return value;
  return door.initialStatus ?? (door.kind === "key" ? "locked" : "closed");
}

function withStatus(door: DoorDefinition, status: DoorStatus, worldState: JsonObject, inventory: InventoryItem[] = []): DoorOperationResult {
  return { status, worldState: { ...structuredClone(worldState), [stateKey(door.id)]: status }, inventory: structuredClone(inventory) };
}

export function openAutomaticDoor(door: DoorDefinition, worldState: JsonObject): DoorOperationResult {
  if (door.kind !== "automatic") throw new DoorUnavailableError("Questa porta non è automatica.");
  if (getDoorStatus(door, worldState) === "locked") throw new DoorUnavailableError("La porta automatica è bloccata.");
  return withStatus(door, "open", worldState);
}

export function useDoorKey(door: DoorDefinition, worldState: JsonObject, inventory: InventoryItem[]): DoorOperationResult {
  if (door.kind !== "key" || !door.keyTemplateId) throw new DoorUnavailableError("Questa porta non usa una chiave.");
  if (getDoorStatus(door, worldState) === "open") return withStatus(door, "open", worldState, inventory);
  const index = inventory.findIndex((item) => item.templateId === door.keyTemplateId && item.quantity > 0);
  if (index < 0) throw new DoorUnavailableError("Non possiedi la chiave necessaria.");
  const nextInventory = structuredClone(inventory);
  if (door.consumeKey) {
    const item = nextInventory[index];
    if (item.quantity === 1) nextInventory.splice(index, 1);
    else nextInventory[index] = { ...item, quantity: item.quantity - 1 };
  }
  return withStatus(door, "open", worldState, nextInventory);
}

export function openDoorFromDevice(door: DoorDefinition, worldState: JsonObject, deviceId: string): DoorOperationResult {
  if (door.kind !== "device" || !door.controllingDeviceId || door.controllingDeviceId !== deviceId) throw new DoorUnavailableError("Il dispositivo non controlla questa porta.");
  if (worldState["device:" + deviceId + ":activated"] !== true) throw new DoorUnavailableError("Il congegno non è stato attivato.");
  return withStatus(door, "open", worldState);
}

export function closeDoor(door: DoorDefinition, worldState: JsonObject): DoorOperationResult {
  if (getDoorStatus(door, worldState) === "locked") throw new DoorUnavailableError("Una porta bloccata non può essere chiusa tramite questo comando.");
  return withStatus(door, "closed", worldState);
}
// Il contenuto di gioco usa getDoorStatus per associare lo stato persistente allo sprite della porta.
