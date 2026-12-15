import { useCallback, useEffect, useMemo, useState } from "react";
import "./game-demo.css";
import type { Character } from "../../motore/src/index";

type Tile = "wall" | "floor" | "water" | "grass" | "exit";
type BattleAction = "attack" | "skill" | "item" | "defend";
type Enemy = { x: number; y: number; name: string; hp: number; maxHp: number };
type BattleState = { enemyHp: number; playerHp: number; playerMp: number; log: string[]; defending: boolean; ended: boolean };
type GeneralMenuView = "menu" | "adventure" | "app";
const APP_VERSION = "0.1.0";
const ADVENTURE_TITLE = "Avamposto abbandonato";

type DemoSave = { position: {x:number;y:number}; hp:number; mp:number; potions:number; enemy:Enemy|null; battle:BattleState|null; message:string; moves:number; visited:string[]; heroFacing:"front"|"left"|"right"|"back"; heroFrame:number };

const MAP: Tile[][] = [
  ["wall","wall","wall","wall","wall","wall","wall","wall","wall","wall","wall","wall","wall"],
  ["wall","grass","grass","grass","grass","grass","grass","grass","grass","grass","grass","grass","wall"],
  ["wall","grass","floor","floor","floor","floor","grass","grass","floor","floor","floor","grass","wall"],
  ["wall","grass","floor","wall","wall","floor","grass","grass","floor","floor","floor","grass","wall"],
  ["wall","grass","floor","floor","wall","floor","floor","floor","floor","wall","floor","grass","wall"],
  ["wall","grass","grass","floor","floor","floor","grass","grass","floor","wall","floor","grass","wall"],
  ["wall","wall","grass","grass","grass","grass","grass","grass","floor","floor","floor","grass","wall"],
  ["wall","wall","wall","wall","wall","wall","wall","wall","wall","wall","wall","wall","wall"]
];
const START = { x: 2, y: 2 };
const ENEMY_START: Enemy = { x: 10, y: 5, name: "Predone delle rovine", hp: 34, maxHp: 34 };
const WALKABLE = new Set<Tile>(["floor", "grass", "exit"]);
const DECORATIONS: Record<string, string> = { "4:2": "▧", "7:3": "♜", "2:5": "✧", "8:6": "♨", "10:2": "✦", "5:5": "▥" };

