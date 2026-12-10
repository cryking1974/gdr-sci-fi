import { useEffect, useMemo, useState } from "react";
import {
  ATTRIBUTE_KEYS,
  addSkill,
  createCharacter,
  updateAttribute,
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

const EMPTY_ATTRIBUTES: Record<AttributeKey, string> = {
  forza: "",
  destrezza: "",
  costituzione: "",
  intelligenza: "",
  saggezza: "",
  carisma: ""
};

export default function App() {
  const [character, setCharacter] = useState<Character | null>(() => loadCharacter());
  const [name, setName] = useState("");
  const [attributeInputs, setAttributeInputs] = useState(EMPTY_ATTRIBUTES);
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

  const completedAttributes = useMemo(
    () => ATTRIBUTE_KEYS.every((key) =>
      attributeInputs[key].trim() !== "" &&
      Number.isFinite(Number(attributeInputs[key]))
    ),
    [attributeInputs]
  );

  function createNewCharacter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!completedAttributes || !name.trim()) return;

    const attributes = Object.fromEntries(
      ATTRIBUTE_KEYS.map((key) => [key, Number(attributeInputs[key])])
    ) as Attributes;

    try {
      const next = createCharacter({
        id: crypto.randomUUID(),
        name,
        attributes
      });
      setCharacter(next);
      setMessage("Personaggio creato");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Errore nella creazione");
    }
  }

  function changeAttribute(key: AttributeKey, rawValue: string) {
    if (!character || rawValue.trim() === "") return;
    const value = Number(rawValue);
    if (!Number.isFinite(value)) return;
    setCharacter(updateAttribute(character, key, value));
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
    setAttributeInputs(EMPTY_ATTRIBUTES);
    setMessage("Personaggio rimosso dal dispositivo");
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="GDR SCI-FI home">
          <span className="brand-mark">G</span>
          <span>GDR <b>SCI-FI</b></span>
        </a>
        <span className="build-tag">PROTOTIPO · MOTORE RPG 0.1</span>
      </header>

      <section className="intro">
        <p className="eyebrow">IL TUO VIAGGIO COMINCIA QUI</p>
        <h1>Scheda <span>personaggio</span></h1>
        <p className="lead">
          Il primo pannello collegato al motore RPG. I valori sono scelti dal Game Designer:
          qui non imponiamo ancora regole di bilanciamento.
        </p>
      </section>

      {!character ? (
        <section className="panel create-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">NUOVO PERSONAGGIO</p>
              <h2>Creiamo le fondamenta</h2>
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

            <div className="section-heading attributes-heading">
              <div>
                <p className="eyebrow">I SEI ATTRIBUTI BASE</p>
                <h2>Caratteristiche</h2>
              </div>
              <span className="muted-note">Valori da definire</span>
            </div>
            <div className="attribute-grid">
              {ATTRIBUTE_KEYS.map((key) => (
                <label className="attribute-card" key={key}>
                  <span>{ATTRIBUTE_LABELS[key]}</span>
                  <input
                    type="number"
                    step="any"
                    value={attributeInputs[key]}
                    onChange={(event) => setAttributeInputs((current) => ({
                      ...current,
                      [key]: event.target.value
                    }))}
                    placeholder="—"
                    required
                  />
                </label>
              ))}
            </div>
            <p className="helper">
              Non sono stati stabiliti valori minimi, massimi o iniziali. Inserisci valori
              provvisori per provare la scheda.
            </p>
            <button className="primary-button" type="submit" disabled={!name.trim() || !completedAttributes}>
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
              <span className="muted-note">Modificabili</span>
            </div>
            <div className="attribute-grid">
              {ATTRIBUTE_KEYS.map((key) => (
                <label className="attribute-card" key={key}>
                  <span>{ATTRIBUTE_LABELS[key]}</span>
                  <input
                    type="number"
                    step="any"
                    value={character.attributes[key]}
                    onChange={(event) => changeAttribute(key, event.target.value)}
                    aria-label={ATTRIBUTE_LABELS[key]}
                  />
                </label>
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
                <small>La struttura è pronta; il catalogo e le regole li definiremo insieme.</small>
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
              <label className="field-label" htmlFor="skill-name">Aggiungi capacità</label>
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
        <span>{message || "Motore RPG · Primo incremento"}</span>
      </footer>
    </main>
  );
}
