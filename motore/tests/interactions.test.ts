import { describe, expect, it } from "vitest";
import {
  executeInteractionAction,
  getInteractionOptions,
  InteractionUnavailableError,
  type InteractionDefinition,
  type JsonObject,
  createCharacter
} from "../src/index.js";

const terminal: InteractionDefinition = {
  id: "service-terminal",
  targetId: "terminal-west",
  title: "Terminale di servizio",
  actions: [
    {
      id: "read-maintenance",
      label: "Leggi il registro di manutenzione",
      response: "Il quadro tecnico richiede un intervento.",
      effects: [{ type: "set-state", key: "maintenance-log-read", value: true }]
    },
    {
      id: "analyze-interlock",
      label: "Analizza l'interblocco",
      response: "L'interblocco magnetico è attivo.",
      effects: [{ type: "set-state", key: "door-interlock-known", value: true }]
    }
  ]
};

const door: InteractionDefinition = {
  id: "sealed-door",
  targetId: "east-door",
  title: "Porta est",
  actions: [
    {
      id: "inspect-known-interlock",
      label: "Esamina la porta",
      response: "Conosci il problema: l'interblocco magnetico richiede un intervento.",
      conditions: [{ type: "state-equals", key: "door-interlock-known", value: true }]
    },
    {
      id: "inspect-unknown-interlock",
      label: "Esamina la porta",
      response: "La porta è sigillata. Non conosci ancora la causa.",
      conditions: [{ type: "state-missing", key: "door-interlock-known" }]
    }
  ]
};

describe("Interazioni modulari", () => {
  it("espone opzioni dichiarate dal contenuto senza legarle a uno scenario", () => {
    expect(getInteractionOptions(terminal, {})).toEqual([
      { id: "read-maintenance", label: "Leggi il registro di manutenzione", available: true },
      { id: "analyze-interlock", label: "Analizza l'interblocco", available: true }
    ]);
  });

  it("applica effetti allo stato della partita senza mutare lo stato originale", () => {
    const initial: JsonObject = { visited: ["entry"] };
    const result = executeInteractionAction(terminal, "analyze-interlock", initial);

    expect(result.response).toBe("L'interblocco magnetico è attivo.");
    expect(result.worldState["door-interlock-known"]).toBe(true);
    expect(initial["door-interlock-known"]).toBeUndefined();
  });

  it("valuta una condizione in un'interazione successiva", () => {
    const known = executeInteractionAction(terminal, "analyze-interlock", {}).worldState;
    const options = getInteractionOptions(door, known);

    expect(options.map((option) => option.available)).toEqual([true, false]);
  });

  it("rifiuta un'azione che non soddisfa le condizioni", () => {
    expect(() => executeInteractionAction(door, "inspect-known-interlock", {}))
      .toThrow(InteractionUnavailableError);
  });

  it("può rimuovere uno stato con un effetto dichiarato", () => {
    const definition: InteractionDefinition = {
      id: "reset",
      targetId: "panel",
      title: "Pannello",
      actions: [{
        id: "reset-alarm",
        label: "Reset",
        response: "Allarme resettato.",
        effects: [{ type: "delete-state", key: "alarm-active" }]
      }]
    };

    const result = executeInteractionAction(definition, "reset-alarm", { "alarm-active": true });
    expect(result.worldState["alarm-active"]).toBeUndefined();
  });

  it("rifiuta un identificativo di azione inesistente", () => {
    expect(() => executeInteractionAction(terminal, "missing", {}))
      .toThrow("Azione non trovata");
  });
});


describe("requisiti competenza nelle interazioni", () => {
  const technician = createCharacter({
    id: "tech-1",
    name: "Tecnico",
    attributes: { forza: 10, destrezza: 10, costituzione: 10, intelligenza: 10, saggezza: 10, carisma: 10 },
    skills: [{ id: "repair", name: "Riparazione", kind: "competency", catalogId: "technical.repair", level: 4 }]
  });
  const engineeringPanel: InteractionDefinition = {
    id: "engineering-panel",
    targetId: "panel-1",
    title: "Pannello tecnico",
    actions: [{
      id: "repair-reactor",
      label: "Ripara il regolatore",
      response: "Il regolatore torna operativo.",
      competencyRequirements: [{ catalogId: "technical.repair", minimumLevel: 3 }]
    }]
  };

  it("mostra e consente l'azione quando il personaggio soddisfa i requisiti", () => {
    expect(getInteractionOptions(engineeringPanel, {}, technician)[0]?.available).toBe(true);
    expect(executeInteractionAction(engineeringPanel, "repair-reactor", {}, technician).response)
      .toBe("Il regolatore torna operativo.");
  });

  it("nasconde l'accesso e rifiuta l'esecuzione senza competenza adeguata", () => {
    const untrained = createCharacter({
      id: "untrained",
      name: "Esploratore",
      attributes: technician.attributes,
      skills: []
    });
    expect(getInteractionOptions(engineeringPanel, {}, untrained)[0]?.available).toBe(false);
    expect(() => executeInteractionAction(engineeringPanel, "repair-reactor", {}, untrained))
      .toThrow(InteractionUnavailableError);
    expect(getInteractionOptions(engineeringPanel, {})[0]?.available).toBe(false);
  });
});