export default function GameDemo({ character, onExit }: { character: Character; onExit: () => void }) {
  const characterName = character.name;
  const [position, setPosition] = useState(START);
  const [hp, setHp] = useState(86);
  const [mp, setMp] = useState(24);
  const [potions, setPotions] = useState(2);
  const [enemy, setEnemy] = useState<Enemy | null>(ENEMY_START);
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [message, setMessage] = useState("Avamposto abbandonato. Esplora le rovine e raggiungi il passaggio a est.");
  const [moves, setMoves] = useState(0);
  const [heroFacing, setHeroFacing] = useState<"front" | "left" | "right" | "back">("front");
  const [heroFrame, setHeroFrame] = useState(0);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [characterTab, setCharacterTab] = useState<"hero" | "equip" | "skills" | "items" | "extra1" | "extra2">("hero");
  const [generalMenuOpen, setGeneralMenuOpen] = useState(false);
  const [generalMenuView, setGeneralMenuView] = useState<GeneralMenuView>("menu");
  const [confirmExit, setConfirmExit] = useState(false);
  const [largeMapOpen, setLargeMapOpen] = useState(false);
  const [visited, setVisited] = useState<Set<string>>(() => new Set([`${START.x}:${START.y}`]));
  const [saveMessage, setSaveMessage] = useState("");

  const startBattle = useCallback(() => {
    if (!enemy || battle) return;
    setBattle({ enemyHp: enemy.hp, playerHp: hp, playerMp: mp, log: [`${enemy.name} ti sbarra la strada!`, "È il tuo turno."], defending: false, ended: false });
    setMessage("Un nemico ti ha individuato!");
  }, [enemy, battle, hp, mp]);

  const move = useCallback((dx: number, dy: number) => {
    if (battle || inventoryOpen || generalMenuOpen || largeMapOpen) return;
    setHeroFacing(dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "back" : "front");
    setHeroFrame(value => (value + 1) % 4);
    const nx = position.x + dx;
    const ny = position.y + dy;
    const tile = MAP[ny]?.[nx];
    if (!tile || !WALKABLE.has(tile)) {
      setMessage("Il passaggio è bloccato.");
      return;
    }
    if (enemy && nx === enemy.x && ny === enemy.y) {
      startBattle();
      return;
    }
    setPosition({ x: nx, y: ny });
    setVisited(current => new Set(current).add(`${nx}:${ny}`));
    setMoves(value => value + 1);
    setMessage(tile === "exit" ? "Hai raggiunto il passaggio. La demo continua a esplorazione libera." : "Esplorazione in corso.");
  }, [battle, inventoryOpen, generalMenuOpen, largeMapOpen, position, enemy, startBattle]);

  const finishTurn = useCallback((next: BattleState, actionText: string) => {
    if (next.enemyHp <= 0) {
      setBattle({ ...next, ended: true, log: [...next.log, actionText, `${enemy?.name ?? "Il nemico"} è stato sconfitto. Vittoria!`] });
      setHp(next.playerHp);
      setMp(next.playerMp);
      setEnemy(null);
      setMessage("Vittoria! Il passaggio è libero. Puoi tornare a esplorare.");
      return;
    }
    const damage = next.defending ? 3 : 7;
    const remainingHp = Math.max(0, next.playerHp - damage);
    const log = [...next.log, actionText, `${enemy?.name ?? "Il nemico"} contrattacca: ${damage} danni.`];
    if (remainingHp <= 0) {
      setBattle({ ...next, playerHp: 0, ended: true, log: [...log, "Sei stato sconfitto."] });
      setHp(0);
      setMessage("Sei stato sconfitto. La demo può essere riavviata tornando al dossier.");
    } else {
      setBattle({ ...next, playerHp: remainingHp, defending: false, log: [...log, "È di nuovo il tuo turno."] });
      setHp(remainingHp);
      setMp(next.playerMp);
    }
  }, [enemy]);

  const act = useCallback((action: BattleAction) => {
    if (!battle || battle.ended) return;
    if (action === "skill" && battle.playerMp < 6) {
      setBattle(old => old ? { ...old, log: [...old.log, "MP insufficienti."] } : old);
      return;
    }
    if (action === "item" && potions <= 0) {
      setBattle(old => old ? { ...old, log: [...old.log, "Non hai pozioni."] } : old);
      return;
    }
    let next = { ...battle, log: [...battle.log] };
    let text = "";
    if (action === "attack") {
      next.enemyHp = Math.max(0, next.enemyHp - 10);
      text = "Attacco: infliggi 10 danni.";
    } else if (action === "skill") {
      next.enemyHp = Math.max(0, next.enemyHp - 18);
      next.playerMp -= 6;
      text = "Impulso energetico: infliggi 18 danni. -6 MP.";
    } else if (action === "item") {
      next.playerHp = Math.min(86, next.playerHp + 28);
      setPotions(value => value - 1);
      text = "Usi una pozione e recuperi fino a 28 HP.";
    } else {
      next.defending = true;
      text = "Ti metti in difesa: il prossimo attacco sarà ridotto.";
    }
    finishTurn(next, text);
  }, [battle, potions, finishTurn]);

  const handleKey = useCallback((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      if (confirmExit) setConfirmExit(false);
      else if (generalMenuOpen) setGeneralMenuOpen(false);
      else if (inventoryOpen) setInventoryOpen(false);
      else if (largeMapOpen) setLargeMapOpen(false);
      return;
    }
    if (battle || inventoryOpen || generalMenuOpen || largeMapOpen) return;
    const key = event.key.toLowerCase();
    const directions: Record<string, [number, number]> = {
      arrowup: [0,-1], w: [0,-1], arrowdown: [0,1], s: [0,1],
      arrowleft: [-1,0], a: [-1,0], arrowright: [1,0], d: [1,0]
    };
    const delta = directions[key];
    if (delta) {
      event.preventDefault();
      move(delta[0], delta[1]);
    }
  }, [battle, confirmExit, generalMenuOpen, inventoryOpen, largeMapOpen, move]);

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleKey]);

  const createSave = useCallback((): DemoSave => ({
    position, hp, mp, potions, enemy, battle, message, moves,
    visited: [...visited], heroFacing, heroFrame
  }), [position,hp,mp,potions,enemy,battle,message,moves,visited,heroFacing,heroFrame]);

  const saveGame = useCallback((quick = false) => {
    try {
      window.localStorage.setItem(quick ? "gdr-demo-quicksave" : "gdr-demo-save", JSON.stringify(createSave()));
      setSaveMessage(quick ? "Quicksave completato." : "Partita salvata.");
    } catch {
      setSaveMessage("Salvataggio non riuscito su questo dispositivo.");
    }
  }, [createSave]);

  const loadGame = useCallback((quick = false) => {
    try {
      const raw = window.localStorage.getItem(quick ? "gdr-demo-quicksave" : "gdr-demo-save");
      if (!raw) { setSaveMessage(quick ? "Nessun quicksave disponibile." : "Nessun salvataggio disponibile."); return; }
      const data = JSON.parse(raw) as DemoSave;
      if (!data.position || typeof data.hp !== "number" || !Array.isArray(data.visited)) {
        setSaveMessage("Il salvataggio non è valido."); return;
      }
      setPosition(data.position); setHp(data.hp); setMp(data.mp); setPotions(data.potions);
      setEnemy(data.enemy); setBattle(data.battle); setMessage(data.message); setMoves(data.moves);
      setVisited(new Set(data.visited)); setHeroFacing(data.heroFacing); setHeroFrame(data.heroFrame);
      setSaveMessage(quick ? "Quicksave caricato." : "Partita caricata.");
    } catch {
      setSaveMessage("Impossibile leggere il salvataggio.");
    }
  }, []);

  const mapRows = useMemo(() => MAP.map((row, y) => row.map((tile, x) => {
    const isPlayer = position.x === x && position.y === y;
    const isEnemy = !!enemy && enemy.x === x && enemy.y === y;
    return { tile, x, y, isPlayer, isEnemy, decoration: DECORATIONS[`${x}:${y}`] ?? "" };
  })), [position, enemy]);

  return (
    <main className="game2d">
      <header className="game2d-top">
        <button className="game2d-back" onClick={() => { setGeneralMenuView("menu"); setConfirmExit(false); setGeneralMenuOpen(true); }}>☰ MENU</button>
        <div className="game2d-brand"><b>GDR</b> · SUPER ALPHA 2D</div>
        <span className="game2d-tag">PROTOTIPO GIOCABILE</span>
      </header>

      <section className="game2d-hud">
        <button className="game2d-identity game2d-profile-button" onClick={() => { setConfirmExit(false); setInventoryOpen(true); }} aria-label="Apri profilo e inventario"><span className="game2d-avatar">{characterName.trim().slice(0,1).toUpperCase()}</span><span><strong>{characterName}</strong><small>PROFILO · INVENTARIO</small></span></button>
        <div className="game2d-bars">
          <div className="game2d-bar"><span>HP</span><i><b className="hp" style={{width: `${Math.max(0,hp)/86*100}%`}} /></i><em>{hp}/86</em></div>
          <div className="game2d-bar"><span>MP</span><i><b className="mp" style={{width: `${mp/24*100}%`}} /></i><em>{mp}/24</em></div>
        </div>
        <div className="game2d-inventory"><span>POZIONI</span><b>✚ {potions}</b></div>
      </section>

      {!battle ? (
        <section className="game2d-explore">
          <div className="game2d-map-heading"><span>AVAMPOSTO ABBANDONATO</span><small>POSIZIONE {position.x + 1}:{position.y + 1} · PASSI {moves}</small><button className="minimap-toggle" onClick={() => setLargeMapOpen(true)} aria-label="Apri mappa grande">MAPPA</button></div>
          <div className="game2d-map-wrap">
            <button className="game2d-minimap" onClick={() => setLargeMapOpen(true)} aria-label="Apri minimappa"> <strong>MAPPA</strong><span className="minimap-grid">{MAP.flatMap((row,y)=>row.map((tile,x)=><i key={`${x}-${y}`} className={`${visited.has(`${x}:${y}`) ? `mini-${tile}` : "mini-unknown"} ${position.x===x&&position.y===y?"mini-player":""}`} />))}</span></button>
            <div className="game2d-map" style={{gridTemplateColumns: `repeat(${MAP[0].length}, var(--tile-size))`, gridTemplateRows: `repeat(${MAP.length}, var(--tile-size))`, "--player-x": position.x, "--player-y": position.y} as React.CSSProperties}>
              {mapRows.flat().map(cell => <div key={`${cell.x}-${cell.y}`} className={`tile tile-${cell.tile}`}>
                {cell.isPlayer && <span className={`sprite-player facing-${heroFacing}`} aria-label={`Protagonista ${characterName}`}><i className="hero-atlas-frame" style={{ backgroundPosition: `${heroFrame * 100 / 3}% ${(heroFacing === "front" ? 0 : heroFacing === "left" ? 1 : heroFacing === "right" ? 2 : 3) * 100 / 3}%` } as React.CSSProperties} /></span>}
                {cell.isEnemy && <span className="sprite-enemy" aria-label="Nemico">♟</span>}
              </div>)}
            </div>
          </div>
          <p className="game2d-message" aria-live="polite">{message}</p>
          <div className="game2d-explore-controls">
            <div className="game2d-dpad" aria-label="Controlli movimento">
              <button onClick={() => move(0,-1)} aria-label="Muovi a nord">▲</button>
              <button onClick={() => move(-1,0)} aria-label="Muovi a ovest">◀</button>
              <button onClick={() => move(0,1)} aria-label="Muovi a sud">▼</button>
              <button onClick={() => move(1,0)} aria-label="Muovi a est">▶</button>
            </div>
            <div className="game2d-hint"><b>ESPLORAZIONE</b><span>Frecce direzionali o WASD</span><span>Raggiungi il nemico sulla mappa per iniziare lo scontro.</span></div>
          </div>
        </section>
      ) : (
        <section className="battle-screen">
          <div className="battle-heading"><span>INCONTRO · COMBATTIMENTO A TURNI</span><small>{battle.ended ? "SCONTRO CONCLUSO" : "TURNO DEL GIOCATORE"}</small></div>
          <div className="battle-arena">
            <div className="battle-enemy">
              <div className="battle-monster"><i>☠</i><b /><span /></div><strong>{enemy?.name ?? "Nemico"}</strong>
              <div className="battle-hp"><i><b style={{width: `${battle.enemyHp/34*100}%`}} /></i><small>{battle.enemyHp} / 34 HP</small></div>
            </div>
            <div className="battle-hero"><span className="battle-hero-sprite facing-left" aria-label={`Protagonista ${characterName}`}><i className="hero-atlas-frame" style={{ backgroundPosition: "0% 33.3333%" } as React.CSSProperties} /></span><strong>{characterName}</strong><small>HP {battle.playerHp} · MP {battle.playerMp}</small></div>
          </div>
          <div className="battle-bottom">
            <div className="battle-log" aria-live="polite">{battle.log.slice(-4).map((line, index) => <p key={index}>{line}</p>)}</div>
            <div className="battle-actions">
              {battle.ended ? <button className="battle-action primary" onClick={() => {setBattle(null);setMessage(battle.playerHp > 0 ? "Lo scontro è terminato. Prosegui l'esplorazione." : "Sconfitta. Puoi tornare al dossier.");}}>Torna alla mappa</button> : <>
                <button className="battle-action primary" onClick={() => act("attack")}>⚔ Attacca</button>
                <button className="battle-action" onClick={() => act("skill")} disabled={battle.playerMp < 6}>✦ Impulso · 6 MP</button>
                <button className="battle-action" onClick={() => act("item")} disabled={potions <= 0 || battle.playerHp >= 86}>✚ Pozione · {potions}</button>
                <button className="battle-action" onClick={() => act("defend")}>▣ Difendi</button>
              </>}
            </div>
          </div>
        </section>
      )}
      {generalMenuOpen && <div className="game-overlay general-menu-overlay" role="dialog" aria-modal="true" aria-label="Menu generale">
        <section className="general-menu-panel">
          <header>
            <div><small>GDR SCI-FI · MENU GENERALE</small><h2>{generalMenuView === "menu" ? "Menu" : generalMenuView === "adventure" ? "Informazioni avventura" : "Versione applicazione"}</h2></div>
            <button onClick={() => { setConfirmExit(false); setGeneralMenuOpen(false); }} aria-label="Chiudi menu">✕</button>
          </header>
          {generalMenuView === "menu" ? (
            <>
              <nav className="general-menu-options" aria-label="Opzioni generali">
                <button className="general-menu-resume" onClick={() => setGeneralMenuOpen(false)}><span>▶</span><span><b>Riprendi partita</b><small>Chiudi il menu e continua a giocare</small></span></button>
                <button onClick={() => setGeneralMenuView("adventure")}><span>▤</span><span><b>Informazioni avventura</b><small>Dettagli e stato della release</small></span></button>
                <button onClick={() => setGeneralMenuView("app")}><span>ⓘ</span><span><b>Versione applicazione</b><small>Informazioni tecniche dell'app</small></span></button>
                <button className="general-menu-exit" onClick={() => setConfirmExit(true)}><span>↩</span><span><b>Torna al titolo</b><small>Esci dalla partita e torna all'archivio</small></span></button>
              </nav>
              {confirmExit && <div className="general-menu-confirm" role="alert">
                <b>Uscire dalla partita?</b>
                <p>La sessione corrente non salvata andrà persa. Puoi usare Salva o Quicksave dal menu personaggio prima di uscire.</p>
                <div><button onClick={() => setConfirmExit(false)}>Resta nella partita</button><button className="confirm-exit-button" onClick={onExit}>Esci al titolo</button></div>
              </div>}
            </>
          ) : generalMenuView === "adventure" ? (
            <div className="general-menu-info">
              <div className="general-menu-info-row"><span>AVVENTURA</span><b>{ADVENTURE_TITLE}</b></div>
              <div className="general-menu-info-row"><span>STATO RELEASE</span><b>SUPER ALPHA · DEMO</b></div>
              <p>Prototipo di esplorazione 2D tile-based con combattimento a turni. Questa build serve a verificare interfaccia e ciclo di gioco; non rappresenta una release narrativa completa.</p>
              <button className="general-menu-back" onClick={() => { setConfirmExit(false); setGeneralMenuView("menu"); }}>← Torna al menu</button>
            </div>
          ) : (
            <div className="general-menu-info">
              <div className="general-menu-version">{APP_VERSION}</div>
              <div className="general-menu-info-row"><span>APPLICAZIONE</span><b>GDR SCI-FI</b></div>
              <div className="general-menu-info-row"><span>CANALE</span><b>SUPER ALPHA</b></div>
              <p>Versione applicazione. Le informazioni di release verranno aggiornate con le successive pubblicazioni.</p>
              <button className="general-menu-back" onClick={() => setGeneralMenuView("menu")}>← Torna al menu</button>
            </div>
          )}
        </section>
      </div>}
      {inventoryOpen && <div className="game-overlay" role="dialog" aria-modal="true" aria-label="Scheda personaggio"><section className="inventory-panel inventory-banner character-overlay-panel">
        <header><div><small>SCHEDA PERSONAGGIO · MENU PARTITA</small><h2>{characterName}</h2></div><button onClick={() => { setConfirmExit(false); setInventoryOpen(false); }} aria-label="Chiudi scheda">✕</button></header>
        <nav className="save-menu" aria-label="Gestione partita"><button onClick={() => saveGame(false)}>SALVA</button><button onClick={() => loadGame(false)}>CARICA</button><button onClick={() => saveGame(true)}>QUICKSAVE</button><button className="return-title" onClick={() => setConfirmExit(true)}>TORNA AL TITOLO</button></nav>
        {saveMessage && <p className="save-feedback" role="status">{saveMessage}</p>}
        {confirmExit && <div className="general-menu-confirm inventory-exit-confirm" role="alert"><b>Uscire dalla partita?</b><p>La sessione corrente non salvata andrà persa. Puoi salvare o caricare prima di uscire.</p><div><button onClick={() => setConfirmExit(false)}>Resta nella partita</button><button className="confirm-exit-button" onClick={onExit}>Esci al titolo</button></div></div>}
        <div className="character-overlay-layout">
          <nav className="character-overlay-tabs" aria-label="Sezioni personaggio">
            <button className={characterTab==="hero"?"active":""} onClick={()=>setCharacterTab("hero")}>Eroe</button>
            <button className={characterTab==="equip"?"active":""} onClick={()=>setCharacterTab("equip")}>Equip</button>
            <button className={characterTab==="skills"?"active":""} onClick={()=>setCharacterTab("skills")}>Abilità</button>
            <button className={characterTab==="items"?"active":""} onClick={()=>setCharacterTab("items")}>Item</button>
            <button className={characterTab==="extra1"?"active":""} onClick={()=>setCharacterTab("extra1")}>Extra 1</button>
            <button className={characterTab==="extra2"?"active":""} onClick={()=>setCharacterTab("extra2")}>Extra 2</button>
          </nav>
          <div className="character-overlay-content">
            {characterTab==="hero" && <section><div className="character-overlay-meta"><div><small>LIVELLO</small><b>1</b></div><div><small>ESPERIENZA</small><b>0 XP</b></div><div><small>ORO</small><b>0</b></div></div><h3>CARATTERISTICHE</h3><div className="character-overlay-attributes">{(["forza","destrezza","costituzione","intelligenza","saggezza","carisma"] as const).map(key=><div key={key}><span>{{forza:"Forza",destrezza:"Destrezza",costituzione:"Costituzione",intelligenza:"Intelligenza",saggezza:"Saggezza",carisma:"Carisma"}[key]}</span><b>{character.attributes[key]}</b></div>)}</div></section>}
            {characterTab==="equip" && <section><h3>EQUIPAGGIAMENTO</h3><div className="character-overlay-attributes">{["Testa","Corpo","Mani","Arma","Scudo","Accessorio"].map(slot=><div key={slot}><span>{slot}</span><b>Vuoto</b></div>)}</div><p>Gli slot sono predisposti; il catalogo equipaggiamento deve ancora essere collegato.</p></section>}
            {characterTab==="skills" && <section><h3>ABILITÀ E COMPETENZE</h3>{character.skills.length===0?<p>Nessuna capacità registrata.</p>:character.skills.map(skill=><div className="character-overlay-skill" key={skill.id}><b>{skill.name}</b><small>{skill.kind==="competency"?"Competenza":"Abilità"} · {skill.origin==="starting"?"Scelta iniziale":skill.origin==="acquired"?"Acquisita":"Origine non specificata"}</small></div>)}</section>}
            {characterTab==="items" && <section><h3>INVENTARIO</h3><p>Il deposito persistente degli oggetti non è ancora collegato. Le pozioni della demo ({potions}) sono risorse temporanee della partita, non oggetti salvati nella scheda.</p></section>}
            {characterTab==="extra1" && <section><h3>EXTRA 1</h3><p>Sezione provvisoria, contenuto da definire.</p></section>}
            {characterTab==="extra2" && <section><h3>EXTRA 2</h3><p>Sezione provvisoria, contenuto da definire.</p></section>}
          </div>
        </div>
        <footer>Salvataggi locali dimostrativi su questo dispositivo. La sincronizzazione cloud arriverà con il sistema account.</footer>
      </section></div>}
      {largeMapOpen && <div className="game-overlay" role="dialog" aria-modal="true" aria-label="Mappa esplorata"><section className="large-map-panel"><header><div><small>ESPLORAZIONE</small><h2>Avamposto abbandonato</h2></div><button onClick={() => setLargeMapOpen(false)} aria-label="Chiudi mappa">✕</button></header><div className="large-map-grid" style={{gridTemplateColumns:`repeat(${MAP[0].length}, minmax(0,1fr))`}}>{MAP.flatMap((row,y)=>row.map((tile,x)=><i key={`${x}-${y}`} className={`${visited.has(`${x}:${y}`)?`mini-${tile}`:"mini-unknown"} ${position.x===x&&position.y===y?"mini-player":""}`} />))}</div><p>Le zone non ancora esplorate restano nascoste.</p></section></div>}
      <footer className="game2d-footer"><span>2D TILEMAP · TURNO A TURNI</span><span>DEMO LOCALE · PROGRESSI NON PERSISTENTI</span></footer>
    </main>
  );
}
