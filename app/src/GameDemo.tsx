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
          <img className="dungeon-art" src="./assets/dungeon/corridor-classic.webp" alt="Corridoio medievale in pietra, illuminato da torce, con archi e passaggi laterali" />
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
