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
          <svg className="dungeon-svg" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ambiente interno con pareti, finestre e porte">
            <defs>
              <linearGradient id="sceneCeiling" x2="0" y2="1"><stop stopColor="#111b25"/><stop offset="1" stopColor="#34414b"/></linearGradient>
              <linearGradient id="sceneLeft" x2="1" y2="0"><stop stopColor="#17232c"/><stop offset="1" stopColor="#65717a"/></linearGradient>
              <linearGradient id="sceneRight" x2="0" y2="0"><stop stopColor="#17232c"/><stop offset="1" stopColor="#596771"/></linearGradient>
              <linearGradient id="sceneFloor" x2="0" y2="1"><stop stopColor="#62666a"/><stop offset="1" stopColor="#171e25"/></linearGradient>
              <linearGradient id="windowGlass" x2="0" y2="1"><stop stopColor="#9cc5d0" stopOpacity=".72"/><stop offset=".45" stopColor="#426d7c" stopOpacity=".62"/><stop offset="1" stopColor="#142b39"/></linearGradient>
              <linearGradient id="doorMetal" x2="1" y2="0"><stop stopColor="#263943"/><stop offset=".5" stopColor="#71818a"/><stop offset="1" stopColor="#26343d"/></linearGradient>
              <radialGradient id="sceneLight"><stop stopColor="#e0b77b" stopOpacity=".35"/><stop offset="1" stopColor="#e0b77b" stopOpacity="0"/></radialGradient>
            </defs>
            <rect width="1000" height="560" fill="#0b131b"/>
            <polygon points="0,0 1000,0 650,170 350,170" fill="url(#sceneCeiling)"/>
            <polygon points="0,0 350,170 350,390 0,560" fill="url(#sceneLeft)"/>
            <polygon points="1000,0 650,170 650,390 1000,560" fill="url(#sceneRight)"/>
            <polygon points="0,560 350,390 650,390 1000,560" fill="url(#sceneFloor)"/>
            <g stroke="#101a22" strokeWidth="5" opacity=".8" fill="none">
              <path d="M0 140 L350 205 M0 280 L350 280 M0 430 L350 345"/>
              <path d="M1000 140 L650 205 M1000 280 L650 280 M1000 430 L650 345"/>
            </g>
            <g stroke="#9ba8ad" strokeOpacity=".22" strokeWidth="3" fill="none">
              <path d="M0 180 L350 245 M1000 180 L650 245 M0 390 L350 330 M1000 390 L650 330"/>
              <path d="M100 560 L430 390 M250 560 L470 390 M750 560 L530 390 M900 560 L570 390"/>
            </g>
            {!sideOpenings.left ? (
              <g>
                <path d="M74 225 L238 245 L238 354 L74 414 Z" fill="#101a22" stroke="#9aa5aa" strokeWidth="8"/>
                <path d="M88 240 L224 257 L224 342 L88 392 Z" fill="url(#windowGlass)" stroke="#344b57" strokeWidth="5"/>
                <path d="M156 249 L156 373 M88 300 L224 300" stroke="#9aabb0" strokeWidth="5" opacity=".8"/>
                <path d="M88 240 L156 300 L224 257 M88 392 L156 300 L224 342" stroke="#d4e2e2" strokeOpacity=".22" strokeWidth="3" fill="none"/>
              </g>
            ) : (
              <g>
                <path d="M42 220 L258 207 L258 391 L42 455 Z" fill="#080e13" stroke="#9ba6ab" strokeWidth="9"/>
                <path d="M55 231 L244 220 L244 378 L55 435 Z" fill="#172b35"/>
                <path d="M58 235 L116 260 L116 415 L58 435 Z" fill="url(#doorMetal)" stroke="#8b9aa0" strokeWidth="4"/>
                <path d="M242 220 L198 249 L198 392 L242 378 Z" fill="url(#doorMetal)" stroke="#8b9aa0" strokeWidth="4"/>
                <path d="M105 322 L112 320 M205 320 L211 318" stroke="#d4b77c" strokeWidth="5" strokeLinecap="round"/>
              </g>
            )}
            {!sideOpenings.right ? (
              <g>
                <path d="M926 225 L762 245 L762 354 L926 414 Z" fill="#101a22" stroke="#9aa5aa" strokeWidth="8"/>
                <path d="M912 240 L776 257 L776 342 L912 392 Z" fill="url(#windowGlass)" stroke="#344b57" strokeWidth="5"/>
                <path d="M844 249 L844 373 M776 300 L912 300" stroke="#9aabb0" strokeWidth="5" opacity=".8"/>
                <path d="M912 240 L844 300 L776 257 M912 392 L844 300 L776 342" stroke="#d4e2e2" strokeOpacity=".22" strokeWidth="3" fill="none"/>
              </g>
            ) : (
              <g>
                <path d="M958 220 L742 207 L742 391 L958 455 Z" fill="#080e13" stroke="#9ba6ab" strokeWidth="9"/>
                <path d="M945 231 L756 220 L756 378 L945 435 Z" fill="#172b35"/>
                <path d="M758 220 L802 249 L802 392 L758 378 Z" fill="url(#doorMetal)" stroke="#8b9aa0" strokeWidth="4"/>
                <path d="M942 235 L884 260 L884 415 L942 435 Z" fill="url(#doorMetal)" stroke="#8b9aa0" strokeWidth="4"/>
                <path d="M795 320 L802 322 M877 318 L884 320" stroke="#d4b77c" strokeWidth="5" strokeLinecap="round"/>
              </g>
            )}
            {nearby ? (
              <g>
                <path d="M350 170 H650 V390 H350 Z" fill="#0b141c" stroke="#aab4b7" strokeWidth="10"/>
                <path d="M369 184 H631 V390 H369 Z" fill="#263a45" stroke="#52636c" strokeWidth="5"/>
                <path d="M389 201 H611 V390 H389 Z" fill="#0d1b25"/>
                <path d="M389 201 L445 219 L445 390 L389 390 Z" fill="url(#doorMetal)" stroke="#89979c" strokeWidth="5"/>
                <path d="M611 201 L555 219 L555 390 L611 390 Z" fill="url(#doorMetal)" stroke="#89979c" strokeWidth="5"/>
                <path d="M445 219 L500 238 L555 219" fill="none" stroke="#c1c9c7" strokeWidth="5"/>
                <path d="M445 390 L500 355 L555 390" fill="#142832" stroke="#75858b" strokeWidth="3"/>
                <path d="M416 390 L448 390 L500 252 L500 238 Z M584 390 L552 390 L500 252 L500 238 Z" fill="#a5c9ca" opacity=".12"/>
                <path d="M433 310 L433 350 M567 310 L567 350" stroke="#d2b77f" strokeWidth="5" strokeLinecap="round"/>
                <path d="M500 240 L500 390" stroke="#d7e3df" strokeOpacity=".12" strokeWidth="3"/>
              </g>
            ) : (
              <g>
                <path d="M350 170 H650 V390 H350 Z" fill="#515d63" stroke="#a5afb2" strokeWidth="9"/>
                <path d="M368 188 H632 V372 H368 Z" fill="#34434b" stroke="#27343b" strokeWidth="6"/>
                <path d="M389 208 H611 V350 H389 Z" fill="url(#windowGlass)" stroke="#a2afb1" strokeWidth="7"/>
                <path d="M500 208 V350 M389 280 H611" stroke="#243b46" strokeWidth="9"/>
                <path d="M397 216 L492 216 L492 270 L397 270 Z M508 216 L603 216 L603 270 L508 270 Z" fill="#a9cbd0" opacity=".16"/>
                <path d="M397 290 L492 290 L492 342 L397 342 Z M508 290 L603 290 L603 342 L508 342 Z" fill="#071722" opacity=".45"/>
                <path d="M375 198 L625 198 M375 360 L625 360" stroke="#d5ddda" strokeOpacity=".18" strokeWidth="4"/>
              </g>
            )}
            <path d="M0 80 L350 205 M1000 80 L650 205" stroke="#070d12" strokeWidth="12" opacity=".55"/>
            <path d="M0 500 L350 375 M1000 500 L650 375" stroke="#9ba0a2" strokeOpacity=".18" strokeWidth="3"/>
            <ellipse cx="500" cy="275" rx="310" ry="210" fill="url(#sceneLight)"/>
            <g fill="#9a6337" stroke="#d09a5e" strokeWidth="3">
              <path d="M76 117 l27 -25 18 29 -28 22z"/>
              <path d="M879 117 l27 -25 18 29 -28 22z"/>
            </g>
            <path d="M100 560 L430 390 M250 560 L470 390 M750 560 L530 390 M900 560 L570 390" stroke="#c3c9c7" strokeOpacity=".16" strokeWidth="2"/>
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
