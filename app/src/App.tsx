import { useEffect, useMemo, useState } from "react";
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
import { loadCharacter, removeCharacter, saveCharacter } from "./storage";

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

export default function App() {
  const [character, setCharacter] = useState<Character | null>(() => loadCharacter());
  const [name, setName] = useState("");
  const [allocation, setAllocation] = useState<Attributes>(INITIAL_ATTRIBUTES);
  const [skillName, setSkillName] = useState("");
  const [skillKind, setSkillKind] = useState<SkillKind>("competency");
  const [skillAttribute, setSkillAttribute] = useState<AttributeKey>("intelligenza");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (character) {
      try {
        saveCharacter(character);
        setMessage("Salvataggio locale aggiornato");
      } catch {
        setMessage("Impossibile salvare nel browser");
      }
    }
  }, [character]);

  const spentPoints = useMemo(
    () => ATTRIBUTE_KEYS.reduce((sum, key) => sum + allocation[key], 0),
    [allocation]
  );
  const remainingPoints = CHARACTER_CREATION_RULES.totalPoints - spentPoints;
  const allocationValid = remainingPoints === 0;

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
      setCharacter(next);
      setMessage("Personaggio creato");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Errore nella creazione");
    }
  }

  function addNewSkill(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!character || !skillName.trim()) return;

    try {
      setCharacter(addSkill(character, {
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

  function deleteCharacter() {
    removeCharacter();
    setCharacter(null);
    setName("");
    setAllocation(INITIAL_ATTRIBUTES);
    setMessage("Personaggio rimosso dal dispositivo");
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="GDR SCI-FI home">
          <span className="brand-mark">G</span>
          <span>GDR <b>SCI-FI</b></span>
        </a>
        <span className="build-tag">PROTOTIPO · MOTORE RPG 0.2.1</span>
      </header>

      <section className="intro">
        <p className="eyebrow">IL TUO VIAGGIO COMINCIA QUI</p>
        <h1>Scheda <span>personaggio</span></h1>
        <p className="lead">
          Distribuisci i punti tra i sei attributi. Il personaggio conserva i propri valori
          mentre viaggia tra avventure e ambientazioni.
        </p>
      </section>

      {!character ? (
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
            <input
              id="character-name"
              className="text-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Come si chiama?"
              required
            />

            <div className="allocation-summary" aria-live="polite">
              <div>
                <span className="eyebrow">PUNTI RIMANENTI</span>
                <strong className={remainingPoints < 0 ? "points-negative" : ""}>{remainingPoints}</strong>
              </div>
              <div className="allocation-total">
                <span>Distribuiti</span>
                <b>{spentPoints} / {CHARACTER_CREATION_RULES.totalPoints}</b>
              </div>
            </div>

            <div className="section-heading attributes-heading">
              <div>
                <p className="eyebrow">I SEI ATTRIBUTI UNIVERSALI</p>
                <h2>Caratteristiche</h2>
              </div>
              <span className="muted-note">
                Min {CHARACTER_CREATION_RULES.minimumPerAttribute} · Max {CHARACTER_CREATION_RULES.maximumAtCreation}
              </span>
            </div>
            <div className="attribute-grid">
              {ATTRIBUTE_KEYS.map((key) => (
                <div className="attribute-card allocation-card" key={key}>
                  <span>{ATTRIBUTE_LABELS[key]}</span>
                  <div className="allocation-controls">
                    <button
                      type="button"
                      className="allocation-button"
                      onClick={() => changeAllocation(key, -1)}
                      disabled={allocation[key] <= CHARACTER_CREATION_RULES.minimumPerAttribute}
                      aria-label={`Riduci ${ATTRIBUTE_LABELS[key]}`}
                    >−</button>
                    <strong>{allocation[key]}</strong>
                    <button
                      type="button"
                      className="allocation-button"
                      onClick={() => changeAllocation(key, 1)}
                      disabled={remainingPoints <= 0 || allocation[key] >= CHARACTER_CREATION_RULES.maximumAtCreation}
                      aria-label={`Aumenta ${ATTRIBUTE_LABELS[key]}`}
                    >+</button>
                  </div>
                </div>
              ))}
            </div>
            <p className="helper">
              Regole provvisorie del prototipo: {CHARACTER_CREATION_RULES.totalPoints} punti totali,
              minimo {CHARACTER_CREATION_RULES.minimumPerAttribute} e massimo
              { " " }{CHARACTER_CREATION_RULES.maximumAtCreation} per attributo alla creazione.
              La progressione successiva potrà superare questi valori.
            </p>
            <button className="primary-button" type="submit" disabled={!name.trim() || !allocationValid}>
              Crea personaggio <span aria-hidden="true">→</span>
            </button>
          </form>
        </section>
      ) : (
        <>
          <section className="panel character-panel">
            <div className="character-head">
              <div className="avatar">{character.name.trim().slice(0, 1).toUpperCase()}</div>
              <div className="character-title">
                <p className="eyebrow">PERSONAGGIO ATTIVO</p>
                <h2>{character.name}</h2>
                <span className="character-id">ID · {character.id}</span>
              </div>
              <span className="saved-pill"><i /> LOCALE</span>
            </div>

            <div className="section-heading attributes-heading">
              <div>
                <p className="eyebrow">CARATTERISTICHE</p>
                <h2>Attributi base</h2>
              </div>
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
              <div>
                <p className="eyebrow">CAPACITÀ DEL PERSONAGGIO</p>
                <h2>Abilità e competenze</h2>
              </div>
              <span className="count-badge">{character.skills.length}</span>
            </div>

            {character.skills.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">✳</span>
                <p>Nessuna abilità o competenza inserita.</p>
                <small>Il catalogo verrà collegato in un incremento successivo.</small>
              </div>
            ) : (
              <div className="skill-list">
                {character.skills.map((skill) => (
                  <article className="skill-row" key={skill.id}>
                    <div className="skill-symbol">{skill.kind === "ability" ? "A" : "C"}</div>
                    <div className="skill-info">
                      <strong>{skill.name}</strong>
                      <span>{skill.kind === "ability" ? "Abilità" : "Competenza"}</span>
                    </div>
                    <div className="skill-attribute">
                      <small>Attributo principale</small>
                      <b>{ATTRIBUTE_LABELS[skill.governingAttribute]}</b>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <form className="skill-form" onSubmit={addNewSkill}>
              <label className="field-label" htmlFor="skill-name">Aggiungi capacità (strumento provvisorio)</label>
              <input
                id="skill-name"
                className="text-input"
                value={skillName}
                onChange={(event) => setSkillName(event.target.value)}
                placeholder="Es. Ingegneria"
                required
              />
              <div className="form-row">
                <label>
                  <span className="field-label">Tipo</span>
                  <select value={skillKind} onChange={(event) => setSkillKind(event.target.value as SkillKind)}>
                    <option value="competency">Competenza</option>
                    <option value="ability">Abilità</option>
                  </select>
                </label>
                <label>
                  <span className="field-label">Attributo principale</span>
                  <select value={skillAttribute} onChange={(event) => setSkillAttribute(event.target.value as AttributeKey)}>
                    {ATTRIBUTE_KEYS.map((key) => (
                      <option value={key} key={key}>{ATTRIBUTE_LABELS[key]}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button className="secondary-button" type="submit" disabled={!skillName.trim()}>
                + Aggiungi alla scheda
              </button>
            </form>
          </section>

          <div className="danger-zone">
            <span>Il personaggio è salvato in questo browser.</span>
            <button type="button" onClick={deleteCharacter}>Rimuovi personaggio</button>
          </div>
        </>
      )}

      <footer className="footer">
        <span>GDR SCI-FI</span>
        <span>{message || "Motore RPG · Creazione personaggio 0.2"}</span>
      </footer>
    </main>
  );
}
