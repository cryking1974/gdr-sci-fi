import { useEffect, useMemo, useRef, useState } from "react";
import GameDemo from "./GameDemo";
import {
  ATTRIBUTE_KEYS,
  CHARACTER_CREATION_RULES,
  createCharacterFromAllocation,
  COMPETENCY_CATALOG,
  type AttributeKey,
  type Attributes,
  type Character
} from "../../motore/src/index";
import {
  createArchiveBackup,
  loadArchive,
  parseArchiveBackup,
  saveArchive,
  type CharacterArchive
} from "./storage";

const ATTRIBUTE_LABELS: Record<AttributeKey, string> = {
  forza: "Forza",
  destrezza: "Destrezza",
  costituzione: "Costituzione",
  intelligenza: "Intelligenza",
  saggezza: "Saggezza",
  carisma: "Carisma"
};

const INITIAL_ATTRIBUTES: Attributes = Object.fromEntries(
  ATTRIBUTE_KEYS.map((key) => [key, CHARACTER_CREATION_RULES.startingPerAttribute])
) as Attributes;

const BACKGROUNDS = [
  { name: "Erede decaduto", consequence: "Creditori, rivali o parenti potrebbero ancora cercarti per ciò che resta dell'eredità.", description: "Nato nell'oro, hai perso il potere e le ricchezze del casato.", advantage: "Educazione aristocratica e accesso ai codici dell'alta società.", rewards: ["Cimelio di famiglia", "Riserva nascosta", "Vecchio alleato"] },
  { name: "Figlio illegittimo (Bastardo)", consequence: "Un membro della famiglia potrebbe volerti riconoscere, sfruttare o eliminare per proteggere il casato.", description: "Il tuo sangue ti lega a una dinastia che ti ha riconosciuto solo a metà.", advantage: "Conosci usi, simboli e dinamiche delle famiglie potenti.", rewards: ["Sigillo di discendenza", "Istruzione privata", "Identità protetta"] },
  { name: "Rampollo ribelle", consequence: "La famiglia potrebbe tentare di riportarti a casa, diseredarti o proteggere il proprio nome.", description: "Hai abbandonato privilegi e protezione per vivere secondo le tue regole.", advantage: "Sai cavartela senza servitori e conosci strada e aristocrazia.", rewards: ["Equipaggiamento da viaggio", "Risparmi segreti", "Contatto nei bassifondi"] },
  { name: "Pecora nera dell'aristocrazia", consequence: "Il casato potrebbe considerarti una minaccia; alcuni aristocratici ti disprezzano, altri cercano ciò che sai.", description: "Il casato ti ha ripudiato per scandalo, crimine o idee eretiche.", advantage: "Riconosci ricatti, giochi di potere e rivalità nobiliari.", rewards: ["Dossier compromettente", "Oggetto proibito", "Alleato scomodo"] },
  { name: "Pupillo di un mecenate", consequence: "Il mecenate potrebbe chiederti favori o reclamare il controllo sul tuo futuro.", description: "Una figura potente ti ha accolto, istruito e forse destinato a diventare una pedina.", advantage: "Istruzione privilegiata e familiarità con ambienti influenti.", rewards: ["Strumento specialistico", "Fondo personale", "Lettera di presentazione"] },
  { name: "Orfano di strada", consequence: "Vecchie conoscenze potrebbero chiederti favori; qualcuno potrebbe ricordare un torto.", description: "Sei cresciuto tra vicoli, rifugi improvvisati e quartieri dimenticati.", advantage: "Conosci bassifondi, vie di fuga, rifugi ed espedienti urbani.", rewards: ["Kit da scasso", "Riserva di crediti", "Rete di strada"] },
  { name: "Schiavo / Servo affrancato", consequence: "Il vecchio padrone potrebbe rivendicare la tua proprietà o cercare di riportarti in servitù.", description: "Hai trascorso la vita in catene o al servizio di qualcuno. Ora sei libero.", advantage: "Conosci gerarchie, strutture di servizio e sistemi di controllo.", rewards: ["Strumento da lavoro", "Documenti di libertà", "Compagno di fuga"] },
  { name: "Figlio di contadini / Operai", consequence: "La famiglia potrebbe avere ancora bisogno del tuo aiuto o essere coinvolta nei problemi della colonia.", description: "Sei nato tra lavoro manuale, turni massacranti e sacrifici.", advantage: "Conosci manutenzione, strumenti e ambienti produttivi.", rewards: ["Attrezzo professionale", "Scorte personali", "Conoscenza tecnica"] },
  { name: "Nomade / Apolide", consequence: "Alcuni territori potrebbero negarti protezione o accesso perché non hai una patria riconosciuta.", description: "Non hai mai avuto una vera casa e hai attraversato territori e confini.", advantage: "Sai orientarti e adattarti a culture e usanze differenti.", rewards: ["Equipaggiamento da viaggio", "Mappa personale", "Animale o drone da trasporto"] },
  { name: "Cresciuto in un culto", consequence: "Il culto potrebbe considerarti un traditore o qualcuno che conosce troppi segreti.", description: "Sei stato educato in una setta o congregazione fanatica, poi l'hai lasciata.", advantage: "Conosci rituali, simboli, gerarchie e dottrine segrete.", rewards: ["Reliquia", "Testo proibito", "Ex confratello"] },
  { name: "Sopravvissuto a un abuso", consequence: "Il responsabile o qualcuno legato al tuo passato potrebbe ancora cercarti.", description: "Hai subito violenze o sfruttamento, ma sei riuscito a sottrarti a chi ti faceva del male.", advantage: "Riconosci coercizione, manipolazione e abuso di potere.", rewards: ["Prova compromettente", "Identità protetta", "Contatto fidato"] },
  { name: "Reietto / Marchiato", consequence: "Alcune fazioni potrebbero rifiutarti, temerti o cercare di sfruttare la tua condizione.", description: "Sei stato allontanato per mutazione, malattia, maledizione o accusa infamante.", advantage: "Conosci comunità emarginate e i luoghi che altri evitano.", rewards: ["Artefatto anomalo", "Nascondiglio sicuro", "Contatto tra reietti"] },
  { name: "Ex detenuto / Galeotto", consequence: "La fedina penale potrebbe limitare l'accesso a strutture, incarichi o organizzazioni.", description: "Hai trascorso parte della vita in prigione o ai lavori forzati.", advantage: "Conosci procedure carcerarie, sorveglianza e gerarchie tra detenuti.", rewards: ["Oggetto clandestino", "Contatto criminale", "Fascicolo personale"] },
  { name: "Reduce di guerra", consequence: "Vecchi superiori, compagni o nemici potrebbero ricomparire: la guerra potrebbe non essere finita.", description: "Hai combattuto e sei tornato vivo da una guerra che ti ha lasciato cicatrici.", advantage: "Conosci tattiche, procedure operative e strutture militari.", rewards: ["Equipaggiamento militare", "Medaglia o documento", "Ex commilitone"] },
  { name: "Unico superstite", consequence: "Qualcuno potrebbe voler impedire che tu scopra la causa della tragedia.", description: "Sei l'unico sopravvissuto alla distruzione della tua comunità.", advantage: "Conosci direttamente la tragedia e sai riconoscere segnali di pericolo.", rewards: ["Ricordo di famiglia", "Archivio superstite", "Indizio misterioso"] },
  { name: "Cavia / Esperimento", consequence: "La struttura responsabile potrebbe cercare di recuperarti; la tua anomalia potrebbe attirare attenzioni.", description: "Laboratori o corporazioni ti hanno sottoposto a esperimenti e modifiche.", advantage: "Conosci procedure sperimentali e ambienti di laboratorio.", rewards: ["Impianto sperimentale", "Campione biologico", "Dati riservati"] },
  { name: "Disertore", consequence: "Sei ricercato e il tuo vecchio reparto potrebbe avere un ordine di cattura.", description: "Hai abbandonato esercito, milizia o guardia cittadina.", advantage: "Conosci regolamenti, pattuglie, sicurezza e catene di comando.", rewards: ["Equipaggiamento di servizio", "Informazioni operative", "Contatto clandestino"] },
  { name: "Contrabbandiere / Ricettatore", consequence: "Potresti avere debiti, rivali commerciali o vecchi clienti che pretendono ciò che spetta loro.", description: "Hai trasportato merci proibite e frequentato il mercato nero.", advantage: "Conosci rotte clandestine, ricettazione e contrattazione illegale.", rewards: ["Merce rara", "Fondo clandestino", "Contatto nel mercato nero"] },
  { name: "Sfruttato / Lavoratore dei bassifondi", consequence: "Qualcuno potrebbe considerarti ancora proprietà o un testimone scomodo.", description: "Hai lavorato in miniere, bische, locali clandestini o industrie illegali.", advantage: "Conosci codici dei bassifondi e debolezze di chi li frequenta.", rewards: ["Registro compromettente", "Equipaggiamento da lavoro", "Contatto influente"] },
  { name: "Senzamemoria / Amnesiaco", consequence: "Il tuo passato potrebbe rivelare che eri qualcuno di importante, pericoloso o diverso da ciò che credi.", description: "Ti sei risvegliato senza ricordi, con pochi oggetti e indizi scollegati.", advantage: "Il tuo passato è un mistero che può emergere attraverso eventi e incontri.", rewards: ["Dispositivo sconosciuto", "Documento cifrato", "Oggetto personale"] }
] as const;

