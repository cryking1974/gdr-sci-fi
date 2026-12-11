import { useCallback, useEffect, useMemo, useState } from "react";
import "./game-demo.css";

type Direction = 0 | 1 | 2 | 3;
type Panel = "attack" | "skills" | "items" | "map" | null;
type Point = { x: number; y: number };

const MAP = [
  "###########",
  "#.........#",
  "#.###.....#",
  "#...#..##.#",
  "###.#.....#",
  "#...#.###.#",
  "#.....#...#",
  "#.##..#...#",
  "#........#",
  "###########"
];
const DELTAS: Record<Direction, Point> = {
  0: { x: 0, y: -1 }, 1: { x: 1, y: 0 }, 2: { x: 0, y: 1 }, 3: { x: -1, y: 0 }
};
const DIR_NAMES = ["NORD", "EST", "SUD", "OVEST"];

function key(p: Point) { return `${p.x},${p.y}`; }
function isOpen(p: Point) { return MAP[p.y]?.[p.x] === "."; }

export default function GameDemo({ characterName, onExit }: { characterName: string; onExit: () => void }) {
  const [position, setPosition] = useState<Point>({ x: 5, y: 8 });
  const [facing, setFacing] = useState<Direction>(0);
  const [visited, setVisited] = useState<string[]>(["5,8"]);
  const [hp] = useState(86);
  const [mp, setMp] = useState(42);
  const [panel, setPanel] = useState<Panel>(null);
  const [notice, setNotice] = useState("Ti trovi nell'Avamposto abbandonato. Esplora il complesso.");
  const [attacks, setAttacks] = useState(0);

  const reveal = useCallback((p: Point) => {
    if (!isOpen(p)) return;
    const discoveredCell = key(p);
    setVisited((old) => old.includes(discoveredCell) ? old : [...old, discoveredCell]);
  }, []);

  const move = useCallback((step: number) => {
    const delta = DELTAS[facing];
    const target = { x: position.x + delta.x * step, y: position.y + delta.y * step };
    if (!isOpen(target)) {
      setNotice("Il passaggio è bloccato. Devi trovare un'altra strada.");
      return;
    }
    setPosition(target);
    reveal(target);
    setNotice(step > 0 ? "Ti sposti in avanti." : "Indietreggi con cautela.");
  }, [facing, position, reveal]);

  const turn = useCallback((amount: number) => {
    setFacing((old) => ((old + amount + 4) % 4) as Direction);
    setNotice(amount < 0 ? "Ruoti a sinistra." : "Ruoti a destra.");
  }, []);

  const interact = useCallback(() => {
    const d = DELTAS[facing];
    const target = { x: position.x + d.x, y: position.y + d.y };
    if (!isOpen(target)) setNotice("Davanti a te c'è una parete di pietra. Nessuna interazione disponibile.");
    else setNotice("Non rilevi nulla da attivare in questo punto.");
  }, [facing, position]);

  const attack = useCallback(() => {
    setAttacks((n) => n + 1);
    setMp((n) => Math.max(0, n - 2));
    setNotice("Colpo di prova eseguito. Il sistema di combattimento è in preparazione.");
    setPanel(null);
  }, []);

  const handleKey = useCallback((event: KeyboardEvent) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", " "].includes(event.key)) event.preventDefault();
    if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") move(1);
    else if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") move(-1);
    else if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") turn(-1);
    else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") turn(1);
    else if (event.key === " " || event.key.toLowerCase() === "e") interact();
    else if (event.key.toLowerCase() === "f") attack();
  }, [attack, interact, move, turn]);

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleKey]);

  const nearby = useMemo(() => {
    const d = DELTAS[facing];
    return isOpen({ x: position.x + d.x, y: position.y + d.y });
  }, [facing, position]);

  const sideOpenings = useMemo(() => {
    const leftDirection = DELTAS[((facing + 3) % 4) as Direction];
    const rightDirection = DELTAS[((facing + 1) % 4) as Direction];
    return {
      left: isOpen({ x: position.x + leftDirection.x, y: position.y + leftDirection.y }),
      right: isOpen({ x: position.x + rightDirection.x, y: position.y + rightDirection.y })
    };
  }, [facing, position]);

  const depthView = useMemo(() => {
    const forward = DELTAS[facing];
    const left = DELTAS[((facing + 3) % 4) as Direction];
    const right = DELTAS[((facing + 1) % 4) as Direction];
    return [1, 2, 3, 4].map((distance) => {
      const cell = { x: position.x + forward.x * distance, y: position.y + forward.y * distance };
      return {
        distance,
        open: isOpen(cell),
        leftOpen: isOpen({ x: cell.x + left.x, y: cell.y + left.y }),
        rightOpen: isOpen({ x: cell.x + right.x, y: cell.y + right.y })
      };
    });
  }, [facing, position]);

  return (
    <main className="game-demo">
      <header className="demo-topbar">
        <button className="demo-back" onClick={onExit}>← Scheda personaggio</button>
        <div className="demo-title"><span className="demo-mark">G</span><span>GDR SCI-FI <b>· SUPER ALPHA</b></span></div>
        <span className="demo-build">PROTOTIPO 0.1 · LOCALE</span>
      </header>

      <section className="demo-hud">
        <div className="demo-player">
          <div className="demo-avatar">{characterName.trim().slice(0, 1).toUpperCase()}</div>
          <div className="demo-vitals">
            <strong>{characterName}</strong><small>LV 01 · ESPLORATORE</small>
            <div className="vital-line"><span>HP</span><i><b className="hp-fill" style={{ width: hp + "%" }} /></i><em>{hp}/100</em></div>
            <div className="vital-line"><span>MP</span><i><b className="mp-fill" style={{ width: mp + "%" }} /></i><em>{mp}/100</em></div>
          </div>
        </div>
        <button className="demo-map" onClick={() => setPanel(panel === "map" ? null : "map")} aria-label="Apri minimappa">
          <span className="map-label">MINIMAPPA <small>ESPLORAZIONE</small></span>
          <span className="map-grid">{MAP.map((line, y) => line.split("").map((cell, x) => {
            const id = `${x},${y}`;
            const seen = visited.includes(id);
            return <i key={id} className={id === key(position) ? `map-cell player-cell facing-${facing}` : cell === "#" ? (seen ? "map-cell map-wall seen" : "map-cell map-hidden") : seen ? "map-cell map-floor" : "map-cell map-hidden"} />;
          }))}</span>
        </button>
      </section>

      <section className="demo-world" aria-label="Visuale in prima persona">
        <div className="world-meta"><span>AVAMPOSTO ABBANDONATO</span><span>{DIR_NAMES[facing]} · {position.x + 1}:{position.y + 1}</span></div>
        <div className="dungeon-view">
          <svg className="dungeon-svg" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Corridoio dungeon in prospettiva dinamica, con profondità e passaggi laterali">
            <defs>
              <linearGradient id="corridorCeiling" x2="0" y2="1"><stop stopColor="#111a22"/><stop offset="1" stopColor="#46535b"/></linearGradient>
              <linearGradient id="corridorLeft" x2="1" y2="0"><stop stopColor="#18232b"/><stop offset="1" stopColor="#69747a"/></linearGradient>
              <linearGradient id="corridorRight" x2="0" y2="0"><stop stopColor="#18232b"/><stop offset="1" stopColor="#626f76"/></linearGradient>
              <linearGradient id="corridorFloor" x2="0" y2="1"><stop stopColor="#73787a"/><stop offset="1" stopColor="#20282e"/></linearGradient>
              <linearGradient id="corridorGlass" x2="0" y2="1"><stop stopColor="#a8d1d8" stopOpacity=".8"/><stop offset="1" stopColor="#193747"/></linearGradient>
              <linearGradient id="corridorDoor" x2="1" y2="0"><stop stopColor="#263943"/><stop offset=".5" stopColor="#87969a"/><stop offset="1" stopColor="#26343d"/></linearGradient>
              <radialGradient id="corridorGlow"><stop stopColor="#e4c28c" stopOpacity=".28"/><stop offset="1" stopColor="#e4c28c" stopOpacity="0"/></radialGradient>
              <pattern id="stoneWall" patternUnits="userSpaceOnUse" width="142" height="290"><image href="./assets/dungeon/wall.svg" width="142" height="290" preserveAspectRatio="xMidYMid slice"/></pattern>
              <pattern id="stoneFloor" patternUnits="userSpaceOnUse" width="440" height="200"><image href="./assets/dungeon/floor.svg" width="440" height="200" preserveAspectRatio="xMidYMid slice"/></pattern>
              <pattern id="stoneCeiling" patternUnits="userSpaceOnUse" width="490" height="125"><image href="./assets/dungeon/ceiling.svg" width="490" height="125" preserveAspectRatio="xMidYMid slice"/></pattern>
              <pattern id="stoneShadow" patternUnits="userSpaceOnUse" width="100" height="295"><image href="./assets/dungeon/shadow.svg" width="100" height="295" preserveAspectRatio="xMidYMid slice"/></pattern>
            </defs>
            <rect width="1000" height="560" fill="#080f15"/>
            <polygon points="0,0 1000,0 650,158 350,158" fill="url(#stoneCeiling)"/>
            <polygon points="0,0 350,158 350,365 0,560" fill="url(#stoneWall)"/>
            <polygon points="1000,0 650,158 650,365 1000,560" fill="url(#stoneWall)"/>
            <polygon points="0,560 350,365 650,365 1000,560" fill="url(#stoneFloor)"/>
            <path d="M0 125 L350 205 M0 275 L350 275 M0 430 L350 330 M1000 125 L650 205 M1000 275 L650 275 M1000 430 L650 330" fill="none" stroke="#111b22" strokeWidth="5" opacity=".72"/>
            <path d="M0 560 L350 365 M1000 560 L650 365 M120 560 L425 365 M300 560 L465 365 M700 560 L535 365 M880 560 L575 365" fill="none" stroke="#c1c9c8" strokeWidth="2" opacity=".16"/>
            <path d="M0 0 L350 158 L650 158 L1000 0 M0 560 L350 365 L650 365 L1000 560" fill="none" stroke="#aab5b7" strokeWidth="3" opacity=".22"/>
            {depthView.map((segment, index) => {
              const frames = [
                { l: 350, t: 158, r: 650, b: 365 },
                { l: 414, t: 190, r: 586, b: 342 },
                { l: 452, t: 215, r: 548, b: 320 },
                { l: 474, t: 232, r: 526, b: 298 }
              ];
              const frame = frames[index];
              const inset = Math.max(5, 15 - index * 2);
              const il = frame.l + inset;
              const ir = frame.r - inset;
              const it = frame.t + inset;
              const ib = frame.b - inset;
              return (
                <g key={segment.distance}>
                  <path d={`M${frame.l} ${frame.t} H${frame.r} V${frame.b} H${frame.l} Z`} fill="url(#stoneWall)" stroke="#aab5b7" strokeWidth={Math.max(2, 8 - index * 1.4)}/>
                  {segment.open ? (
                    <>
                      <path d={`M${il} ${it} H${ir} V${ib} H${il} Z`} fill="#071018" stroke="#293b45" strokeWidth="3"/>
                      <path d={`M${il} ${it} L${il + (ir-il)*.22} ${it + (ib-it)*.12} V${ib} H${il} Z`} fill="url(#corridorDoor)" opacity=".92"/>
                      <path d={`M${ir} ${it} L${ir - (ir-il)*.22} ${it + (ib-it)*.12} V${ib} H${ir} Z`} fill="url(#corridorDoor)" opacity=".92"/>
                      <path d={`M${il + (ir-il)*.22} ${it + (ib-it)*.12} H${ir - (ir-il)*.22} V${ib - 4} H${il + (ir-il)*.22} Z`} fill="url(#stoneShadow)"/>
                      <path d={`M${frame.l + 5} ${frame.t + 7} L${il} ${it} M${frame.r - 5} ${frame.t + 7} L${ir} ${it}`} stroke="#d4d9d4" strokeOpacity=".35" strokeWidth="3"/>
                      {segment.leftOpen && (
                        <g>
                          <path d={`M${frame.l+8} ${frame.t+30} l-${Math.max(8, 24-index*4)} ${Math.max(8, 18-index*3)} v${Math.max(22, 72-index*12)} l${Math.max(8, 24-index*4)} -${Math.max(5, 10-index*2)} Z`} fill="#050c12" stroke="#9eaaab" strokeWidth="2"/>
                          <path d={`M${frame.l+10} ${frame.t+38} l-${Math.max(5, 14-index*2)} ${Math.max(6, 12-index*2)} v${Math.max(14, 48-index*8)}`} stroke="#d0b27d" strokeWidth="2" opacity=".7"/>
                        </g>
                      )}
                      {segment.rightOpen && (
                        <g>
                          <path d={`M${frame.r-8} ${frame.t+30} l${Math.max(8, 24-index*4)} ${Math.max(8, 18-index*3)} v${Math.max(22, 72-index*12)} l-${Math.max(8, 24-index*4)} -${Math.max(5, 10-index*2)} Z`} fill="#050c12" stroke="#9eaaab" strokeWidth="2"/>
                          <path d={`M${frame.r-10} ${frame.t+38} l${Math.max(5, 14-index*2)} ${Math.max(6, 12-index*2)} v${Math.max(14, 48-index*8)}`} stroke="#d0b27d" strokeWidth="2" opacity=".7"/>
                        </g>
                      )}
                    </>
                  ) : (
                    <>
                      <path d={`M${il} ${it} H${ir} V${ib} H${il} Z`} fill="url(#stoneWall)" stroke="#25343d" strokeWidth="4"/>
                      <path d={`M${il+5} ${it+5} L${ir-5} ${ib-5} M${ir-5} ${it+5} L${il+5} ${ib-5}`} stroke="#0a1117" strokeOpacity=".28" strokeWidth="2"/>
                    </>
                  )}
                </g>
              );
            })}
            <ellipse cx="500" cy="275" rx="340" ry="230" fill="url(#corridorGlow)"/>
            <g fill="#9a6337" stroke="#d09a5e" strokeWidth="3">
              <path d="M76 117 l27 -25 18 29 -28 22z"/>
              <path d="M879 117 l27 -25 18 29 -28 22z"/>
            </g>
            <path d="M0 0 L350 158 M1000 0 L650 158" stroke="#080d12" strokeWidth="10" opacity=".65"/>
          </svg>
          <div className="world-vignette" />
          <div className="world-crosshair">+</div>
        </div>
        <div className="demo-message" aria-live="polite"><span>COMUNICAZIONE</span>{notice}</div>
      </section>

      <section className="demo-controls">
        <div className="move-cluster">
          <span className="control-caption">MOVIMENTO <small>WASD / FRECCE</small></span>
          <div className="direction-pad">
            <span />
            <button onClick={() => move(1)} aria-label="Avanti">↑</button>
            <span />
            <button onClick={() => turn(-1)} aria-label="Ruota a sinistra">↶</button>
            <button onClick={() => move(-1)} aria-label="Indietro">↓</button>
            <button onClick={() => turn(1)} aria-label="Ruota a destra">↷</button>
          </div>
        </div>
        <div className="action-cluster">
          <span className="control-caption">AZIONI <small>F ATTACCO · E INTERAZIONE</small></span>
          <div className="action-buttons">
            <button onClick={attack}><b>⚔</b><span>Attacco</span></button>
            <button onClick={() => { setPanel(panel === "skills" ? null : "skills"); }}><b>✧</b><span>Abilità</span></button>
            <button onClick={() => setPanel(panel === "items" ? null : "items")}><b>▣</b><span>Items</span></button>
            <button onClick={interact}><b>◉</b><span>Usa</span></button>
          </div>
        </div>
      </section>

      {panel && <div className="demo-panel-backdrop" onClick={() => setPanel(null)}>
        <section className={`demo-panel ${panel === "map" ? "demo-map-panel" : ""}`} onClick={(event) => event.stopPropagation()}>
          <button className="panel-close" onClick={() => setPanel(null)}>×</button>
          <span className="panel-kicker">INTERFACCIA CONTESTUALE</span>
          <h2>{panel === "map" ? "Mappa del settore" : panel === "skills" ? "Abilità" : panel === "items" ? "Inventario" : "Combattimento"}</h2>
          {panel === "map" ? (
            <>
              <p className="expanded-map-caption">SETTORE ESPLORATO · {visited.length} CELLE SCOPERTE</p>
              <div className="expanded-map-grid" aria-label="Mappa delle celle esplorate">
                {MAP.map((line, y) => line.split("").map((cell, x) => {
                  const id = `${x},${y}`;
                  const seen = visited.includes(id);
                  const className = id === key(position)
                    ? `map-cell player-cell facing-${facing}`
                    : cell === "#" ? (seen ? "map-cell map-wall seen" : "map-cell map-hidden")
                    : seen ? "map-cell map-floor" : "map-cell map-hidden";
                  return <i key={id} className={className} />;
                }))}
              </div>
              <p className="expanded-map-legend"><span><i className="legend-player" /> Tu</span><span><i className="legend-floor" /> Esplorato</span><span><i className="legend-hidden" /> Ignoto</span></p>
            </>
          ) :
            panel === "skills" ? <p>Le abilità del personaggio verranno collegate al sistema competenze. Punti MP disponibili: {mp}.</p> :
            panel === "items" ? <p>Inventario vuoto. Gli oggetti raccolti appariranno qui.</p> :
            <p>Attacchi di prova eseguiti: {attacks}. Il combattimento completo non è ancora implementato.</p>}
          <button className="panel-action" onClick={() => setPanel(null)}>Chiudi</button>
        </section>
      </div>}
      <footer className="demo-footer"><span>ALPHA DIMOSTRATIVA · DATI NON PERSISTENTI</span><span>Movimento su griglia · visuale fissa · HUD responsive</span></footer>
    </main>
  );
}
