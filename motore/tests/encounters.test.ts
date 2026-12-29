import { describe, expect, it } from "vitest";
import { createCatalogRegistry } from "../src/catalog.js";
import {
  createEncounter,
  EncounterValidationError,
  finishEncounter,
  startEncounter,
  updateEncounterParticipant,
  setEncounterTurnOrder,
  getCurrentEncounterTurn,
  advanceEncounterTurn,
  recordEncounterAction,
  setCombatantHealth,
  applyCombatDamage,
  resolveCombatAttack,
  getEffectiveCombatDefense,
  resolveCombatAttackUsingStats
} from "../src/encounters.js";
import { AbilityValidationError, resolveCombatAbility } from "../src/abilities.js";
import { createCharacter } from "../src/character.js";
import { resolveEnemyCombatTurn } from "../src/enemy-ai.js";

const catalog = createCatalogRegistry({
  schemaVersion: 1,
  contentVersion: "0.1.0",
  items: [],
  creatures: [{
    id: "CREATURE_MAINT_DRONE",
    kind: "creature",
    name: "Drone manutentore",
    description: "Unità automatica di manutenzione.",
    species: "robot",
    category: "synthetic",
    tags: ["mechanical"]
  }]
});

const prepared = () => createEncounter("encounter-1", [
  { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party" },
  { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent" }
], catalog);

describe("Stato runtime degli incontri", () => {
  it("crea un incontro preparato collegato al catalogo creature", () => {
    const encounter = prepared();
    expect(encounter.status).toBe("prepared");
    expect(encounter.participants[1].definitionId).toBe("CREATURE_MAINT_DRONE");
    expect(encounter.participants[1].status).toBe("present");
  });

  it("rifiuta riferimenti a creature inesistenti", () => {
    expect(() => createEncounter("bad", [
      { instanceId: "hero", kind: "character", definitionId: "character-1", side: "party" },
      { instanceId: "unknown", kind: "creature", definitionId: "MISSING", side: "opponent" }
    ], catalog)).toThrow(EncounterValidationError);
  });

  it("richiede entrambi gli schieramenti e ID istanza univoci", () => {
    expect(() => createEncounter("bad", [
      { instanceId: "hero", kind: "character", definitionId: "character-1", side: "party" },
      { instanceId: "hero", kind: "character", definitionId: "character-2", side: "party" }
    ], catalog)).toThrow(EncounterValidationError);
  });

  it("avvia e aggiorna lo stato di un partecipante senza mutare l'originale", () => {
    const encounter = prepared();
    const active = startEncounter(encounter);
    const updated = updateEncounterParticipant(active, "drone-1", "defeated");
    expect(encounter.status).toBe("prepared");
    expect(active.participants[1].status).toBe("present");
    expect(updated.participants[1].status).toBe("defeated");
  });

  it("conclude esplicitamente l'incontro con un esito", () => {
    const active = startEncounter(prepared());
    const finished = finishEncounter(active, "victory");
    expect(finished.status).toBe("finished");
    expect(finished.outcome).toBe("victory");
  });

  it("rifiuta modifiche dopo la conclusione", () => {
    const finished = finishEncounter(startEncounter(prepared()), "escaped");
    expect(() => updateEncounterParticipant(finished, "drone-1", "withdrawn")).toThrow(EncounterValidationError);
  });

  it("imposta un ordine esplicito e avanza tra i partecipanti", () => {
    const active = startEncounter(prepared());
    const ordered = setEncounterTurnOrder(active, ["hero-1", "drone-1"]);
    expect(getCurrentEncounterTurn(ordered)?.instanceId).toBe("hero-1");
    const next = advanceEncounterTurn(ordered);
    expect(getCurrentEncounterTurn(next)?.instanceId).toBe("drone-1");
    expect(next.round).toBe(1);
    const nextRound = advanceEncounterTurn(next);
    expect(getCurrentEncounterTurn(nextRound)?.instanceId).toBe("hero-1");
    expect(nextRound.round).toBe(2);
  });

  it("salta i partecipanti sconfitti nell'ordine dei turni", () => {
    const active = startEncounter(prepared());
    const ordered = setEncounterTurnOrder(active, ["hero-1", "drone-1"]);
    const defeated = updateEncounterParticipant(ordered, "drone-1", "defeated");
    const next = advanceEncounterTurn(defeated);
    expect(getCurrentEncounterTurn(next)?.instanceId).toBe("hero-1");
    expect(next.round).toBe(2);
  });

  it("rifiuta ordini con ID mancanti o duplicati", () => {
    const active = startEncounter(prepared());
    expect(() => setEncounterTurnOrder(active, ["hero-1", "hero-1"])).toThrow(EncounterValidationError);
  });

it("registra un'azione del partecipante corrente e avanza il turno", () => {
    const active = startEncounter(prepared());
    const ordered = setEncounterTurnOrder(active, ["hero-1", "drone-1"]);
    const acted = recordEncounterAction(ordered, {
      actorInstanceId: "hero-1", kind: "attack", targetInstanceId: "drone-1"
    });
    expect(acted.actionLog).toHaveLength(1);
    expect(acted.actionLog?.[0]).toMatchObject({
      sequence: 1, round: 1, actorInstanceId: "hero-1", kind: "attack", targetInstanceId: "drone-1"
    });
    expect(getCurrentEncounterTurn(acted)?.instanceId).toBe("drone-1");
  });

  it("richiede il turno corretto e un ID per abilità o oggetti", () => {
    const ordered = setEncounterTurnOrder(startEncounter(prepared()), ["hero-1", "drone-1"]);
    expect(() => recordEncounterAction(ordered, { actorInstanceId: "drone-1", kind: "attack" })).toThrow(EncounterValidationError);
    expect(() => recordEncounterAction(ordered, { actorInstanceId: "hero-1", kind: "ability" })).toThrow(EncounterValidationError);
    expect(() => recordEncounterAction(ordered, { actorInstanceId: "hero-1", kind: "item" })).toThrow(EncounterValidationError);
  });

it("crea snapshot runtime dai profili espliciti e indipendenti", () => {
    const encounter = createEncounter("profiled", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog);
    expect(encounter.participants[0].combat).toEqual({
      maxHealth: 24, currentHealth: 24, attack: 5, defense: 3, initiative: 2,
      statusEffects: []
    });
  });

  it("aggiorna la salute runtime e marca a zero il partecipante sconfitto", () => {
    const encounter = createEncounter("profiled", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog);
    const active = startEncounter(encounter);
    const injured = setCombatantHealth(active, "drone-1", 0);
    expect(injured.participants[1].combat?.currentHealth).toBe(0);
    expect(injured.participants[1].status).toBe("defeated");
    expect(encounter.participants[1].combat?.currentHealth).toBe(12);
  });

  it("rifiuta profili non validi e salute oltre il massimo", () => {
    expect(() => createEncounter("bad-profile", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 0, attack: 1, defense: 1, initiative: 1 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent" }
    ], catalog)).toThrow(EncounterValidationError);
    const encounter = startEncounter(createEncounter("profiled", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent" }
    ], catalog));
    expect(() => setCombatantHealth(encounter, "hero-1", 25)).toThrow(EncounterValidationError);
  });

it("applica danno finale, limita la salute a zero e marca il bersaglio sconfitto", () => {
    const encounter = createEncounter("damage", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog);
    const active = startEncounter(encounter);
    const injured = applyCombatDamage(active, "drone-1", 5);
    expect(injured.participants[1].combat?.currentHealth).toBe(7);
    const defeated = applyCombatDamage(injured, "drone-1", 10);
    expect(defeated.participants[1].combat?.currentHealth).toBe(0);
    expect(defeated.participants[1].status).toBe("defeated");
    expect(encounter.participants[1].combat?.currentHealth).toBe(12);
  });

  it("rifiuta danni negativi, frazionari o bersagli non validi", () => {
    const encounter = startEncounter(createEncounter("damage", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog));
    expect(() => applyCombatDamage(encounter, "drone-1", -1)).toThrow(EncounterValidationError);
    expect(() => applyCombatDamage(encounter, "drone-1", 1.5)).toThrow(EncounterValidationError);
    expect(() => applyCombatDamage(encounter, "missing", 2)).toThrow(EncounterValidationError);
  });


  it("risolve un attacco, applica il danno e avanza il turno in un'unica operazione", () => {
    const encounter = startEncounter(createEncounter("attack", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    const resolved = resolveCombatAttack(ordered, "hero-1", "drone-1", 4);
    expect(resolved.participants[1].combat?.currentHealth).toBe(8);
    expect(resolved.actionLog?.[0]).toMatchObject({
      kind: "attack", actorInstanceId: "hero-1", targetInstanceId: "drone-1"
    });
    expect(getCurrentEncounterTurn(resolved)?.instanceId).toBe("drone-1");
    expect(ordered.participants[1].combat?.currentHealth).toBe(12);
  });

  it("rifiuta attacchi contro alleati, bersagli senza profilo e attori fuori turno", () => {
    const encounter = startEncounter(createEncounter("attack-invalid", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "hero-2", kind: "character", definitionId: "character-2", side: "party",
        combatProfile: { maxHealth: 20, attack: 4, defense: 2, initiative: 1 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent" }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "hero-2", "drone-1"]);
    expect(() => resolveCombatAttack(ordered, "hero-2", "drone-1", 3)).toThrow(EncounterValidationError);
    expect(() => resolveCombatAttack(ordered, "hero-1", "hero-2", 3)).toThrow(EncounterValidationError);
    expect(() => resolveCombatAttack(ordered, "hero-1", "drone-1", 3)).toThrow(EncounterValidationError);
  });


  it("risolve un'abilità offensiva, registra l'ID e avanza il turno", () => {
    const encounter = startEncounter(createEncounter("ability-damage", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    const resolved = resolveCombatAbility(ordered, "hero-1", "drone-1", {
      id: "ABILITY_PULSE", name: "Impulso", description: "Scarica energetica.",
      targetMode: "opponent", effect: { type: "damage", amount: 4 }
    });
    expect(resolved.participants[1].combat?.currentHealth).toBe(8);
    expect(resolved.actionLog?.[0]).toMatchObject({ kind: "ability", actionId: "ABILITY_PULSE" });
    expect(getCurrentEncounterTurn(resolved)?.instanceId).toBe("drone-1");
  });

  it("cura un alleato senza superare la salute massima", () => {
    const encounter = startEncounter(createEncounter("ability-heal", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "hero-2", kind: "character", definitionId: "character-2", side: "party",
        combatProfile: { maxHealth: 20, attack: 4, defense: 2, initiative: 1 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent" }
    ], catalog));
    const injured = setCombatantHealth(encounter, "hero-2", 5);
    const ordered = setEncounterTurnOrder(injured, ["hero-1", "hero-2", "drone-1"]);
    const healed = resolveCombatAbility(ordered, "hero-1", "hero-2", {
      id: "ABILITY_REPAIR", name: "Riparazione", description: "Ripristina integrità.",
      targetMode: "ally", effect: { type: "heal", amount: 50 }
    });
    expect(healed.participants[1].combat?.currentHealth).toBe(20);
    expect(healed.actionLog?.[0].actionId).toBe("ABILITY_REPAIR");
  });

  it("rifiuta bersagli incompatibili e quantità negative", () => {
    const encounter = startEncounter(createEncounter("ability-invalid", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    expect(() => resolveCombatAbility(ordered, "hero-1", "hero-1", {
      id: "BAD", name: "Bad", description: "Bad", targetMode: "opponent", effect: { type: "damage", amount: 1 }
    })).toThrow(AbilityValidationError);
    expect(() => resolveCombatAbility(ordered, "hero-1", "drone-1", {
      id: "BAD", name: "Bad", description: "Bad", targetMode: "opponent", effect: { type: "damage", amount: -1 }
    })).toThrow(AbilityValidationError);
  });


  it("applica un bonus difesa temporaneo e lo rimuove al termine della durata", () => {
    const encounter = startEncounter(createEncounter("ability-guard", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    const guarded = resolveCombatAbility(ordered, "hero-1", "hero-1", {
      id: "ABILITY_GUARD", name: "Guardia", description: "Aumenta temporaneamente la difesa.",
      targetMode: "self", effect: { type: "defense-bonus", amount: 2, durationRounds: 1 }
    });
    expect(guarded.participants[0].combat?.statusEffects).toHaveLength(1);
    const nextRound = advanceEncounterTurn(guarded);
    const afterExpiry = advanceEncounterTurn(nextRound);
    expect(afterExpiry.round).toBe(2);
    expect(afterExpiry.participants[0].combat?.statusEffects).toHaveLength(0);
  });

  it("rifiuta durata non valida per un effetto temporaneo", () => {
    const encounter = startEncounter(createEncounter("ability-bad-duration", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent" }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    expect(() => resolveCombatAbility(ordered, "hero-1", "hero-1", {
      id: "ABILITY_BAD", name: "Bad", description: "Bad", targetMode: "self",
      effect: { type: "defense-bonus", amount: 2, durationRounds: 0 }
    })).toThrow(AbilityValidationError);
  });


  it("calcola la difesa effettiva sommando i bonus temporanei attivi", () => {
    const encounter = startEncounter(createEncounter("effective-defense", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    const guarded = resolveCombatAbility(ordered, "hero-1", "hero-1", {
      id: "ABILITY_GUARD", name: "Guardia", description: "Aumenta la difesa.",
      targetMode: "self", effect: { type: "defense-bonus", amount: 2, durationRounds: 2 }
    });
    expect(getEffectiveCombatDefense(guarded, "hero-1")).toBe(5);
    expect(getEffectiveCombatDefense(guarded, "drone-1")).toBe(1);
  });

  it("rifiuta bersagli non presenti e conserva il log in modo immutabile", () => {
    const ordered = setEncounterTurnOrder(startEncounter(prepared()), ["hero-1", "drone-1"]);
    expect(() => recordEncounterAction(ordered, {
      actorInstanceId: "hero-1", kind: "attack", targetInstanceId: "missing"
    })).toThrow(EncounterValidationError);
    const acted = recordEncounterAction(ordered, { actorInstanceId: "hero-1", kind: "defend" });
    expect(ordered.actionLog).toBeUndefined();
    expect(acted.actionLog).toHaveLength(1);
  });
  
  it("calcola il danno usando attacco e difesa effettiva del bersaglio", () => {
    const encounter = startEncounter(createEncounter("calculated-attack", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 8, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 2, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    const resolved = resolveCombatAttackUsingStats(ordered, "hero-1", "drone-1");
    expect(resolved.participants.find(p => p.instanceId === "drone-1")?.combat?.currentHealth).toBe(6);
    expect(resolved.actionLog?.[0].kind).toBe("attack");
    expect(getCurrentEncounterTurn(resolved)?.instanceId).toBe("drone-1");
  });

  it("registra correttamente un attacco letale prima di sconfiggere il bersaglio", () => {
    const encounter = startEncounter(createEncounter("lethal-attack", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 14, attack: 3, defense: 1, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(setCombatantHealth(encounter, "drone-1", 2), ["hero-1", "drone-1"]);
    const resolved = resolveCombatAttackUsingStats(ordered, "hero-1", "drone-1");
    expect(resolved.participants.find(p => p.instanceId === "drone-1")?.status).toBe("defeated");
    expect(resolved.participants.find(p => p.instanceId === "drone-1")?.combat?.currentHealth).toBe(0);
    expect(resolved.actionLog?.[0]).toMatchObject({ kind: "attack", actorInstanceId: "hero-1", targetInstanceId: "drone-1" });
  });

  it("applica i bonus difensivi temporanei nel calcolo del danno", () => {
    const encounter = startEncounter(createEncounter("calculated-defense", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 8, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 2, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    const guarded = resolveCombatAbility(ordered, "hero-1", "hero-1", {
      id: "ABILITY_HERO_GUARD", name: "Scudo", description: "Difesa temporanea.",
      targetMode: "self", effect: { type: "defense-bonus", amount: 4, durationRounds: 1 }
    });
    const resolvedDroneTurn = resolveCombatAttackUsingStats(guarded, "drone-1", "hero-1");
    const resolved = resolveCombatAttackUsingStats(resolvedDroneTurn, "hero-1", "drone-1");
    expect(resolved.participants.find(p => p.instanceId === "drone-1")?.combat?.currentHealth).toBe(6);
    expect(resolved.participants.find(p => p.instanceId === "hero-1")?.combat?.currentHealth).toBe(23);
  });

  it("garantisce almeno un danno e rifiuta attori o bersagli non validi", () => {
    const encounter = startEncounter(createEncounter("minimum-damage", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 1, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 99, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    const resolved = resolveCombatAttackUsingStats(ordered, "hero-1", "drone-1");
    expect(resolved.participants.find(p => p.instanceId === "drone-1")?.combat?.currentHealth).toBe(11);
    expect(() => resolveCombatAttackUsingStats(ordered, "drone-1", "hero-1"))
      .toThrow(EncounterValidationError);
  });


  it("fa agire automaticamente il nemico contro il membro del gruppo più ferito", () => {
    const encounter = startEncounter(createEncounter("enemy-ai", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "hero-2", kind: "character", definitionId: "character-2", side: "party",
        combatProfile: { maxHealth: 20, attack: 4, defense: 2, initiative: 1 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 5, defense: 1, initiative: 1 } }
    ], catalog));
    const injured = setCombatantHealth(encounter, "hero-2", 7);
    const ordered = setEncounterTurnOrder(injured, ["hero-1", "hero-2", "drone-1"]);
    const heroTwoTurn = advanceEncounterTurn(ordered);
    const enemyTurn = advanceEncounterTurn(heroTwoTurn);
    const resolved = resolveEnemyCombatTurn(enemyTurn, "drone-1");
    expect(resolved.participants.find(p => p.instanceId === "hero-2")?.combat?.currentHealth).toBe(4);
    expect(resolved.participants.find(p => p.instanceId === "hero-1")?.combat?.currentHealth).toBe(24);
    expect(resolved.actionLog?.at(-1)).toMatchObject({
      kind: "attack", actorInstanceId: "drone-1", targetInstanceId: "hero-2"
    });
    expect(getCurrentEncounterTurn(resolved)?.instanceId).toBe("hero-1");
  });

  it("rifiuta il turno nemico se non è il suo turno o non esistono bersagli validi", () => {
    const encounter = startEncounter(createEncounter("enemy-ai-invalid", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    expect(() => resolveEnemyCombatTurn(ordered, "drone-1")).toThrow(EncounterValidationError);
    const defeatedParty = updateEncounterParticipant(ordered, "hero-1", "defeated");
    const enemyTurn = advanceEncounterTurn(defeatedParty);
    expect(() => resolveEnemyCombatTurn(enemyTurn, "drone-1")).toThrow(EncounterValidationError);
  });

  it("richiede la competenza dichiarata prima di usare un'abilità", () => {
    const encounter = startEncounter(createEncounter("ability-competency", [
      { instanceId: "hero-1", kind: "character", definitionId: "character-1", side: "party",
        combatProfile: { maxHealth: 24, attack: 5, defense: 3, initiative: 2 } },
      { instanceId: "drone-1", kind: "creature", definitionId: "CREATURE_MAINT_DRONE", side: "opponent",
        combatProfile: { maxHealth: 12, attack: 3, defense: 1, initiative: 1 } }
    ], catalog));
    const ordered = setEncounterTurnOrder(encounter, ["hero-1", "drone-1"]);
    const ability = {
      id: "ABILITY_PRECISION", name: "Colpo preciso", description: "Attacco tecnico.",
      targetMode: "opponent" as const, effect: { type: "damage" as const, amount: 4 },
      competencyRequirements: [{ catalogId: "ranged-combat", minimumLevel: 3 }]
    };
    const untrained = createCharacter({ id: "c1", name: "Test", attributes: {
      forza: 10, destrezza: 10, costituzione: 10, intelligenza: 10, saggezza: 10, carisma: 14
    }, skills: [] });
    expect(() => resolveCombatAbility(ordered, "hero-1", "drone-1", ability, untrained))
      .toThrow(AbilityValidationError);
    const trained = createCharacter({ id: "c2", name: "Test", attributes: {
      forza: 10, destrezza: 10, costituzione: 10, intelligenza: 10, saggezza: 10, carisma: 14
    }, skills: [{ id: "skill-1", name: "Combattimento a distanza", kind: "competency",
      catalogId: "ranged-combat", level: 3 }] });
    const resolved = resolveCombatAbility(ordered, "hero-1", "drone-1", ability, trained);
    expect(resolved.participants.find(p => p.instanceId === "drone-1")?.combat?.currentHealth).toBe(8);
  });
});