describe("prove nelle interazioni", () => {
  const engineer = createCharacter({
    id: "engineer-check",
    name: "Ingegnere",
    attributes: { forza: 10, destrezza: 10, costituzione: 10, intelligenza: 14, saggezza: 10, carisma: 10 },
    skills: [{ id: "repair-check", name: "Riparazione", kind: "competency", catalogId: "technical.repair", level: 4 }]
  });
  const reactor: InteractionDefinition = {
    id: "reactor-check",
    targetId: "reactor-1",
    title: "Regolatore del reattore",
    actions: [{
      id: "stabilize",
      label: "Stabilizza il regolatore",
      response: "Il tentativo è concluso.",
      skillCheck: {
        definition: {
          attribute: "intelligenza",
          difficulty: 15,
          competency: { catalogId: "technical.repair", minimumLevel: 3, bonusByLevel: { 4: 3 } }
        },
        successResponse: "Regolatore stabilizzato.",
        failureResponse: "Il regolatore resta instabile.",
        successEffects: [{ type: "set-state", key: "reactor-stable", value: true }],
        failureEffects: [{ type: "set-state", key: "reactor-alert", value: true }]
      }
    }]
  };

  it("applica solo gli effetti dell'esito positivo", () => {
    const result = executeInteractionAction(reactor, "stabilize", {}, engineer, { roll: 12, attributeModifier: 1 });
    expect(result.skillCheck?.success).toBe(true);
    expect(result.response).toBe("Regolatore stabilizzato.");
    expect(result.worldState["reactor-stable"]).toBe(true);
    expect(result.worldState["reactor-alert"]).toBeUndefined();
  });

  it("applica solo gli effetti dell'esito negativo", () => {
    const result = executeInteractionAction(reactor, "stabilize", {}, engineer, { roll: 8, attributeModifier: 1 });
    expect(result.skillCheck?.success).toBe(false);
    expect(result.response).toBe("Il regolatore resta instabile.");
    expect(result.worldState["reactor-alert"]).toBe(true);
    expect(result.worldState["reactor-stable"]).toBeUndefined();
  });

  it("richiede input esplicito per una prova", () => {
    expect(() => executeInteractionAction(reactor, "stabilize", {}, engineer))
      .toThrow("richiede il tiro e il modificatore attributo");
  });
});


describe("disponibilità delle prove nelle interazioni", () => {
  const definition: InteractionDefinition = {
    id: "skill-check-access",
    targetId: "locked-panel",
    title: "Pannello bloccato",
    actions: [{
      id: "bypass",
      label: "Disattiva il blocco",
      response: "Blocco disattivato.",
      skillCheck: {
        definition: {
          attribute: "intelligenza",
          difficulty: 12,
          competency: { catalogId: "technical.repair", minimumLevel: 3, bonusByLevel: { 4: 2 } }
        }
      }
    }]
  };
  const qualified = createCharacter({
    id: "qualified",
    name: "Tecnico",
    attributes: { forza: 10, destrezza: 10, costituzione: 10, intelligenza: 10, saggezza: 10, carisma: 10 },
    skills: [{ id: "repair-qualified", name: "Riparazione", kind: "competency", catalogId: "technical.repair", level: 4 }]
  });
  const unqualified = createCharacter({
    id: "unqualified",
    name: "Esploratore",
    attributes: { forza: 10, destrezza: 10, costituzione: 10, intelligenza: 10, saggezza: 10, carisma: 10 },
    skills: []
  });

  it("mostra l'azione solo se la competenza richiesta è posseduta", () => {
    expect(getInteractionOptions(definition, {}, qualified)[0]?.available).toBe(true);
    expect(getInteractionOptions(definition, {}, unqualified)[0]?.available).toBe(false);
    expect(getInteractionOptions(definition, {})[0]?.available).toBe(false);
  });
  it("non mostra una prova se manca il bonus per il livello posseduto", () => {
    const incomplete: InteractionDefinition = {
      ...definition,
      actions: [{
        ...definition.actions[0]!,
        skillCheck: {
          ...definition.actions[0]!.skillCheck!,
          definition: {
            ...definition.actions[0]!.skillCheck!.definition,
            competency: {
              ...definition.actions[0]!.skillCheck!.definition.competency!,
              bonusByLevel: {}
            }
          }
        }
      }]
    };
    expect(getInteractionOptions(incomplete, {}, qualified)[0]?.available).toBe(false);
  });
  });
});
