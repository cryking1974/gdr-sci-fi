import { useEffect, useMemo, useRef, useState } from "react";
import {
  ATTRIBUTE_KEYS,
  CHARACTER_CREATION_RULES,
  addSkill,
  createCharacterFromAllocation,
  type AttributeKey,
  type Attributes,
  type Character,
  type SkillKind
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
  const [name, setName] = useState("");
  const [allocation, setAllocation] = useState<Attributes>(freshAllocation);
  const [skillName, setSkillName] = useState("");
  const [skillKind, setSkillKind] = useState<SkillKind>("competency");
  const [skillAttribute, setSkillAttribute] = useState<AttributeKey>("intelligenza");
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
        attributes: allocation
      });
      setArchive((current) => ({
        schemaVersion: 1,
        activeCharacterId: next.id,
        characters: [...current.characters, next]
      }));
      setName("");
      setAllocation(freshAllocation());
      setShowCreator(false);
      setMessage("Personaggio creato e aggiunto all'archivio");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Errore nella creazione");
    }
  }

  function addNewSkill(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!character || !skillName.trim()) return;
    try {
      updateArchiveCharacter(addSkill(character, {
        id: crypto.randomUUID(),
        name: skillName.trim(),
        kind: skillKind,
        governingAttribute: skillAttribute
      }));
      setSkillName("");
      setMessage("Abilità o competenza aggiunta");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Errore nell'aggiunta");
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
        <span className="build-tag">PROTOTIPO · ARCHIVIO 0.3</span>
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
          setName("");
          setAllocation(freshAllocation());
        }}>
          {showCreator ? "Chiudi creazione" : "+ Nuovo personaggio"}
        </button>
      </section>

      {showCreator && (
        <section className="panel create-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">NUOVO PERSONAGGIO</p>
              <h2>Distribuzione attributi</h2>
            </div>
            <span className="step-number">01</span>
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
            <form className="skill-form" onSubmit={addNewSkill}>
              <label className="field-label" htmlFor="skill-name">Aggiungi capacità (strumento provvisorio)</label>
              <input id="skill-name" className="text-input" value={skillName}
                onChange={(event) => setSkillName(event.target.value)} placeholder="Es. Ingegneria" required/>
              <div className="form-row">
                <label><span className="field-label">Tipo</span>
                  <select value={skillKind} onChange={(event) => setSkillKind(event.target.value as SkillKind)}>
                    <option value="competency">Competenza</option><option value="ability">Abilità</option>
                  </select>
                </label>
                <label><span className="field-label">Attributo principale</span>
                  <select value={skillAttribute} onChange={(event) => setSkillAttribute(event.target.value as AttributeKey)}>
                    {ATTRIBUTE_KEYS.map((key) => <option value={key} key={key}>{ATTRIBUTE_LABELS[key]}</option>)}
                  </select>
                </label>
              </div>
              <button className="secondary-button" type="submit" disabled={!skillName.trim()}>+ Aggiungi alla scheda</button>
            </form>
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
