import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./game-demo.css";
import type { Character } from "../../motore/src/character";
import { executeInteractionAction, getInteractionOptions, createCatalogRegistry, createEncounter, startEncounter, setEncounterTurnOrder, resolveCombatAttackUsingStats, resolveEnemyCombatTurn, resolveCombatAbility, finishEncounter, getCurrentEncounterTurn, getEffectiveCombatDefense, type CombatEncounter, type InteractionDefinition, type JsonObject } from "../../motore/src/index";

type Facing = "front" | "left" | "right" | "back";
type Point = { x: number; y: number };
type TerminalChoice = "maintenance-log" | "door-interlock" | "open-east-door";
type SaveData = { schemaVersion: 1; position: Point; moves: number; visited: string[]; terminalRead: boolean; terminalChoice?: TerminalChoice | null; worldState?: JsonObject; facing: Facing; equippedItems: string[] };
type MenuView = "menu" | "adventure" | "app";

const MAP = [
  "####################",
  "#..................#",
  "#..####....####....#",
  "#..#..#....#..#....#",
  "#..#..#....#..#....#",
  "#..#..d....d..#....#",
  "#..#..#....#..#....#",
  "#..####....####....#",
  "#..................#",
  "#....t.......r..m..#",
  "#.................x#",
  "####################",
] as const;
const START: Point = { x: 1, y: 1 };
const TERMINAL: Point = { x: 5, y: 9 };
const LOCKED_DOOR: Point = { x: 18, y: 10 };
const SECURITY_DRONE: Point = { x: 16, y: 9 };
const KEY = (p: Point) => `${p.x}:${p.y}`;
const WALKABLE = new Set([".", "d"]);
const BLOCKERS = new Set(["#", "t", "r", "c", "m"]);
const SPRITES: Record<string, [number, number]> = {
  "#": [0,0], ".": [4,0], "d": [3,3], "x": [3,3], "t": [6,4], "r": [7,3], "c": [4,7], "l": [0,5], "m": [6,7]
};
type WearableSlot = "Testa" | "Corpo" | "Mani" | "Calzature";
type WearableItem = { id: string; name: string; slot: WearableSlot; attribute: keyof Character["attributes"]; bonus: number; description: string };
const DEMO_WEARABLES: WearableItem[] = [
  { id: "visor-helix", name: "Visore tattico", slot: "Testa", attribute: "saggezza", bonus: 1, description: "Sensori ottici e analisi ambientale." },
  { id: "suit-helix", name: "Tuta rinforzata", slot: "Corpo", attribute: "costituzione", bonus: 1, description: "Strati protettivi e supporto vitale." },
  { id: "gloves-helix", name: "Guanti servoassistiti", slot: "Mani", attribute: "forza", bonus: 1, description: "Attuatori per presa e sollevamento." },
  { id: "boots-helix", name: "Stivali magnetici", slot: "Calzature", attribute: "destrezza", bonus: 1, description: "Stabilizzatori per movimenti rapidi." }
];
const APP_VERSION = "0.2.0";
const ADVENTURE_TITLE = "Stazione spaziale abbandonata";

const TERMINAL_INTERACTION: InteractionDefinition = {
  id: "helix-service-terminal", targetId: "service-terminal", title: "Terminale di servizio",
  actions: [
    { id: "maintenance-log", label: "Leggi il registro di manutenzione", response: "Registro di manutenzione consultato.", effects: [{ type: "set-state", key: "terminal-choice", value: "maintenance-log" }] },
    { id: "door-interlock", label: "Analizza il blocco della porta est", response: "Analisi dell’interblocco completata.", effects: [{ type: "set-state", key: "terminal-choice", value: "door-interlock" }] },
    { id: "open-east-door", label: "Invia comando di apertura alla porta est", response: "Comando accettato. Interblocco disattivato: porta est aperta.", conditions: [{ type: "state-equals", key: "terminal-choice", value: "door-interlock" }], effects: [{ type: "set-state", key: "east-door-open", value: true }] }
  ]
};

