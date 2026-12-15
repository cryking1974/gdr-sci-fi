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
  ATTRIBUTE_KEYS.map((key) => [key, CHARACTER_CREATION_RULES.minimumPerAttribute])
) as Attributes;

function freshAllocation(): Attributes {
  return { ...INITIAL_ATTRIBUTES };
}

export default function App() {
  const [archive, setArchive] = useState<CharacterArchive>(() => loadArchive());
  const [showCreator, setShowCreator] = useState(false);
  const [showGameDemo, setShowGameDemo] = useState(false);
  const [showDossier, setShowDossier] = useState(false);
  const [characterTab, setCharacterTab] = useState<"hero" | "equip" | "skills" | "items" | "extra1" | "extra2">("hero");
  const [creatorStep, setCreatorStep] = useState<"attributes" | "competencies">("attributes");
  const [name, setName] = useState("");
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
  const creationCatalog = creationCatalogFilter
    ? COMPETENCY_CATALOG.filter((entry) => entry.area === creationCatalogFilter)
    : [];

    function toggleInitialCompetency(id: string) {
    setSelectedCompetencyIds((current) => {
      if (current.includes(id)) return current.filter((entry) => entry !== id);
      if (current.length >= CHARACTER_CREATION_RULES.maximumInitialCompetencies) return current;
      return [...current, id];
    });
  }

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
    if (!allocationValid || !name.trim() || selectedCompetencyIds.length !== 1) return;
    try {
      const next = createCharacterFromAllocation({
        id: crypto.randomUUID(),
        name,
        attributes: allocation,
        skills: COMPETENCY_CATALOG.filter((entry) => selectedCompetencyIds.includes(entry.id)).map((entry) => ({
          id: crypto.randomUUID(),
          catalogId: entry.id,
          name: entry.name,
          kind: "competency" as const,
          origin: "starting" as const
        }))
      });
      setArchive((current) => ({
        schemaVersion: 1,
        activeCharacterId: next.id,
        characters: [...current.characters, next]
      }));
      setName("");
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
        {showDossier && character && !showCreator ? <button type="button" className="small-button return-archive-button" onClick={() => setShowDossier(false)}>← Torna all'archivio</button> : <span className="build-tag">ALPHA · CREAZIONE 0.8</span>}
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
          setCreatorStep("attributes");
          setName("");
          setAllocation(freshAllocation());
          setSelectedCompetencyIds([]);
          setCreationCatalogFilter("");
        }}>
          {showCreator ? "Annulla creazione" : "+ CREA NUOVO PERSONAGGIO"}
        </button>
      </section>}

      {showCreator && creatorStep === "attributes" && (
        <section className="panel create-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">NUOVO PERSONAGGIO · PASSO 1 DI 3</p>
              <h2>Distribuisci le caratteristiche</h2>
              <p className="helper">Ogni attributo parte da {CHARACTER_CREATION_RULES.minimumPerAttribute}. Distribuisci tutti i punti disponibili per proseguire.</p>
            </div>
            <span className="step-number">01 / 03</span>
          </div>
          <label className="field-label" htmlFor="character-name">Nome del personaggio</label>
          <input id="character-name" className="text-input" value={name}
            onChange={(event) => setName(event.target.value)} placeholder="Come si chiama?" required/>

          <div className="allocation-summary" aria-live="polite">
            <div><span className="eyebrow">PUNTI RIMANENTI</span>
              <strong className={remainingPoints < 0 ? "points-negative" : ""}>{remainingPoints}</strong>
            </div>
            <div className="allocation-total"><span>Distribuiti</span>
              <b>{spentPoints} / {CHARACTER_CREATION_RULES.totalPoints}</b>
            </div>
          </div>

          <div className="section-heading attributes-heading">
            <div><p className="eyebrow">I SEI ATTRIBUTI UNIVERSALI</p><h2>Caratteristiche</h2></div>
            <span className="muted-note">Min {CHARACTER_CREATION_RULES.minimumPerAttribute} · Max {CHARACTER_CREATION_RULES.maximumAtCreation}</span>
          </div>
          <div className="attribute-grid">
            {ATTRIBUTE_KEYS.map((key) => (
              <div className="attribute-card allocation-card" key={key}>
                <span>{ATTRIBUTE_LABELS[key]}</span>
                <div className="allocation-controls">
                  <button type="button" className="allocation-button" onClick={() => changeAllocation(key, -1)}
                    disabled={allocation[key] <= CHARACTER_CREATION_RULES.minimumPerAttribute} aria-label={`Riduci ${ATTRIBUTE_LABELS[key]}`}>−</button>
                  <strong>{allocation[key]}</strong>
                  <button type="button" className="allocation-button" onClick={() => changeAllocation(key, 1)}
                    disabled={remainingPoints <= 0 || allocation[key] >= CHARACTER_CREATION_RULES.maximumAtCreation} aria-label={`Aumenta ${ATTRIBUTE_LABELS[key]}`}>+</button>
                </div>
              </div>
            ))}
          </div>
          <p className="helper">Budget provvisorio: {CHARACTER_CREATION_RULES.totalPoints} punti complessivi, con un valore iniziale di {CHARACTER_CREATION_RULES.minimumPerAttribute} per ciascun attributo.</p>
          {allocationValid && <button type="button" className="primary-button" disabled={!name.trim()}
            onClick={() => setCreatorStep("competencies")}>OK · Conferma caratteristiche <span aria-hidden="true">→</span></button>}
          {!allocationValid && <p className="step-validation-hint">Distribuisci tutti i punti: al completamento apparirà il pulsante OK.</p>}
        </section>
      )}

      {showCreator && creatorStep === "competencies" && (
        <form className="panel create-panel" onSubmit={createNewCharacter}>
          <div className="section-heading">
            <div>
              <p className="eyebrow">NUOVO PERSONAGGIO · PASSO 2 DI 3</p>
              <h2>Scegli una competenza</h2>
              <p className="helper">Scegli una sola capacità che caratterizza il personaggio all'inizio della sua storia.</p>
            </div>
            <button type="button" className="back-step-button" onClick={() => setCreatorStep("attributes")}>← Caratteristiche</button>
          </div>
          <section className="creation-competencies">
            <div className="section-heading competency-heading">
              <div><p className="eyebrow">CATALOGO CONTROLLATO</p><h2>Esplora le competenze</h2></div>
              <span className="count-badge">{selectedCompetencyIds.length} / 1</span>
            </div>
            <p className="competency-origin-note"><strong>Alternative non native.</strong> Le voci qui sotto non sono talenti innati e non concedono bonus automatici. Scegline una: diventerà la competenza iniziale del personaggio, cioè posseduta dall'inizio della partita.</p>
            <div className="catalog-browser">
              <label className="field-label" htmlFor="competency-area-filter">Seleziona un'area per visualizzare le alternative</label>
              <select id="competency-area-filter" className="catalog-filter" aria-label="Filtra competenze per area" value={creationCatalogFilter} onChange={(event) => setCreationCatalogFilter(event.target.value)}>
                <option value="">Scegli un'area...</option>
                {creationCatalogAreas.map((area) => <option value={area} key={area}>{area}</option>)}
              </select>
              {!creationCatalogFilter ? (
                <div className="competency-empty-prompt">Nessuna competenza visualizzata. Seleziona un'area per consultare le alternative disponibili.</div>
              ) : (
                <>
                  <div className="competency-results-heading"><span>{creationCatalogFilter}</span><small>{creationCatalog.length} alternative non native</small></div>
                  <div className="competency-grid">
                    {creationCatalog.map((entry) => (
                      <article className={selectedCompetencyIds.includes(entry.id) ? "competency-card selected" : "competency-card"} key={entry.id}>
                        <div className="competency-card-top"><span>{entry.area}</span><b>Alternativa · non nativa</b></div>
                        <strong>{entry.name}</strong><p>{entry.description}</p>
                        <button type="button" className="secondary-button" onClick={() => toggleInitialCompetency(entry.id)} disabled={!selectedCompetencyIds.includes(entry.id) && selectedCompetencyIds.length >= 1}>
                          {selectedCompetencyIds.includes(entry.id) ? "✓ Scelta iniziale" : "Scegli come iniziale"}
                        </button>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
          <p className="step-validation-hint">{selectedCompetencyIds.length === 0 ? "Seleziona una competenza dal catalogo per continuare." : "Scelta registrata: questa sarà la competenza posseduta dall’inizio, senza essere considerata innata."}</p>
          <button type="submit" className="primary-button" disabled={selectedCompetencyIds.length === 0}>Conferma competenza e crea la scheda <span aria-hidden="true">→</span></button>
        </form>
      )}

      {character && showDossier && !showCreator && (
        <section className="character-sheet">
          <header className="character-sheet-head">
            <div>
              <p className="eyebrow">SCHEDA PERSONAGGIO</p>
              <h2>{character.name}</h2>
              <p>Livello 1 · Personaggio dell'archivio</p>
            </div>
            <button type="button" className="primary-button character-sheet-start" onClick={() => setShowGameDemo(true)}>▶ AVVIA DEMO</button>
          </header>

          <div className="character-sheet-frame">
            <nav className="character-sheet-tabs" aria-label="Sezioni della scheda personaggio">
              <button type="button" className={characterTab === "hero" ? "active" : ""} onClick={() => setCharacterTab("hero")}>Eroe</button>
              <button type="button" className={characterTab === "equip" ? "active" : ""} onClick={() => setCharacterTab("equip")}>Equip</button>
              <button type="button" className={characterTab === "skills" ? "active" : ""} onClick={() => setCharacterTab("skills")}>Abilità</button>
              <button type="button" className={characterTab === "items" ? "active" : ""} onClick={() => setCharacterTab("items")}>Item</button>
              <button type="button" className={characterTab === "extra1" ? "active" : ""} onClick={() => setCharacterTab("extra1")}>Extra 1</button>
              <button type="button" className={characterTab === "extra2" ? "active" : ""} onClick={() => setCharacterTab("extra2")}>Extra 2</button>
            </nav>

            <div className="character-sheet-content">
              {characterTab === "hero" && (
                <section>
                  <div className="character-sheet-summary">
                    <div className="character-sheet-portrait"><span>{character.name.trim().slice(0,1).toUpperCase()}</span><small>EROE</small></div>
                    <div className="character-sheet-identity">
                      <p className="eyebrow">IDENTITÀ</p><h3>{character.name}</h3>
                      <div className="character-sheet-resources">
                        <div><small>LIVELLO</small><b>1</b></div>
                        <div><small>ESPERIENZA</small><b>0 XP</b></div>
                        <div><small>ORO</small><b>0</b></div>
                      </div>
                    </div>
                  </div>
                  <div className="character-sheet-section-title"><div><p className="eyebrow">I SEI ATTRIBUTI UNIVERSALI</p><h3>Caratteristiche</h3></div><small>Valori assegnati in creazione</small></div>
                  <div className="character-sheet-attributes">
                    {ATTRIBUTE_KEYS.map(key => <div className="character-sheet-attribute" key={key}><span>{ATTRIBUTE_LABELS[key]}</span><b>{character.attributes[key]}</b></div>)}
                  </div>
                  <p className="character-sheet-note">Livello, esperienza e oro sono valori iniziali provvisori. Le regole di progressione e di economia non sono ancora collegate.</p>
                </section>
              )}

              {characterTab === "equip" && (
                <section>
                  <div className="character-sheet-section-title"><div><p className="eyebrow">DOTAZIONE</p><h3>Equipaggiamento</h3></div><small>Slot del personaggio</small></div>
                  <div className="character-sheet-equipment">
                    {["Testa","Corpo","Mani","Arma","Scudo","Accessorio"].map(slot => <div className="character-sheet-slot" key={slot}><small>{slot}</small><b>Slot vuoto</b></div>)}
                  </div>
                  <p className="character-sheet-note">Gli slot sono predisposti. Il catalogo degli equipaggiamenti e le regole per indossare gli oggetti saranno collegati al sistema Item.</p>
                </section>
              )}

              {characterTab === "skills" && (
                <section>
                  <div className="character-sheet-section-title"><div><p className="eyebrow">CAPACITÀ DEL PERSONAGGIO</p><h3>Abilità e competenze</h3></div><small>{character.skills.length} registrate</small></div>
                  {character.skills.length === 0 ? <div className="character-sheet-empty">Nessuna abilità o competenza registrata.</div> : (
                    <div className="character-sheet-skill-list">
                      {character.skills.map(skill => <article className="character-sheet-skill" key={skill.id}>
                        <div><b>{skill.name}</b><small>{skill.kind === "competency" ? "Competenza" : "Abilità"} · {skill.origin === "starting" ? "Scelta iniziale" : skill.origin === "acquired" ? "Acquisita" : "Origine non specificata"}</small></div>
                        <span>{skill.kind === "competency" ? "COMPETENZA" : "ABILITÀ"}</span>
                      </article>)}
                    </div>
                  )}
                  <p className="character-sheet-note">La scheda mostra i dati realmente salvati nel personaggio. Il catalogo e le regole delle abilità restano da revisionare.</p>
                </section>
              )}

              {characterTab === "items" && (
                <section>
                  <div className="character-sheet-section-title"><div><p className="eyebrow">OGGETTI TRASPORTATI</p><h3>Inventario</h3></div><small>0 oggetti registrati</small></div>
                  <div className="character-sheet-empty">L'inventario persistente non è ancora collegato al modello del personaggio. Qui compariranno gli oggetti reali, con quantità e comandi di gestione. Non mostro oggetti dimostrativi come se fossero già salvati.</div>
                </section>
              )}

              {characterTab === "extra1" && <section><div className="character-sheet-section-title"><div><p className="eyebrow">SEZIONE PROVVISORIA</p><h3>Extra 1</h3></div></div><div className="character-sheet-empty">Sezione riservata. Contenuto da definire.</div></section>}
              {characterTab === "extra2" && <section><div className="character-sheet-section-title"><div><p className="eyebrow">SEZIONE PROVVISORIA</p><h3>Extra 2</h3></div></div><div className="character-sheet-empty">Sezione riservata. Contenuto da definire.</div></section>}
            </div>
          </div>
        </section>
      )}

      <footer className="footer">
        <span>GDR SCI-FI</span>
        <span>{message}</span>
      </footer>
    </main>
  );
}