const SEX_OPTIONS = ["Maschio", "Femmina", "Ermafrodito", "Asessuato"] as const;
const GENDER_OPTIONS = ["Cisgender", "Transgender", "Non binario", "Genderfluid", "Agender / Neutro", "Bigender / Pangender"] as const;

function freshAllocation(): Attributes {
  return { ...INITIAL_ATTRIBUTES };
}

export default function App() {
  const [archive, setArchive] = useState<CharacterArchive>(() => loadArchive());
  const [showCreator, setShowCreator] = useState(false);
  const [showGameDemo, setShowGameDemo] = useState(false);
  const [showDossier, setShowDossier] = useState(false);
  const [creatorStep, setCreatorStep] = useState<"identity" | "attributes" | "competencies" | "summary">("identity");
  const [name, setName] = useState("");
  const [sex, setSex] = useState("");
  const [gender, setGender] = useState("");
  const [background, setBackground] = useState<string>("");
  const [backgroundReward, setBackgroundReward] = useState("");
  const [allocation, setAllocation] = useState<Attributes>(freshAllocation);
  const [creationCatalogFilter, setCreationCatalogFilter] = useState("");
  const [selectedCompetencyIds, setSelectedCompetencyIds] = useState<string[]>([]);
  const [message, setMessage] = useState("Archivio locale pronto");
  const importInput = useRef<HTMLInputElement>(null);

  const character = archive.characters.find(
    (item) => item.id === archive.activeCharacterId
  ) ?? null;

  useEffect(() => {
    try {
      saveArchive(archive);
    } catch {
      setMessage("Impossibile salvare: spazio locale insufficiente o non disponibile");
    }
  }, [archive]);

  useEffect(() => {
    if (showCreator || showDossier) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [showCreator, showDossier, creatorStep]);

  const spentPoints = useMemo(
    () => ATTRIBUTE_KEYS.reduce((sum, key) => sum + allocation[key], 0),
    [allocation]
  );
  const remainingPoints = CHARACTER_CREATION_RULES.totalPoints - spentPoints;
  const allocationValid = remainingPoints === 0;
  const creationCatalogAreas = Array.from(new Set(COMPETENCY_CATALOG.map((entry) => entry.area)));
  function changeAllocation(key: AttributeKey, delta: number) {
    setAllocation((current) => {
      const nextValue = current[key] + delta;
      if (
        nextValue < CHARACTER_CREATION_RULES.minimumPerAttribute ||
        nextValue > CHARACTER_CREATION_RULES.maximumAtCreation ||
        (delta > 0 && remainingPoints <= 0)
      ) return current;
      return { ...current, [key]: nextValue };
    });
  }

  function createNewCharacter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!allocationValid || !name.trim() || !sex.trim() || (sex !== "Asessuato" && !gender) || !background || !backgroundReward || selectedCompetencyIds.length !== 1) return;
    try {
      const next = createCharacterFromAllocation({
        id: crypto.randomUUID(),
        name,
        sex,
        gender: sex === "Asessuato" ? "Non applicabile" : gender,
        background,
        backgroundReward,
        attributes: allocation,
        skills: COMPETENCY_CATALOG.filter((entry) => selectedCompetencyIds.includes(entry.id)).map((entry) => ({
          id: crypto.randomUUID(),
          catalogId: entry.id,
          name: entry.name,
          kind: "competency" as const,
          origin: "starting" as const,
          initialType: "alternative" as const,
          level: 1,
          bonus: 0
        }))
      });
      setArchive((current) => ({
        schemaVersion: 1,
        activeCharacterId: next.id,
        characters: [...current.characters, next]
      }));
      setName("");
      setSex("");
      setGender("");
      setBackground("");
      setBackgroundReward("");
      setAllocation(freshAllocation());
      setSelectedCompetencyIds([]);
      setShowCreator(false);
      setShowDossier(true);
      setMessage("Personaggio creato e aggiunto all'archivio");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Errore nella creazione");
    }
  }

    function selectCharacter(id: string) {
    setArchive((current) => ({ ...current, activeCharacterId: id }));
    setShowCreator(false);
    setShowDossier(true);
    setMessage("Personaggio selezionato");
  }

  function duplicateCharacter(source: Character) {
    const copy: Character = {
      ...source,
      id: crypto.randomUUID(),
      name: `${source.name} (copia)`,
      attributes: { ...source.attributes },
      skills: source.skills.map((skill) => ({ ...skill, id: crypto.randomUUID() }))
    };
    setArchive((current) => ({
      ...current,
      activeCharacterId: copy.id,
      characters: [...current.characters, copy]
    }));
    setShowCreator(false);
    setShowDossier(true);
    setMessage("Copia creata: l'originale è rimasto intatto");
  }

  function deleteCharacter(target: Character) {
    const remaining = archive.characters.filter((item) => item.id !== target.id);
    const nextActive = archive.activeCharacterId === target.id
      ? remaining[0]?.id ?? null
      : archive.activeCharacterId;
    setArchive({
      schemaVersion: 1,
      activeCharacterId: nextActive,
      characters: remaining
    });
    if (archive.activeCharacterId === target.id && remaining.length === 0) setShowDossier(false);
    setMessage(`"${target.name}" rimosso dall'archivio`);
  }

  function exportArchive() {
    try {
      const blob = new Blob([createArchiveBackup(archive)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "gdr-sci-fi-archivio-personaggi.json";
      anchor.click();
      URL.revokeObjectURL(url);
      setMessage("Backup JSON esportato");
    } catch {
      setMessage("Esportazione non riuscita");
    }
  }

  async function importArchive(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imported = parseArchiveBackup(await file.text());
      if (imported.length === 0) {
        setMessage("Il backup non contiene personaggi");
        return;
      }
      setArchive((current) => {
        const usedIds = new Set(current.characters.map((item) => item.id));
        const normalized = imported.map((item) => {
          if (!usedIds.has(item.id)) {
            usedIds.add(item.id);
            return item;
          }
          const nextId = crypto.randomUUID();
          usedIds.add(nextId);
          return { ...item, id: nextId };
        });
        return {
          schemaVersion: 1,
          activeCharacterId: normalized[0]?.id ?? current.activeCharacterId,
          characters: [...current.characters, ...normalized]
        };
      });
      setShowCreator(false);
      setShowDossier(false);
      setMessage(`Importati ${imported.length} personaggi`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Backup non valido");
    } finally {
      event.target.value = "";
    }
  }

  return showGameDemo && character ? (
    <GameDemo characterName={character.name} onExit={() => { setShowGameDemo(false); setShowDossier(false); }} />
  ) : (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="GDR SCI-FI home">
          <span className="brand-mark">G</span>
          <span>GDR <b>SCI-FI</b></span>
        </a>
        {showDossier && character && !showCreator ? <button type="button" className="small-button return-archive-button" onClick={() => setShowDossier(false)}>← Torna all'archivio</button> : <span className="build-tag">ALPHA · OBSIDIAN 0.9.3</span>}
      </header>

      {!showDossier && !showCreator && <section className="intro">
        <p className="eyebrow">IL TUO VIAGGIO COMINCIA QUI</p>
        <h1>Archivio <span>personaggi</span></h1>
        <p className="lead">
          Crea più personaggi, passa da uno all'altro e duplica una scheda per fare esperimenti.
          Ogni personaggio resta separato e viene salvato in questo browser.
        </p>
      </section>}

      {!showDossier && !showCreator && <section className="panel archive-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">I TUOI SALVATAGGI</p>
            <h2>Archivio locale <span className="count-badge">{archive.characters.length}</span></h2>
          </div>
          <div className="archive-actions">
            <button type="button" className="small-button" onClick={exportArchive} disabled={archive.characters.length === 0}>Esporta JSON</button>
            <button type="button" className="small-button" onClick={() => importInput.current?.click()}>Importa JSON</button>
            <input ref={importInput} className="visually-hidden" type="file" accept="application/json,.json" onChange={importArchive}/>
          </div>
        </div>

        {archive.characters.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">✳</span>
            <p>Ancora nessun personaggio nell'archivio.</p>
            <small>Crea il primo personaggio o importa un backup precedente.</small>
          </div>
        ) : (
          <div className="archive-list">
            {archive.characters.map((item) => (
              <article className={item.id === character?.id ? "archive-item active" : "archive-item"} key={item.id}>
                <button type="button" className="archive-select" onClick={() => selectCharacter(item.id)}>
                  <span className="archive-avatar">{item.name.trim().slice(0, 1).toUpperCase()}</span>
                  <span className="archive-name">
                    <strong>{item.name}</strong>
                    <small>Visualizza scheda · For {item.attributes.forza} · Int {item.attributes.intelligenza}</small>
                  </span>
                  {item.id === character?.id && <span className="active-mark">ATTIVO</span>}
                </button>
                <div className="archive-item-actions">
                  <button type="button" onClick={() => duplicateCharacter(item)} aria-label={`Duplica ${item.name}`}>Duplica</button>
                  <button type="button" className="delete-link" onClick={() => {
                    if (window.confirm(`Eliminare "${item.name}" dall'archivio? Questa azione non si può annullare.`)) deleteCharacter(item);
                  }}>Elimina</button>
                </div>
              </article>
            ))}
          </div>
        )}

        <button type="button" className="primary-button new-character-button" onClick={() => {
          setShowCreator((current) => !current);
          setCreatorStep("identity");
          setName("");
          setSex("");
          setGender("");
          setBackground("");
          setBackgroundReward("");
          setAllocation(freshAllocation());
          setSelectedCompetencyIds([]);
          setCreationCatalogFilter("");
        }}>
          {showCreator ? "Annulla creazione" : "+ CREA NUOVO PERSONAGGIO"}
        </button>
      </section>}

      {showCreator && (
        <section className="creation-console">
          <div className="creation-heading">
            <div>
              <p className="creation-kicker">OBSIDIAN / SIGNAL · CHARACTER SYSTEM</p>
              <h1>CREAZIONE <span>PERSONAGGIO</span></h1>
              <p>Protocollo di identificazione e configurazione del soggetto.</p>
            </div>
            <div className="creation-status"><i /> SISTEMA ONLINE <small>BUILD 0.9.2</small></div>
          </div>

          <nav className="creation-progress" aria-label="Fasi della creazione">
            {[
              ["identity", "IDENTITÀ"],
              ["attributes", "ABILITÀ"],
              ["competencies", "DISCIPLINA"],
              ["summary", "CONFERMA"]
            ].map(([step, label], index) => {
              const order = ["identity", "attributes", "competencies", "summary"];
              const current = order.indexOf(creatorStep);
              const active = step === creatorStep;
              const complete = index < current;
              return <div className={`creation-progress-step ${active ? "active" : ""} ${complete ? "complete" : ""}`} key={step}>
                <span>{complete ? "✓" : `0${index + 1}`}</span><b>{label}</b>
              </div>;
            })}
          </nav>

          {creatorStep === "identity" && (
            <div className="creation-workspace">
              <section className="creation-main-panel">
                <div className="creation-section-head"><div><p>01 / IDENTITÀ</p><h2>Identifica il soggetto</h2><span>Inserisci i dati fondamentali del personaggio.</span></div><b>IDENTIFICATION</b></div>
                <label className="creation-field"><span>NOME DEL PERSONAGGIO</span><input value={name} onChange={event => setName(event.target.value)} placeholder="Inserisci un nominativo..." autoFocus /></label>
                <div className="identity-fields">
                  <label className="creation-field"><span>SESSO</span><select value={sex} onChange={event => { setSex(event.target.value); setGender(event.target.value === "Asessuato" ? "Non applicabile" : ""); }}><option value="">Seleziona il sesso...</option>{SEX_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}</select></label>
                  <label className="creation-field"><span>GENERE</span><select value={gender} disabled={!sex || sex === "Asessuato"} onChange={event => setGender(event.target.value)}><option value="">{sex === "Asessuato" ? "Non applicabile" : "Seleziona il genere..."}</option>{sex === "Asessuato" && <option value="Non applicabile">Non applicabile</option>}{GENDER_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}</select><small>{sex === "Asessuato" ? "Campo non applicabile per questa caratterizzazione." : "Cisgender e Transgender descrivono il rapporto tra identità di genere e sesso assegnato alla nascita."}</small></label>
                </div>
                <div className="creation-choice-block">
                  <div className="creation-section-head compact"><div><p>ORIGINI / BACKGROUND</p><h3>Da dove provieni?</h3></div><small>20 ORIGINI · 4 CATEGORIE</small></div>
                  {["Nobiltà e ricchezza", "Origini umili e marginali", "Traumi, stigma ed emarginazione", "Mestieri e passati irregolari"].map((category, categoryIndex) => (
                    <div className="background-category" key={category}>
                      <h3>{category}</h3>
                      <div className="background-grid">
                        {BACKGROUNDS.slice(categoryIndex === 0 ? 0 : categoryIndex === 1 ? 5 : categoryIndex === 2 ? 10 : 16, categoryIndex === 0 ? 5 : categoryIndex === 1 ? 10 : categoryIndex === 2 ? 16 : 20).map((entry, localIndex) => {
                          const index = (categoryIndex === 0 ? 0 : categoryIndex === 1 ? 5 : categoryIndex === 2 ? 10 : 16) + localIndex;
                          const selected = background === entry.name;
                          return <button type="button" key={entry.name} className={selected ? "background-card selected" : "background-card"} onClick={() => { setBackground(entry.name); setBackgroundReward(""); }}>
                            <span className="background-index">{String(index + 1).padStart(2, "0")}</span><strong>{entry.name}</strong><small>{entry.description}</small><span className="background-advantage"><b>VANTAGGIO</b>{entry.advantage}</span><span className="background-consequence"><b>CONSEGUENZA</b>{entry.consequence}</span>
                            <i>{selected ? "SELEZIONATO" : "SELEZIONA"}</i>
                          </button>;
                        })}
                      </div>
                    </div>
                  ))}
                  {background && <div className="background-reward-panel">
                    <div className="creation-section-head compact"><div><p>RICOMPENSA DI ORIGINE</p><h3>{background}</h3></div><small>SCEGLI UNA SOLA RICOMPENSA</small></div>
                    <div className="background-reward-options">
                      {BACKGROUNDS.find(entry => entry.name === background)?.rewards.map(reward => <button type="button" key={reward} className={backgroundReward === reward ? "reward-choice selected" : "reward-choice"} onClick={() => setBackgroundReward(reward)}>{reward}<span>{backgroundReward === reward ? "✓ SELEZIONATA" : "SELEZIONA"}</span></button>)}
                    </div>
                    <p className="creation-footnote">La ricompensa viene registrata nella scheda. Crediti, oggetti e contatti effettivi saranno collegati ai rispettivi sistemi quando saranno definiti.</p>
                  </div>}
                </div>
              </section>
              <aside className="creation-side-panel">
                <p className="creation-side-label">DOSSIER IN COSTRUZIONE</p>
                <div className="creation-sigil">G</div>
                <h3>{name.trim() || "NUOVO SOGGETTO"}</h3>
                <span>{background || "BACKGROUND NON ASSEGNATO"}</span>
                <div className="creation-side-divider" />
                <div className="creation-data-line"><small>SESSO</small><b>{sex || "—"}</b></div><div className="creation-data-line"><small>GENERE</small><b>{gender || "—"}</b></div><div className="creation-data-line"><small>RICOMPENSA</small><b>{backgroundReward || "—"}</b></div>
                <div className="creation-data-line"><small>STATO</small><b className="signal-cyan">IN CONFIGURAZIONE</b></div>
              </aside>
            </div>
          )}

          {creatorStep === "attributes" && (
            <div className="creation-workspace">
              <section className="creation-main-panel">
                <div className="creation-section-head"><div><p>02 / ABILITÀ</p><h2>Distribuisci il potenziale</h2><span>Parti da 7 per ogni abilità. Puoi abbassarle per recuperare punti.</span></div><b>ATTRIBUTE MATRIX</b></div>
                <div className="point-budget"><div><small>PUNTI DISPONIBILI</small><strong className={remainingPoints < 0 ? "negative" : ""}>{remainingPoints}</strong></div><div className="point-budget-track"><i style={{width: `${Math.max(0, Math.min(100, (spentPoints / CHARACTER_CREATION_RULES.totalPoints) * 100))}%`}} /></div><div><small>TOTALE DISTRIBUITO</small><b>{spentPoints} / 64</b></div></div>
                <div className="attribute-matrix">
                  {ATTRIBUTE_KEYS.map(key => {
                    const value = allocation[key];
                    const modifier = value >= 13 ? value - 12 : value <= 6 ? value - 7 : 0;
                    return <article className="attribute-module" key={key}>
                      <div className="attribute-module-top"><span>{ATTRIBUTE_LABELS[key]}</span><small>ATTR / {key.slice(0,3).toUpperCase()}</small></div>
                      <strong className="attribute-value">{value.toString().padStart(2,"0")}</strong>
                      <div className={`attribute-modifier ${modifier > 0 ? "positive" : modifier < 0 ? "negative" : ""}`}>{modifier > 0 ? "+" : ""}{modifier} MOD</div>
                      <div className="attribute-adjust"><button type="button" onClick={() => changeAllocation(key,-1)} disabled={value <= 1} aria-label={`Riduci ${ATTRIBUTE_LABELS[key]}`}>−</button><button type="button" onClick={() => changeAllocation(key,1)} disabled={remainingPoints <= 0 || value >= 18} aria-label={`Aumenta ${ATTRIBUTE_LABELS[key]}`}>+</button></div>
                    </article>;
                  })}
                </div>
                <div className="creation-rules-strip"><span>MIN 01</span><span>BASE 07</span><span>MAX 18</span><span>MODIFICATORE LIVE</span></div>
              </section>
              <aside className="creation-side-panel">
                <p className="creation-side-label">PROFILO SOGGETTO</p><div className="creation-sigil">{name.trim().slice(0,1).toUpperCase() || "G"}</div>
                <h3>{name.trim() || "NUOVO SOGGETTO"}</h3><span>{background || "ORIGINI NON DEFINITE"}</span>
                <div className="creation-side-divider" />
                {ATTRIBUTE_KEYS.map(key => <div className="creation-data-line" key={key}><small>{ATTRIBUTE_LABELS[key].toUpperCase()}</small><b>{allocation[key].toString().padStart(2,"0")}</b></div>)}
                <p className="creation-footnote">Per continuare devi distribuire esattamente 64 punti.</p>
              </aside>
            </div>
          )}

          {creatorStep === "competencies" && (
            <div className="creation-workspace">
              <section className="creation-main-panel">
                <div className="creation-section-head"><div><p>03 / DISCIPLINA</p><h2>Scegli la tua competenza</h2><span>Una sola capacità iniziale. La scelta resta tua.</span></div><b>SKILL SELECTION</b></div>
                <div className="native-prompt"><div><small>01 / COMPETENZE NATIVE</small><h3>Suggerimenti del profilo</h3><p>Le competenze native saranno suggerite in base alle abilità e al background. La formula di assegnazione è ancora in progettazione: non mostriamo suggerimenti inventati.</p></div><span>IN ATTESA</span></div>
                <div className="creation-section-head compact"><div><p>02 / SCELTA LIBERA</p><h3>Esplora il catalogo completo</h3></div><small>UNA SOLA SCELTA · QUALSIASI AREA</small></div>
                <div className="area-chip-list">
                  <button type="button" className={creationCatalogFilter === "" ? "area-chip active" : "area-chip"} onClick={() => setCreationCatalogFilter("")}>TUTTE LE AREE</button>
                  {creationCatalogAreas.map(area => <button type="button" key={area} className={creationCatalogFilter === area ? "area-chip active" : "area-chip"} onClick={() => setCreationCatalogFilter(area)}>{area.toUpperCase()}</button>)}
                </div>
                <div className="competency-selection-grid">
                  {COMPETENCY_CATALOG.filter(entry => !creationCatalogFilter || entry.area === creationCatalogFilter).map(entry => (
                    <button type="button" key={entry.id} className={selectedCompetencyIds.includes(entry.id) ? "competency-choice selected" : "competency-choice"} onClick={() => setSelectedCompetencyIds([entry.id])}>
                      <small>{entry.area.toUpperCase()} · ALTERNATIVA</small><strong>{entry.name}</strong><span>{entry.description}</span><b>{selectedCompetencyIds.includes(entry.id) ? "✓ SELEZIONATA" : "LIV. 01 · BONUS 0"}</b>
                    </button>
                  ))}
                </div>
                <p className="creation-footnote">Competenza alternativa: livello 1, bonus 0. La scelta è libera e non subisce restrizioni da abilità o background.</p>
              </section>
              <aside className="creation-side-panel">
                <p className="creation-side-label">SCELTA INIZIALE</p><div className="creation-sigil">01</div>
                <h3>{COMPETENCY_CATALOG.find(entry => entry.id === selectedCompetencyIds[0])?.name || "NESSUNA SCELTA"}</h3>
                <span>{selectedCompetencyIds.length ? "ALTERNATIVA · NON NATIVE" : "SELEZIONA UNA COMPETENZA"}</span>
                <div className="creation-side-divider" /><div className="creation-data-line"><small>LIVELLO</small><b>01</b></div><div className="creation-data-line"><small>BONUS</small><b>+0</b></div>
              </aside>
            </div>
          )}

          {creatorStep === "summary" && (
            <div className="creation-summary">
              <div className="creation-section-head"><div><p>04 / CONFERMA</p><h2>Dossier del personaggio</h2><span>Controlla i dati prima di registrare il personaggio nell'archivio.</span></div><b>FINAL REVIEW</b></div>
              <div className="summary-hero"><div className="creation-sigil">{name.trim().slice(0,1).toUpperCase() || "G"}</div><div><small>IDENTITÀ REGISTRATA</small><h3>{name}</h3><p>{sex} · {gender} · {background}</p><small>RICOMPENSA: {backgroundReward}</small></div></div>
              <div className="summary-attributes">{ATTRIBUTE_KEYS.map(key => {const value=allocation[key];const mod=value>=13?value-12:value<=6?value-7:0;return <div key={key}><small>{ATTRIBUTE_LABELS[key]}</small><b>{value}</b><span>{mod>0?"+":""}{mod}</span></div>;})}</div>
              <div className="summary-skill"><small>COMPETENZA INIZIALE · ALTERNATIVA</small><strong>{COMPETENCY_CATALOG.find(entry => entry.id === selectedCompetencyIds[0])?.name}</strong><span>LIVELLO 1 · BONUS 0</span></div>
              <p className="creation-footnote">La creazione non avvia la partita. Il personaggio verrà salvato nell'archivio locale.</p>
            </div>
          )}

          <footer className="creation-footer">
            <button type="button" className="creation-back" onClick={() => {
              const order = ["identity","attributes","competencies","summary"] as const;
              const index = order.indexOf(creatorStep);
              if (index === 0) setShowCreator(false); else setCreatorStep(order[index - 1]);
            }}>← INDIETRO</button>
            <span>{creatorStep === "identity" ? (!name.trim() || !sex.trim() || (sex !== "Asessuato" && !gender) || !background || !backgroundReward ? "COMPILA I CAMPI OBBLIGATORI" : "IDENTITÀ COMPLETA") : creatorStep === "attributes" ? `${remainingPoints} PUNTI DA DISTRIBUIRE` : creatorStep === "competencies" ? (selectedCompetencyIds.length ? "1 COMPETENZA SELEZIONATA" : "SELEZIONA UNA COMPETENZA") : "PRONTO PER LA REGISTRAZIONE"}</span>
            {creatorStep === "identity" && <button type="button" className="creation-next" disabled={!name.trim() || !sex.trim() || (sex !== "Asessuato" && !gender) || !background || !backgroundReward} onClick={() => setCreatorStep("attributes")}>CONTINUA →</button>}
            {creatorStep === "attributes" && <button type="button" className="creation-next" disabled={!allocationValid} onClick={() => setCreatorStep("competencies")}>CONTINUA →</button>}
            {creatorStep === "competencies" && <button type="button" className="creation-next" disabled={selectedCompetencyIds.length !== 1} onClick={() => setCreatorStep("summary")}>RIEPILOGO →</button>}
            {creatorStep === "summary" && <button type="button" className="creation-next" onClick={() => {
              const form = document.getElementById("creation-submit-proxy") as HTMLButtonElement | null;
              form?.click();
            }}>CREA PERSONAGGIO ✓</button>}
          </footer>
          {creatorStep === "summary" && <button id="creation-submit-proxy" type="button" className="visually-hidden" onClick={() => {
            const fakeEvent = { preventDefault: () => undefined } as React.FormEvent<HTMLFormElement>;
            createNewCharacter(fakeEvent);
          }}>Conferma</button>}
        </section>
      )}

      {character && showDossier && !showCreator && (
        <section className="inventory-profile">
          <header className="inventory-profile-head"><div><p className="eyebrow">PERSONAGGIO · LIVELLO 01</p><h2>{character.name}</h2><p>Gestione dell'equipaggiamento e degli oggetti</p></div><span className="inventory-profile-mark">INVENTARIO</span></header>
          <div className="inventory-profile-grid">
            <section className="inventory-profile-card"><h3>IDENTITÀ E ORIGINI</h3><div className="profile-origin-line"><small>SESSO</small><b>{character.sex || "Non specificato"}</b></div><div className="profile-origin-line"><small>GENERE</small><b>{character.gender || "Non specificato"}</b></div><div className="profile-origin-line"><small>BACKGROUND</small><b>{character.background || "Non specificato"}</b></div><div className="profile-origin-line"><small>RICOMPENSA</small><b>{character.backgroundReward || "Nessuna"}</b></div></section>
            <section className="inventory-profile-card"><h3>EQUIPAGGIAMENTO</h3><div className="profile-equipment-grid">{["Testa","Corpo","Mani","Arma","Scudo","Accessorio"].map(slot=><div className="profile-equipment-slot" key={slot}><small>{slot}</small><b>Vuoto</b></div>)}</div></section>
            <section className="inventory-profile-card"><h3>OGGETTI</h3><div className="profile-item-grid"><div className="profile-item"><span>✚</span><b>Pozione curativa</b><small>2 unità · dimostrative</small></div><div className="profile-item empty"><span>＋</span><b>Spazio libero</b><small>Nessun oggetto</small></div></div></section>
            <aside className="inventory-profile-card"><h3>CARATTERISTICHE</h3>{ATTRIBUTE_KEYS.map(key=><div className="profile-attribute" key={key}><span>{ATTRIBUTE_LABELS[key]}</span><b>{character.attributes[key]}</b></div>)}<h3 className="profile-skills-title">COMPETENZA INIZIALE</h3>{character.skills.filter(skill=>skill.kind==="competency").map(skill=><p className="profile-skill" key={skill.id}>{skill.name}</p>)}</aside>
          </div>
          <div className="inventory-profile-actions"><p>Questa è la base della schermata personaggio. Gli slot e gli oggetti verranno collegati all'inventario reale del motore nei prossimi passaggi.</p><button type="button" className="primary-button" onClick={() => setShowGameDemo(true)}>▶ AVVIA SUPER ALPHA DEMO</button></div>
        </section>
      )}

      <footer className="footer">
        <span>GDR SCI-FI</span>
        <span>{message}</span>
      </footer>
    </main>
  );
}