const DOOR_INTERACTION: InteractionDefinition = {
  id: "helix-east-door", targetId: "east-sealed-door", title: "Porta est",
  actions: [
    { id: "known-interlock", label: "Esamina la porta", response: "PORTA SIGILLATA. Hai verificato il terminale: l’interblocco magnetico è attivo e richiede un intervento al quadro tecnico. Accesso negato.", conditions: [{ type: "state-equals", key: "terminal-choice", value: "door-interlock" }] },
    { id: "unknown-interlock", label: "Esamina la porta", response: "PORTA SIGILLATA. Alimentazione del blocco magnetico assente. Accesso negato.", conditions: [{ type: "state-missing", key: "terminal-choice" }] },
    { id: "maintenance-known", label: "Esamina la porta", response: "PORTA SIGILLATA. Il registro segnala un guasto al quadro tecnico. Accesso negato.", conditions: [{ type: "state-equals", key: "terminal-choice", value: "maintenance-log" }] }
  ]
};

const RACK_INTERACTION: InteractionDefinition = {
  id: "helix-technical-rack", targetId: "technical-rack", title: "Rack tecnico",
  actions: [
    { id: "inspect-rack", label: "Ispeziona il rack", response: "Rack tecnico: i moduli di distribuzione sono danneggiati. Un'etichetta indica che il quadro di alimentazione del settore è collegato a questo circuito. Non puoi intervenire senza strumenti adeguati.", conditions: [{ type: "state-missing", key: "rack-inspected" }], effects: [{ type: "set-state", key: "rack-inspected", value: true }] },
    { id: "review-rack", label: "Ricontrolla il rack", response: "Hai già esaminato il rack tecnico. I moduli di distribuzione risultano danneggiati e collegati al quadro di alimentazione del settore.", conditions: [{ type: "state-equals", key: "rack-inspected", value: true }] }
  ]
};


