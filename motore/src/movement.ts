import { GameStateValidationError, findRun, updateRunPosition, type CardinalDirection, type GameState } from "./game-state.js";
export interface GridCell { x: number; y: number; }
/** Griglia rettangolare: origine in alto a sinistra; nord diminuisce Y. */
export interface GridMap { id: string; width: number; height: number; blockedCells: GridCell[]; }
export type MovementDirection = "forward" | "backward";
export type TurnDirection = "left" | "right";
export interface MovementResult { state: GameState; moved: boolean; reason?: "blocked" | "map-mismatch"; }
const DIRECTIONS: CardinalDirection[] = ["north", "east", "south", "west"];
const OFFSETS: Record<CardinalDirection, GridCell> = {
  north: { x: 0, y: -1 }, east: { x: 1, y: 0 },
  south: { x: 0, y: 1 }, west: { x: -1, y: 0 }
};
function validateMap(map: GridMap): void {
  if (!map || typeof map.id !== "string" || !map.id.trim()) throw new GameStateValidationError("La mappa deve avere un identificativo valido.");
  if (!Number.isInteger(map.width) || map.width <= 0 || !Number.isInteger(map.height) || map.height <= 0) throw new GameStateValidationError("Larghezza e altezza della mappa devono essere interi positivi.");
  if (!Array.isArray(map.blockedCells)) throw new GameStateValidationError("Le celle bloccate devono essere una lista.");
  for (const cell of map.blockedCells) {
    if (!cell || !Number.isInteger(cell.x) || !Number.isInteger(cell.y) || cell.x < 0 || cell.y < 0 || cell.x >= map.width || cell.y >= map.height) throw new GameStateValidationError("La mappa contiene una cella bloccata non valida.");
  }
}
function isBlocked(map: GridMap, x: number, y: number): boolean {
  return x < 0 || y < 0 || x >= map.width || y >= map.height || map.blockedCells.some(cell => cell.x === x && cell.y === y);
}
/** Muove di una cella. Muri e bordi bloccano il passo senza generare errori. */
export function moveRun(state: GameState, runId: string, map: GridMap, direction: MovementDirection = "forward"): MovementResult {
  validateMap(map);
  if (direction !== "forward" && direction !== "backward") throw new GameStateValidationError("Direzione di movimento non valida.");
  const run = findRun(state, runId);
  if (!run) throw new GameStateValidationError(`Partita non trovata: ${runId}.`);
  if (run.status !== "active") throw new GameStateValidationError("È possibile muovere soltanto una partita attiva.");
  if (run.position.mapId !== map.id) return { state, moved: false, reason: "map-mismatch" };
  const offset = OFFSETS[run.position.facing];
  const sign = direction === "forward" ? 1 : -1;
  const x = run.position.x + offset.x * sign;
  const y = run.position.y + offset.y * sign;
  if (isBlocked(map, x, y)) return { state, moved: false, reason: "blocked" };
  return { state: updateRunPosition(state, runId, { ...run.position, x, y }), moved: true };
}
/** Ruota di 90 gradi senza cambiare la cella occupata. */
export function turnRun(state: GameState, runId: string, direction: TurnDirection): GameState {
  if (direction !== "left" && direction !== "right") throw new GameStateValidationError("Direzione di rotazione non valida.");
  const run = findRun(state, runId);
  if (!run) throw new GameStateValidationError(`Partita non trovata: ${runId}.`);
  if (run.status !== "active") throw new GameStateValidationError("È possibile ruotare soltanto una partita attiva.");
  const current = DIRECTIONS.indexOf(run.position.facing);
  const next = (current + (direction === "right" ? 1 : 3)) % 4;
  return updateRunPosition(state, runId, { ...run.position, facing: DIRECTIONS[next]! });
}
