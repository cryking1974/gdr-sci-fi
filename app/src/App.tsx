import { useEffect, useMemo, useRef, useState } from "react";
import {
  ATTRIBUTE_KEYS,
  CHARACTER_CREATION_RULES,
  addSkill,
  createCharacterFromAllocation,
  COMPETENCY_CATALOG,
  getSuggestedCompetencies,
  type AttributeKey,
  type Attributes,
  type Character,
  type CompetencyDefinition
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
  ATTRIBUTE_KEYS.map((key) => [key, 12])
) as Attributes;

function freshAllocation(): Attributes {
  return { ...INITIAL_ATTRIBUTES };
}

export default function App() {
  const [archive, setArchive] = useState<CharacterArchive>(() => loadArchive());
  const [showCreator, setShowCreator] = useState(false);
  const [creatorStep, setCreatorStep] = useState<"presentation" | "details">("presentation");
  const [name, setName] = useState("");
  const [allocation, setAllocation] = useState<Attributes>(freshAllocation);
  const [catalogFilter, setCatalogFilter] = useState("Tutte");
  const [creationCatalogFilter, setCreationCatalogFilter] = useState("Tutte");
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

  const spentPoints = useMemo(
    () => ATTRIBUTE_KEYS.reduce((sum, key) => sum + allocation[key], 0),
    [allocation]
  );
  const remainingPoints = CHARACTER_CREATION_RULES.totalPoints - spentPoints;
  const allocationValid = remainingPoints === 0;
  const creationSuggestions = getSuggestedCompetencies(allocation);
  const creationCatalogAreas = ["Tutte", ...Array.from(new Set(COMPETENCY_CATALOG.map((entry) => entry.area)))];
  const creationCatalog = COMPETENCY_CATALOG.filter((entry) =>
    creationCatalogFilter === "Tutte" || entry.area === creationCatalogFilter
  );

  function updateArchiveCharacter(updated: Character) {
    setArchive((current) => ({
      ...current,
      characters: current.characters.map((item) =>
        item.id === updated.id ? updated : item
      )
    }));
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
    if (!allocationValid || !name.trim()) return;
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
          governingAttribute: entry.governingAttribute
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
      setMessage("Personaggio creato e aggiunto all'archivio");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Errore nella creazione");
    }
  }

  const suggestedCompetencies = useMemo(
    () => character ? getSuggestedCompetencies(character.attributes) : [],
    [character]
  );
  const availableCompetencies = useMemo(
    () => COMPETENCY_CATALOG.filter((entry) =>
      !character?.skills.some((skill) => skill.catalogId === entry.id)
    ),
    [character]
  );
  const catalogAreas = ["Tutte", ...Array.from(new Set(COMPETENCY_CATALOG.map((entry) => entry.area)))];
  const filteredCompetencies = availableCompetencies.filter(
    (entry) => catalogFilter === "Tutte" || entry.area === catalogFilter
  );

  function acquireCompetency(competency: CompetencyDefinition) {
    if (!character) return;
    try {
      updateArchiveCharacter(addSkill(character, {
        id: crypto.randomUUID(),
        catalogId: competency.id,
        name: competency.name,
        kind: "competency",
        governingAttribute: competency.governingAttribute
      }));
      setMessage(`Competenza acquisita: ${competency.name}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Errore nell'acquisizione");
    }
  }

  function selectCharacter(id: string) {
    setArchive((current) => ({ ...current, activeCharacterId: id }));
    setShowCreator(false);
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
      setMessage(`Importati ${imported.length} personaggi`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Backup non valido");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="GDR SCI-FI home">
          <span className="brand-mark">G</span>
          <span>GDR <b>SCI-FI</b></span>
        </a>
        <span className="build-tag">ALPHA · COMPETENZE 0.4</span>
      </header>

      <section className="intro">
        <p className="eyebrow">IL TUO VIAGGIO COMINCIA QUI</p>
        <h1>Archivio <span>personaggi</span></h1>
        <p className="lead">
          Crea più personaggi, passa da uno all'altro e duplica una scheda per fare esperimenti.
          Ogni personaggio resta separato e viene salvato in questo browser.
        </p>
      </section>

      <section className="panel archive-panel">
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
                    <small>{item.id === character?.id ? "Personaggio attivo" : "Personaggio salvato"} · For {item.attributes.forza} · Int {item.attributes.intelligenza}</small>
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
          setCreatorStep("presentation");
          setName("");
          setAllocation(freshAllocation());
          setSelectedCompetencyIds([]);
          setCreationCatalogFilter("Tutte");
        }}>
          {showCreator ? "Chiudi creazione" : "+ Nuovo personaggio"}
        </button>
      </section>

      {showCreator && creatorStep === "presentation" && (
        <section className="panel sheet-intro-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">CREAZIONE PERSONAGGIO · PASSO 1 DI 5</p>
              <h2>Questa sarà la tua scheda</h2>
              <p className="lead sheet-intro-copy">Prima di costruire il personaggio, ecco il dossier che lo accompagnerà durante le avventure. Le sezioni sono già qui: alcune si compileranno adesso, altre durante il gioco.</p>
            </div>
            <span className="step-number">01 / 05</span>
          </div>

          <div className="character-sheet-preview">
            <div className="preview-identity">
              <div className="preview-portrait"><span>?</span><small>RITRATTO</small></div>
              <div className="preview-identity-copy">
                <p className="eyebrow">DOSSIER PERSONAGGIO</p>
                <h3>Nome non assegnato</h3>
                <p>Identità, origine e dettagli personali</p>
                <span className="preview-status">IN CREAZIONE</span>
              </div>
              <div className="preview-level"><small>LIVELLO</small><strong>—</strong></div>
            </div>

            <div className="preview-section">
              <div className="preview-section-title"><span>01</span><h3>Attributi</h3><small>Caratteristiche fondamentali</small></div>
              <div className="preview-attributes">
                {ATTRIBUTE_KEYS.map((key) => <div className="preview-attribute" key={key}><span>{ATTRIBUTE_LABELS[key]}</span><strong>—</strong></div>)}
              </div>
            </div>

            <div className="preview-two-columns">
              <div className="preview-section">
                <div className="preview-section-title"><span>02</span><h3>Abilità e competenze</h3></div>
                <div className="preview-placeholder"><b>Ancora da definire</b><small>Capacità, specializzazioni e progressi</small></div>
              </div>
              <div className="preview-section">
                <div className="preview-section-title"><span>03</span><h3>Equipaggiamento</h3></div>
                <div className="preview-placeholder"><b>Ancora da definire</b><small>Armature, abiti e oggetti indossati</small></div>
              </div>
              <div className="preview-section">
                <div className="preview-section-title"><span>04</span><h3>Armi</h3></div>
                <div className="preview-placeholder"><b>Nessuna arma registrata</b><small>Armi disponibili e relative caratteristiche</small></div>
              </div>
              <div className="preview-section">
                <div className="preview-section-title"><span>05</span><h3>Inventario</h3></div>
                <div className="preview-placeholder"><b>Inventario vuoto</b><small>Oggetti, risorse e reperti raccolti</small></div>
              </div>
              <div className="preview-section">
                <div className="preview-section-title"><span>06</span><h3>Progressione</h3></div>
                <div className="preview-placeholder"><b>In attesa di avventure</b><small>Esperienza, avanzamenti e traguardi</small></div>
              </div>
              <div className="preview-section">
                <div className="preview-section-title"><span>07</span><h3>Missioni e diario</h3></div>
                <div className="preview-placeholder"><b>Nessuna missione attiva</b><small>Obiettivi, eventi e appunti della storia</small></div>
              </div>
            </div>
          </div>

          <div className="sheet-intro-footer">
            <p>Questa è l'anteprima della struttura prevista. Le sezioni non ancora sviluppate sono mostrate come segnaposto, non come funzioni già disponibili.</p>
            <button type="button" className="primary-button" onClick={() => setCreatorStep("details")}>Inizia a creare il personaggio <span aria-hidden="true">→</span></button>
          </div>
        </section>
      )}

      {showCreator && creatorStep === "details" && (
        <section className="panel create-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">CREAZIONE PERSONAGGIO · PASSO 2 DI 5</p>
              <h2>Identità e caratteristiche</h2>
            </div>
            <button type="button" className="back-step-button" onClick={() => setCreatorStep("presentation")}>← Scheda</button>
          </div>
          <form onSubmit={createNewCharacter}>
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
            <p className="helper">Regole provvisorie: {CHARACTER_CREATION_RULES.totalPoints} punti totali, minimo {CHARACTER_CREATION_RULES.minimumPerAttribute} e massimo {CHARACTER_CREATION_RULES.maximumAtCreation} per attributo alla creazione.</p>

            <section className="creation-competencies">
              <div className="section-heading competency-heading">
                <div><p className="eyebrow">IDENTITÀ DEL PERSONAGGIO</p><h2>Scegli le competenze iniziali</h2>
                  <p className="helper">Le proposte cambiano mentre distribuisci i punti. Puoi scegliere anche competenze fuori dai suggerimenti.</p></div>
                <span className="count-badge">{selectedCompetencyIds.length} scelte</span>
              </div>
              <p className="field-label">Suggerite dai tuoi attributi migliori</p>
              <div className="competency-grid">
                {creationSuggestions.map((entry) => (
                  <article className={selectedCompetencyIds.includes(entry.id) ? "competency-card suggested selected" : "competency-card suggested"} key={entry.id}>
                    <div className="competency-card-top"><span>{entry.area}</span><b>{ATTRIBUTE_LABELS[entry.governingAttribute]} · {allocation[entry.governingAttribute]}</b></div>
                    <strong>{entry.name}</strong><p>{entry.description}</p>
                    <button type="button" className="secondary-button" onClick={() => setSelectedCompetencyIds((current) => current.includes(entry.id) ? current.filter((id) => id !== entry.id) : [...current, entry.id])}>
                      {selectedCompetencyIds.includes(entry.id) ? "✓ Selezionata" : "+ Seleziona"}
                    </button>
                  </article>
                ))}
              </div>
              <div className="catalog-browser">
                <p className="field-label">Oppure esplora tutto il catalogo</p>
                <select className="catalog-filter" aria-label="Filtra competenze iniziali per area" value={creationCatalogFilter} onChange={(event) => setCreationCatalogFilter(event.target.value)}>
                  {creationCatalogAreas.map((area) => <option value={area} key={area}>{area}</option>)}
                </select>
                <div className="competency-grid">
                  {creationCatalog.filter((entry) => !creationSuggestions.some((suggested) => suggested.id === entry.id)).map((entry) => (
                    <article className={selectedCompetencyIds.includes(entry.id) ? "competency-card selected" : "competency-card"} key={entry.id}>
                      <div className="competency-card-top"><span>{entry.area}</span><b>{ATTRIBUTE_LABELS[entry.governingAttribute]}</b></div>
                      <strong>{entry.name}</strong><p>{entry.description}</p>
                      <button type="button" className="secondary-button" onClick={() => setSelectedCompetencyIds((current) => current.includes(entry.id) ? current.filter((id) => id !== entry.id) : [...current, entry.id])}>
                        {selectedCompetencyIds.includes(entry.id) ? "✓ Selezionata" : "+ Seleziona"}
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            </section>
            <button className="primary-button" type="submit" disabled={!name.trim() || !allocationValid}>Crea personaggio <span aria-hidden="true">→</span></button>
          </form>
        </section>
      )}

      {character && !showCreator && (
        <>
          <section className="panel character-panel">
            <div className="character-head">
              <div className="avatar">{character.name.trim().slice(0, 1).toUpperCase()}</div>
              <div className="character-title">
                <p className="eyebrow">PERSONAGGIO ATTIVO</p>
                <h2>{character.name}</h2>
                <span className="character-id">ID · {character.id}</span>
              </div>
              <span className="saved-pill"><i/> LOCALE</span>
            </div>
            <div className="section-heading attributes-heading">
              <div><p className="eyebrow">CARATTERISTICHE</p><h2>Attributi base</h2></div>
              <span className="muted-note">Scheda persistente</span>
            </div>
            <div className="attribute-grid">
              {ATTRIBUTE_KEYS.map((key) => (
                <div className="attribute-card" key={key}>
                  <span>{ATTRIBUTE_LABELS[key]}</span>
                  <strong className="attribute-value">{character.attributes[key]}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="panel skills-panel">
            <div className="section-heading">
              <div><p className="eyebrow">CAPACITÀ DEL PERSONAGGIO</p><h2>Abilità e competenze</h2></div>
              <span className="count-badge">{character.skills.length}</span>
            </div>
            {character.skills.length === 0 ? (
              <div className="empty-state"><span className="empty-icon">✳</span>
                <p>Nessuna abilità o competenza inserita.</p>
                <small>Il catalogo verrà collegato in un incremento successivo.</small>
              </div>
            ) : (
              <div className="skill-list">
                {character.skills.map((skill) => (
                  <article className="skill-row" key={skill.id}>
                    <div className="skill-symbol">{skill.kind === "ability" ? "A" : "C"}</div>
                    <div className="skill-info"><strong>{skill.name}</strong>
                      <span>{skill.kind === "ability" ? "Abilità" : "Competenza"}</span></div>
                    <div className="skill-attribute"><small>Attributo principale</small>
                      <b>{ATTRIBUTE_LABELS[skill.governingAttribute]}</b></div>
                  </article>
                ))}
              </div>
            )}
            <div className="competency-picker">
              <div className="section-heading competency-heading">
                <div>
                  <p className="eyebrow">SCELTE CONSIGLIATE</p>
                  <h3>In base ai tuoi attributi</h3>
                  <p className="helper">In evidenza le competenze collegate ai due attributi più alti. Le altre restano disponibili.</p>
                </div>
              </div>
              <div className="competency-grid">
                {suggestedCompetencies.filter((entry) => !character.skills.some((skill) => skill.catalogId === entry.id)).map((entry) => (
                  <article className="competency-card suggested" key={entry.id}>
                    <div className="competency-card-top">
                      <span>{entry.area}</span>
                      <b>{ATTRIBUTE_LABELS[entry.governingAttribute]} · {character.attributes[entry.governingAttribute]}</b>
                    </div>
                    <strong>{entry.name}</strong>
                    <p>{entry.description}</p>
                    <button type="button" className="secondary-button" onClick={() => acquireCompetency(entry)}>+ Acquisisci</button>
                  </article>
                ))}
              </div>
              <div className="catalog-browser">
                <div className="section-heading">
                  <div><p className="eyebrow">CATALOGO COMPLETO</p><h3>Tutte le competenze</h3></div>
                  <span className="count-badge">{availableCompetencies.length}</span>
                </div>
                <label className="field-label" htmlFor="competency-area">Filtra per area</label>
                <select id="competency-area" className="catalog-filter" value={catalogFilter} onChange={(event) => setCatalogFilter(event.target.value)}>
                  {catalogAreas.map((area) => <option value={area} key={area}>{area}</option>)}
                </select>
                <div className="competency-grid">
                  {filteredCompetencies.map((entry) => (
                    <article className="competency-card" key={entry.id}>
                      <div className="competency-card-top"><span>{entry.area}</span><b>{ATTRIBUTE_LABELS[entry.governingAttribute]}</b></div>
                      <strong>{entry.name}</strong>
                      <p>{entry.description}</p>
                      <button type="button" className="secondary-button" onClick={() => acquireCompetency(entry)}>+ Acquisisci</button>
                    </article>
                  ))}
                  {filteredCompetencies.length === 0 && <p className="catalog-empty">Non ci sono altre competenze in quest'area.</p>}
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      <footer className="footer">
        <span>GDR SCI-FI</span>
        <span>{message}</span>
      </footer>
    </main>
  );
}