export default function GameDemo({ character, onExit }: { character: Character; onExit: () => void }) {
  const characterName = character.name;
  const [position, setPosition] = useState<Point>(START);
  const [moves, setMoves] = useState(0);
  const [facing, setFacing] = useState<Facing>("front");
  const [visited, setVisited] = useState<Set<string>>(() => new Set([KEY(START)]));
  const [terminalRead, setTerminalRead] = useState(false);
  const [terminalChoice, setTerminalChoice] = useState<TerminalChoice | null>(null);
  const [worldState, setWorldState] = useState<JsonObject>({});
  const [message, setMessage] = useState("Stazione Helix-9. Alimentazione ausiliaria instabile. Esplora il settore e raggiungi il terminale.");
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [equippedItems, setEquippedItems] = useState<string[]>([]);
  const [generalMenuOpen, setGeneralMenuOpen] = useState(false);
  const [generalMenuView, setGeneralMenuView] = useState<MenuView>("menu");
  const [confirmExit, setConfirmExit] = useState(false);
  const [largeMapOpen, setLargeMapOpen] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [mapZoom, setMapZoom] = useState<1 | 1.5 | 2>(1.5);
  const [combat, setCombat] = useState<CombatEncounter | null>(null);
  const [combatNotice, setCombatNotice] = useState("");
  const resolvedEnemyTurn = useRef<string | null>(null);

  const beginCombat = () => {
    const catalog = createCatalogRegistry({
      schemaVersion: 1,
      contentVersion: "demo-0.1",
      items: [],
      creatures: [{
        id: "CREATURE_HELIX_DRONE",
        kind: "creature",
        name: "Drone di sicurezza",
        description: "Unità di pattugliamento danneggiata ma ancora operativa.",
        species: "robot",
        category: "synthetic",
        tags: ["security", "station"]
      }]
    });
    const prepared = createEncounter("helix-first-contact", [
      {
        instanceId: "hero",
        kind: "character",
        definitionId: "player-character",
        side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 }
      },
      {
        instanceId: "security-drone",
        kind: "creature",
        definitionId: "CREATURE_HELIX_DRONE",
        side: "opponent",
        combatProfile: { maxHealth: 14, attack: 3, defense: 1, initiative: 1 }
      }
    ], catalog);
    const active = setEncounterTurnOrder(startEncounter(prepared), ["hero", "security-drone"]);
    setCombat(active);
    setCombatNotice("Contatto ostile. Il drone blocca il corridoio.");
  };

  const playerAttack = () => {
    setCombatNotice("INPUT RICEVUTO: comando ATTACCO in elaborazione.");
    if (!combat || getCurrentEncounterTurn(combat)?.instanceId !== "hero") {
      setCombatNotice("Attacco non disponibile: non è il turno del giocatore.");
      return;
    }
    try {
      const updated = resolveCombatAttackUsingStats(combat, "hero", "security-drone");
      const enemy = updated.participants.find((entry) => entry.instanceId === "security-drone");
      if (enemy?.status === "defeated") {
        setCombat(finishEncounter(updated, "victory"));
        setWorldState(previous => ({ ...previous, "security-drone-defeated": true }));
        setCombatNotice("Drone disattivato. Corridoio libero.");
      } else {
        setCombat(updated);
        setCombatNotice("Attacco risolto secondo le statistiche. Il drone prepara il contrattacco.");
      }
    } catch (error) {
      setCombatNotice(error instanceof Error
        ? `Attacco non riuscito: ${error.message}`
        : "Attacco non riuscito: errore imprevisto.");
    }
  };

  const playerGuard = () => {
    if (!combat || getCurrentEncounterTurn(combat)?.instanceId !== "hero") return;
    const updated = resolveCombatAbility(combat, "hero", "hero", {
      id: "ABILITY_HELIX_GUARD",
      name: "Assetto difensivo",
      description: "Aumenta temporaneamente la difesa.",
      targetMode: "self",
      effect: { type: "defense-bonus", amount: 2, durationRounds: 1 }
    });
    setCombat(updated);
    setCombatNotice("Assetto difensivo attivato. Il bonus resta valido per questo round.");
  };


  useEffect(() => {
    if (!combat || combat.status !== "active" || getCurrentEncounterTurn(combat)?.instanceId !== "security-drone") {
      resolvedEnemyTurn.current = null;
      return;
    }
    const turnKey = `${combat.id}:${combat.round ?? 1}:${combat.currentTurnIndex ?? 0}`;
    if (resolvedEnemyTurn.current === turnKey) return;
    resolvedEnemyTurn.current = turnKey;
    const updated = resolveEnemyCombatTurn(combat, "security-drone");
    const hero = updated.participants.find((entry) => entry.instanceId === "hero");
    if (hero?.status === "defeated") {
      setCombat(finishEncounter(updated, "defeat"));
      setCombatNotice("Il drone ti ha messo fuori combattimento.");
    } else {
      setCombat(updated);
      setCombatNotice("Il drone ha scelto il membro del gruppo più ferito e ha risolto automaticamente il suo attacco.");
    }
  }, [combat]);

  const adjacentTo = useCallback((target: Point) => Math.abs(position.x-target.x)+Math.abs(position.y-target.y)===1, [position]);
  const effectiveAttributes = useMemo(() => {
    const totals = { ...character.attributes };
    for (const itemId of equippedItems) {
      const item = DEMO_WEARABLES.find((entry) => entry.id === itemId);
      if (item) totals[item.attribute] += item.bonus;
    }
    return totals;
  }, [character.attributes, equippedItems]);
  const toggleWearable = (item: WearableItem) => {
    setEquippedItems((current) => current.includes(item.id)
      ? current.filter((id) => id !== item.id)
      : [...current.filter((id) => DEMO_WEARABLES.find((entry) => entry.id === id)?.slot !== item.slot), item.id]);
  };
  const eastDoorOpen = worldState["east-door-open"] === true;

  const interact = useCallback(() => {
    if (inventoryOpen || generalMenuOpen || largeMapOpen || combat) return;
    if (adjacentTo(SECURITY_DRONE) && worldState["security-drone-defeated"] !== true) {
      beginCombat();
      return;
    } else if (adjacentTo(TERMINAL)) {
      setTerminalOpen(true);
      setTerminalRead(true);
      setMessage("Terminale di servizio attivato.");
    } else if (adjacentTo(LOCKED_DOOR)) {
      const available = getInteractionOptions(DOOR_INTERACTION, worldState).find((option) => option.available);
      if (available) {
        const result = executeInteractionAction(DOOR_INTERACTION, available.id, worldState);
        setWorldState(result.worldState);
        setMessage(eastDoorOpen ? "La porta est è già aperta." : result.response);
      }
    } else if (adjacentTo({ x: 13, y: 9 })) {
      const available = getInteractionOptions(RACK_INTERACTION, worldState).find((option) => option.available);
      if (available) {
        const result = executeInteractionAction(RACK_INTERACTION, available.id, worldState);
        setWorldState(result.worldState);
        setMessage(result.response);
      }
    } else {
      setMessage("Nessun dispositivo interattivo nelle vicinanze.");
    }
  }, [adjacentTo, inventoryOpen, generalMenuOpen, largeMapOpen, worldState, combat]);

  const move = useCallback((dx: number, dy: number) => {
    if (inventoryOpen || generalMenuOpen || largeMapOpen || terminalOpen || combat) return;
    if (Math.abs(dx)+Math.abs(dy)!==1) return;
    setFacing(dx<0?"left":dx>0?"right":dy<0?"back":"front");
    const next={x:position.x+dx,y:position.y+dy};
    const tile=MAP[next.y]?.[next.x];
    if (!tile || BLOCKERS.has(tile) || (tile==="x" && !eastDoorOpen)) {
      setMessage(tile==="x" ? "La porta est è chiusa. Usa il terminale di servizio per inviare il comando di apertura." : "Parete o ostacolo: passaggio bloccato.");
      return;
    }
    if (!WALKABLE.has(tile) && !(tile==="x" && eastDoorOpen)) {
      setMessage("Il passaggio è bloccato.");
      return;
    }
    setPosition(next);
    setVisited(old=>new Set(old).add(KEY(next)));
    setMoves(n=>n+1);
    if (Math.abs(next.x-SECURITY_DRONE.x)+Math.abs(next.y-SECURITY_DRONE.y)===1 &&
        worldState["security-drone-defeated"]!==true) {
      beginCombat();
      return;
    }
    setMessage(tile==="d" ? "Porta automatica: apertura e chiusura completate." : tile==="x" ? "Hai attraversato la porta est." : "Esplorazione in corso.");
  }, [position,inventoryOpen,generalMenuOpen,largeMapOpen,terminalOpen,eastDoorOpen,combat]);

  const handleKey=useCallback((event:KeyboardEvent)=>{
    if(event.key==="Escape"){
      if(terminalOpen)setTerminalOpen(false);
      else if(confirmExit)setConfirmExit(false);
      else if(generalMenuOpen)setGeneralMenuOpen(false);
      else if(inventoryOpen)setInventoryOpen(false);
      else if(largeMapOpen)setLargeMapOpen(false);
      return;
    }
    if(event.key.toLowerCase()==="e"){event.preventDefault();interact();return;}
    if(inventoryOpen||generalMenuOpen||largeMapOpen||terminalOpen||combat)return;
    const keys:Record<string,[number,number]>={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
    const delta=keys[event.key.toLowerCase()];
    if(delta){event.preventDefault();move(delta[0],delta[1]);}
  },[interact,move,inventoryOpen,generalMenuOpen,largeMapOpen,terminalOpen,confirmExit,combat]);
  useEffect(()=>{window.addEventListener("keydown",handleKey);return()=>window.removeEventListener("keydown",handleKey);},[handleKey]);

  const save=()=>{
    if(combat){setSaveMessage("Le Ali del Tempo non possono essere attivate durante un combattimento.");return;}
    try{
      const data:SaveData={schemaVersion:1,position,moves,visited:[...visited],terminalRead,terminalChoice,worldState,facing,equippedItems};
      localStorage.setItem("gdr-station-save",JSON.stringify(data));
      setSaveMessage("Ali del Tempo attivate. Partita salvata.");
    }catch{setSaveMessage("Salvataggio non riuscito su questo dispositivo.");}
  };
  const load=()=>{
    if(combat){setSaveMessage("Non puoi caricare una partita durante un combattimento.");return;}
    try{
      const raw=localStorage.getItem("gdr-station-save");
      if(!raw){setSaveMessage("Nessun salvataggio disponibile.");return;}
      const data=JSON.parse(raw) as SaveData;
      if(data.schemaVersion!==1||!data.position||!Number.isInteger(data.position.x)||!Number.isInteger(data.position.y)||!Array.isArray(data.visited)||!MAP[data.position.y]?.[data.position.x]||!WALKABLE.has(MAP[data.position.y][data.position.x])||!Array.isArray(data.equippedItems)||data.equippedItems.some(id=>!DEMO_WEARABLES.some(item=>item.id===id))){setSaveMessage("Salvataggio non valido o incompatibile.");return;}
      setPosition(data.position);setMoves(data.moves||0);setVisited(new Set(data.visited));setTerminalRead(!!data.terminalRead);setTerminalChoice(data.terminalChoice ?? null);setFacing(data.facing||"front");
      setWorldState(data.worldState ?? (data.terminalChoice ? { "terminal-choice": data.terminalChoice } : {}));setEquippedItems(data.equippedItems);setCombat(null);setCombatNotice("");setTerminalOpen(false);setMessage("Partita caricata. Esplorazione ripresa.");setSaveMessage("Partita caricata.");
    }catch{setSaveMessage("Impossibile leggere il salvataggio.");}
  };

  const chooseTerminalAction = (actionId: TerminalChoice) => {
    const result = executeInteractionAction(TERMINAL_INTERACTION, actionId, worldState);
    setWorldState(result.worldState);
    if (actionId !== "open-east-door") setTerminalChoice(actionId);
    setMessage(result.response);
  };

  const cells=useMemo(()=>MAP.flatMap((row,y)=>[...row].map((tile,x)=>({tile,x,y,player:position.x===x&&position.y===y}))),[position]);
  const tileClass=(tile:string)=>tile==="x"?(eastDoorOpen?"tile-door-open":"tile-locked"):tile==="d"?"tile-door":tile==="t"?"tile-terminal":tile==="r"?"tile-rack":tile==="m"?"tile-drone":tile==="#"?"tile-wall":"tile-floor";
  const miniClass=(tile:string)=>tile==="x"?(eastDoorOpen?"mini-door-open":"mini-locked"):tile==="d"?"mini-door":tile==="t"?"mini-terminal":tile==="r"?"mini-rack":tile==="m"?"mini-drone":tile==="#"?"mini-wall":"mini-floor";

  return <main className="game2d station-game">
    <header className="game2d-top">
      <button className="game2d-back" onClick={()=>{setGeneralMenuView("menu");setGeneralMenuOpen(true);}}>☰ MENU</button>
      <div className="game2d-brand"><b>GDR</b> · HELIX-9</div><span className="game2d-tag">ESPLORAZIONE · BUILD 0.2</span>
    </header>
    <section className="game2d-hud">
      <button className="game2d-identity game2d-profile-button" onClick={()=>setInventoryOpen(true)}><span className="game2d-avatar">{characterName.trim().slice(0,1).toUpperCase()}</span><span><strong>{characterName}</strong><small>PROFILO · INVENTARIO</small></span></button>
      <div className="station-status"><b>SETTORE A-01</b><span>SUPPORTO VITA: INSTABILE</span></div>
      <div className="game2d-inventory"><span>PASSI</span><b>{moves}</b></div>
    </section>
    <section className="game2d-explore station-explore">
      <div className="game2d-map-heading"><span>STAZIONE SPAZIALE ABBANDONATA</span><small>POSIZIONE {position.x+1}:{position.y+1}</small><div className="station-map-tools"><div className="station-zoom-controls" role="group" aria-label="Zoom mappa">{([1,1.5,2] as const).map(level=><button key={level} className={mapZoom===level?"active":""} aria-pressed={mapZoom===level} onClick={()=>setMapZoom(level)}>{level}x</button>)}</div><button className="minimap-toggle" onClick={()=>setLargeMapOpen(true)}>MAPPA</button></div></div>
      <div className="game2d-map-wrap station-map-wrap">
        <button className="game2d-minimap" onClick={()=>setLargeMapOpen(true)} aria-label="Apri minimappa"><strong>MAPPA</strong><span className="minimap-grid station-minimap">{cells.map(c=><i key={KEY(c)} className={visited.has(KEY(c))?miniClass(c.tile):"mini-unknown"} style={c.player?{background:"#f4e69a"}:undefined}/>)}</span></button>
        <div className="station-map" style={{width:`${mapZoom*100}%`,transform:`translate(-${((position.x+0.5)/20)*100}%, -${((position.y+0.5)/12)*100}%)`,gridTemplateColumns:"repeat(20, minmax(0,1fr))",gridTemplateRows:"repeat(12, minmax(0,1fr))"}}>
          {cells.map(c=>{const [sx,sy]=SPRITES[c.tile]||SPRITES["."];return <div key={KEY(c)} className={`station-tile ${tileClass(c.tile)}`} style={{"--sx":sx,"--sy":sy} as React.CSSProperties}>
            {c.tile==="d"&&<span className="door-glow"/>}
            {c.tile==="t"&&<span className="terminal-glow"/>}
            {c.tile==="m"&&worldState["security-drone-defeated"]!==true&&<span className="drone-marker" aria-label="Drone di sicurezza ostile">▣</span>}
            {c.tile==="m"&&worldState["security-drone-defeated"]===true&&<span className="drone-disabled" aria-label="Drone disattivato">×</span>}
            {c.player&&<span className={`station-player facing-${facing}`} aria-label={`${characterName}, rivolto ${facing==="front"?"verso sud":facing==="back"?"verso nord":facing==="left"?"a ovest":"a est"}`}><i className="hero-atlas-frame" style={{"--atlas-row":facing==="front"?"0%":facing==="left"?"33.333%":facing==="right"?"66.666%":"100%","--atlas-column":`${(moves%4)*33.333}%`} as React.CSSProperties}/></span>}
          </div>;})}
        </div>
      </div>
      <p className="game2d-message" aria-live="polite">{message}</p>
      <div className="game2d-explore-controls">
        <div className="game2d-dpad" aria-label="Controlli movimento"><button onClick={()=>move(0,-1)} aria-label="Nord">▲</button><button onClick={()=>move(-1,0)} aria-label="Ovest">◀</button><button onClick={()=>move(0,1)} aria-label="Sud">▼</button><button onClick={()=>move(1,0)} aria-label="Est">▶</button></div>
        <div className="station-actions"><button onClick={interact}>E · INTERAGISCI</button><span>Frecce / WASD · E per terminali e porte</span></div>
      </div>
    </section>
    <footer className="game2d-footer"><span>20 × 12 CASELLE · MOVIMENTO A GRIGLIA</span><span>ESPLORAZIONE LOCALE · {visited.size} CASELLE VISITATE</span></footer>

    {generalMenuOpen&&<div className="game-overlay general-menu-overlay" role="dialog" aria-modal="true" aria-label="Menu generale"><section className="general-menu-panel"><header><div><small>GDR SCI-FI · MENU</small><h2>{generalMenuView==="menu"?"Menu":generalMenuView==="adventure"?"Informazioni ambiente":"Versione applicazione"}</h2></div><button onClick={()=>setGeneralMenuOpen(false)}>✕</button></header>
      {generalMenuView==="menu"?<nav className="general-menu-options"><button className="general-menu-resume" onClick={()=>setGeneralMenuOpen(false)}><span>▶</span><span><b>Riprendi esplorazione</b><small>Torna alla stazione</small></span></button><button onClick={()=>setGeneralMenuView("adventure")}><span>▤</span><span><b>Informazioni ambiente</b><small>Stazione Helix-9 · Settore A-01</small></span></button><button onClick={()=>setGeneralMenuView("app")}><span>ⓘ</span><span><b>Versione applicazione</b><small>Build tecnica</small></span></button><button className="general-menu-exit" onClick={()=>setConfirmExit(true)}><span>↩</span><span><b>Torna al titolo</b><small>Esci dall'esplorazione</small></span></button></nav>:<div className="general-menu-info"><div className="general-menu-info-row"><span>{generalMenuView==="adventure"?"AMBIENTE":"APPLICAZIONE"}</span><b>{generalMenuView==="adventure"?ADVENTURE_TITLE:"GDR SCI-FI"}</b></div><p>{generalMenuView==="adventure"?"Sezione esplorabile con movimento a caselle, porte automatiche, un terminale e una porta sigillata.":`Versione ${APP_VERSION} con prima mappa sci-fi giocabile.`}</p><button className="general-menu-back" onClick={()=>setGeneralMenuView("menu")}>← Torna al menu</button></div>}
      {confirmExit&&<div className="general-menu-confirm"><b>Tornare al titolo?</b><p>La sessione non salvata andrà persa.</p><div><button onClick={()=>setConfirmExit(false)}>Resta</button><button className="confirm-exit-button" onClick={onExit}>Esci al titolo</button></div></div>}
    </section></div>}
    {inventoryOpen&&<div className="game-overlay" role="dialog" aria-modal="true" aria-label="Menu personaggio"><section className="inventory-panel inventory-banner"><header><div><small>MENU PARTITA · PERSONAGGIO</small><h2>{characterName}</h2></div><button onClick={()=>setInventoryOpen(false)}>✕</button></header><nav className="save-menu"><button onClick={()=>load()} disabled={!!combat}>CARICA</button><button className="return-title" onClick={()=>setConfirmExit(true)}>TORNA AL TITOLO</button></nav>{saveMessage&&<p className="save-feedback" role="status">{saveMessage}</p>}{confirmExit&&<div className="general-menu-confirm"><b>Uscire dalla partita?</b><p>La sessione corrente non salvata andrà persa.</p><div><button onClick={()=>setConfirmExit(false)}>Resta</button><button className="confirm-exit-button" onClick={onExit}>Esci al titolo</button></div></div>}<section className="character-sheet-summary" aria-label="Scheda personaggio">
  <div className="character-sheet-meta">
    {character.background && <span><small>BACKGROUND</small><b>{character.background}</b></span>}
    {character.backgroundReward && <span><small>RICOMPENSA</small><b>{character.backgroundReward}</b></span>}
    {(character.sex || character.gender) && <span><small>IDENTITÀ</small><b>{[character.sex, character.gender].filter(Boolean).join(" · ")}</b></span>}
  </div>
  <div className="character-sheet-attributes">
    {([["FOR","forza"],["DES","destrezza"],["COS","costituzione"],["INT","intelligenza"],["SAG","saggezza"],["CAR","carisma"]] as const).map(([label,key])=><div key={key}><small>{label}</small><b>{effectiveAttributes[key]}</b></div>)}
  </div>
  <div className="character-sheet-skills"><h3>COMPETENZE</h3>{character.skills.length ? character.skills.map(skill=><div key={skill.id}><b>{skill.name}</b><span>Liv. {skill.level ?? 1} · Bonus {skill.bonus ?? 0}</span></div>) : <p>Nessuna competenza registrata.</p>}</div>
</section>
<div className="inventory-layout wearable-inventory"><section><h3>INDOSSABILI · EQUIPAGGIAMENTO</h3>{(["Testa","Corpo","Mani","Calzature"] as WearableSlot[]).map(slot=>{const item=DEMO_WEARABLES.find(entry=>entry.slot===slot&&equippedItems.includes(entry.id));return <div className="equipment-slot" key={slot}><span>{slot}</span><b>{item?item.name:"Vuoto"}</b>{item&&<small>+{item.bonus} {item.attribute}</small>}</div>})}</section><section><h3>OGGETTI DISPONIBILI</h3><div className="inventory-items">{DEMO_WEARABLES.map(item=>{const equipped=equippedItems.includes(item.id);return <article className={equipped?"inventory-item wearable-item equipped":"inventory-item wearable-item"} key={item.id}><span>◇</span><div><b>{item.name}</b><small>{item.description}</small><small>+{item.bonus} {item.attribute} · Slot {item.slot}</small></div><button onClick={()=>toggleWearable(item)}>{equipped?"RIMUOVI":"INDOSSA"}</button></article>})}<article className="inventory-item"><span>⌁</span><div><b>Ali del Tempo</b><small>Dispositivo di ancoraggio temporale · utilizzabile fuori dal combattimento</small></div><button onClick={save} disabled={!!combat}>USA PER SALVARE</button></article><div className="inventory-item"><span>⌁</span><b>Kit di manutenzione</b><small>In dotazione · non indossabile</small></div></div></section></div><footer>Salvataggi locali dimostrativi su questo dispositivo.</footer></section></div>}
    {largeMapOpen&&<div className="game-overlay" role="dialog" aria-modal="true" aria-label="Mappa completa"><section className="large-map-panel"><header><div><small>ESPLORAZIONE</small><h2>Stazione Helix-9</h2></div><button onClick={()=>setLargeMapOpen(false)}>✕</button></header><div className="station-large-map">{cells.map(c=><i key={KEY(c)} className={visited.has(KEY(c))?tileClass(c.tile):"mini-unknown"} style={c.player?{background:"#f4e69a"}:undefined}/>)}</div><p>Le zone non ancora esplorate restano nascoste.</p></section></div>}
    {combat&&<div className="game-overlay combat-overlay" role="dialog" aria-modal="true" aria-label="Combattimento">
      <section className="combat-panel">
        <header><div><small>HELIX-9 · CONTATTO OSTILE</small><h2>{combat.status==="finished"?(combat.outcome==="victory"?"VITTORIA":"SCONFITTA"):"Combattimento"}</h2></div>{combat.status==="finished"&&<button onClick={()=>setCombat(null)}>✕</button>}</header>
        <div className="combat-round">ROUND {combat.round ?? 1} · {combat.status==="active"?(getCurrentEncounterTurn(combat)?.instanceId==="hero"?"TURNO DEL GIOCATORE":"TURNO DEL DRONE"):"INCONTRO CONCLUSO"}</div>
        <div className="combatants">
          {combat.participants.map(participant=><article className={participant.side==="party"?"combatant ally":"combatant enemy"} key={participant.instanceId}>
            <div className="combatant-art">{participant.side==="party"?"◈":"▣"}</div>
            <div className="combatant-info"><b>{participant.side==="party"?characterName:"Drone di sicurezza"}</b><span>{participant.status==="defeated"?"DISATTIVATO":participant.status==="withdrawn"?"RITIRATO":participant.side==="party"?"OPERATIVO":"OSTILE"}</span>
              <div className="combat-health"><i style={{width:(((participant.combat?.currentHealth ?? 0)/(participant.combat?.maxHealth ?? 1))*100)+"%"}}/></div>
              <small>INTEGRITÀ {participant.combat?.currentHealth ?? 0} / {participant.combat?.maxHealth ?? 0} · DIFESA {participant.combat ? getEffectiveCombatDefense(combat, participant.instanceId) : 0}</small>
            </div>
          </article>)}
        </div>
        <p className="combat-notice" aria-live="polite">{combatNotice}</p>
        {combat.status==="active"&&<div className="combat-actions">
          {getCurrentEncounterTurn(combat)?.instanceId==="hero"?<>
            <button type="button" className="combat-attack-button" onPointerDown={() => setCombatNotice("INPUT RICEVUTO: pressione sul pulsante ATTACCO.")} onClick={playerAttack}>ATTACCO</button>
            <button onClick={playerGuard}>ASSETTO DIFENSIVO · +2</button>
            <small>Danno calcolato dal motore usando attacco e difesa effettivi.</small>
          </>:<p className="combat-enemy-thinking" role="status">Il drone sta valutando il bersaglio…</p>}
        </div>}
        {combat.status==="finished"&&<div className="combat-actions"><button onClick={()=>setCombat(null)}>TORNA ALLA STAZIONE</button><button onClick={beginCombat}>RIPROVA INCONTRO</button></div>}
        <footer>PROTOTIPO COMBATTIMENTO · REGOLE NUMERICHE PROVVISORIE</footer>
      </section>
    </div>}
    {terminalOpen&&<div className="game-overlay" role="dialog" aria-modal="true" aria-label="Terminale di servizio"><section className="terminal-panel"><header><small>HELIX-9 · TERMINALE DI SERVIZIO</small><button onClick={()=>setTerminalOpen(false)}>✕</button></header><h2>TERMINALE DI SERVIZIO</h2><p>Connessione stabilita. Scegli quale sezione consultare.</p><div className="terminal-choices"><button className={terminalChoice==="maintenance-log"?"selected":""} onClick={()=>chooseTerminalAction("maintenance-log")}>1. Leggi il registro di manutenzione</button><button className={terminalChoice==="door-interlock"?"selected":""} onClick={()=>chooseTerminalAction("door-interlock")}>2. Analizza il blocco della porta est</button>{terminalChoice==="door-interlock"&&!eastDoorOpen&&<button onClick={()=>chooseTerminalAction("open-east-door")}>3. Invia comando di apertura alla porta est</button>}</div>{terminalChoice==="maintenance-log"&&<div className="terminal-response"><h3>REGISTRO MANUTENZIONE</h3><p>Ultimo accesso: 184 giorni fa.</p><p>La distribuzione ausiliaria è stata ridotta dopo un guasto al quadro tecnico. La squadra precedente ha lasciato il settore senza completare la riparazione.</p></div>}{terminalChoice==="door-interlock"&&<div className="terminal-response"><h3>ANALISI INTERBLOCCO</h3><p>PORTA SETTORE EST: <b>INTERBLOCCO MAGNETICO ATTIVO</b></p><p>Alimentazione ausiliaria disponibile: <b>12%</b>. Il terminale può disattivare l’interblocco per consentire l’apertura della porta est.</p></div>}<button onClick={()=>setTerminalOpen(false)}>CHIUDI TERMINALE</button></section></div>}
  </main>;
}
