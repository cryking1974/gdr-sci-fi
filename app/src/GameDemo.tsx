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
    const next: string[] = [];
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      const q = { x: p.x + x, y: p.y + y };
      if (isOpen(q)) next.push(key(q));
    }
    setVisited((old) => Array.from(new Set([...old, ...next])));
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
            return <i key={id} className={id === key(position) ? "map-cell player-cell" : cell === "#" ? (seen ? "map-cell map-wall seen" : "map-cell map-hidden") : seen ? "map-cell map-floor" : "map-cell map-hidden"} />;
          }))}</span>
        </button>
      </section>

      <section className="demo-world" aria-label="Visuale in prima persona">
        <div className="world-meta"><span>AVAMPOSTO ABBANDONATO</span><span>{DIR_NAMES[facing]} · {position.x + 1}:{position.y + 1}</span></div>
        <div className="dungeon-view">
          <svg className="dungeon-svg" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Corridoio di pietra visto in prima persona">
            <defs>
              <linearGradient id="ceiling" x2="0" y2="1"><stop stopColor="#111a24"/><stop offset="1" stopColor="#35404a"/></linearGradient>
              <linearGradient id="leftWall" x2="1" y2="0"><stop stopColor="#101820"/><stop offset="1" stopColor="#58616a"/></linearGradient>
              <linearGradient id="rightWall" x2="0" y2="0"><stop stopColor="#111a22"/><stop offset="1" stopColor="#4a555f"/></linearGradient>
              <linearGradient id="floor" x2="0" y2="1"><stop stopColor="#51545a"/><stop offset="1" stopColor="#171d23"/></linearGradient>
              <radialGradient id="glow"><stop stopColor="#d99a54" stopOpacity=".5"/><stop offset="1" stopColor="#d99a54" stopOpacity="0"/></radialGradient>
            </defs>
            <rect width="1000" height="560" fill="#101820"/>
            <polygon points="0,0 1000,0 650,170 350,170" fill="url(#ceiling)"/>
            <polygon points="0,0 350,170 350,390 0,560" fill="url(#leftWall)"/>
            <polygon points="1000,0 650,170 650,390 1000,560" fill="url(#rightWall)"/>
            <polygon points="0,560 350,390 650,390 1000,560" fill="url(#floor)"/>
            {sideOpenings.left && (
              <g>
                <path d="M58 245 L252 218 L252 382 L58 478 Z" fill="#080e13" stroke="#87909a" strokeWidth="5"/>
                <path d="M78 260 L232 239 L232 367 L78 451 Z" fill="#26313a" stroke="#56616a" strokeWidth="4"/>
                <path d="M232 239 L252 218 L252 382 L232 367" fill="#111a22"/>
              </g>
            )}
            {sideOpenings.right && (
              <g>
                <path d="M942 245 L748 218 L748 382 L942 478 Z" fill="#080e13" stroke="#87909a" strokeWidth="5"/>
                <path d="M922 260 L768 239 L768 367 L922 451 Z" fill="#26313a" stroke="#56616a" strokeWidth="4"/>
                <path d="M768 239 L748 218 L748 382 L768 367" fill="#111a22"/>
              </g>
            )}
            {nearby ? (
              <g>
                <rect x="350" y="170" width="300" height="220" fill="#17212a" stroke="#78818a" strokeWidth="7"/>
                <rect x="385" y="190" width="230" height="200" fill="#202a32" stroke="#4d5962" strokeWidth="5"/>
                <path d="M385 190 L500 215 L615 190 M385 390 L500 365 L615 390" fill="none" stroke="#66717a" strokeWidth="3"/>
                <path d="M430 390 L460 240 L540 240 L570 390" fill="none" stroke="#9a754f" strokeOpacity=".55" strokeWidth="3"/>
                <text x="500" y="300" textAnchor="middle" fill="#d5c6ad" fontSize="18" letterSpacing="5" opacity=".6">PASSAGGIO APERTO</text>
              </g>
            ) : (
              <g>
                <rect x="350" y="170" width="300" height="220" fill="#41474d" stroke="#78818a" strokeWidth="8"/>
                <path d="M365 185 H635 V375 H365 Z M365 250 H635 M365 315 H635 M440 185 V375 M560 185 V375" fill="none" stroke="#202a32" strokeWidth="7"/>
                <path d="M385 205 L480 230 L480 350 L385 370 M615 205 L520 230 L520 350 L615 370" fill="none" stroke="#727b82" strokeWidth="4"/>
                <text x="500" y="290" textAnchor="middle" fill="#c6b59d" fontSize="18" letterSpacing="4" opacity=".7">PARETE DI PIETRA</text>
              </g>
            )}
            <path d="M0 180 L350 245 M1000 180 L650 245 M0 390 L350 330 M1000 390 L650 330" stroke="#87909a" strokeOpacity=".22" strokeWidth="3"/>
            <path d="M0 80 L350 205 M1000 80 L650 205 M0 500 L350 375 M1000 500 L650 375" stroke="#070d12" strokeWidth="12" opacity=".55"/>
            <ellipse cx="500" cy="275" rx="260" ry="180" fill="url(#glow)"/>
            <path d="M70 115 l35 -28 20 34 -35 24z M875 115 l35 -28 20 34 -35 24z" fill="#9a6337" stroke="#d09a5e" strokeWidth="4"/>
            <path d="M100 560 L430 390 M250 560 L470 390 M750 560 L530 390 M900 560 L570 390" stroke="#9ba0a2" strokeOpacity=".22" strokeWidth="2"/>
            <g fill="#aeb6ba" opacity=".35"><path d="M80 240h90v8H80z M830 290h100v7H830z M420 70h160v5H420z"/></g>
            <text x="500" y="300" textAnchor="middle" fill="#d5c6ad" fontSize="18" letterSpacing="5" opacity=".6">SETTORE 01</text>
          </svg>
          <div className="world-vignette" />
          <div className="world-crosshair">+</div>
          <div className="world-caption">{nearby ? "PASSAGGIO RILEVATO" : "PARETE · PASSAGGIO BLOCCATO"}</div>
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
        <section className="demo-panel" onClick={(event) => event.stopPropagation()}>
          <button className="panel-close" onClick={() => setPanel(null)}>×</button>
          <span className="panel-kicker">INTERFACCIA CONTESTUALE</span>
          <h2>{panel === "map" ? "Mappa del settore" : panel === "skills" ? "Abilità" : panel === "items" ? "Inventario" : "Combattimento"}</h2>
          {panel === "map" ? <p>Le celle illuminate sono già state esplorate. La mappa si completa mentre avanzi.</p> :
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
