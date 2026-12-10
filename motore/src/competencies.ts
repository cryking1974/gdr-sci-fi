import type { AttributeKey, Attributes } from "./character.js";

export interface CompetencyDefinition {
  id: string;
  name: string;
  area: string;
  governingAttribute: AttributeKey;
  description: string;
}

export const COMPETENCY_CATALOG: readonly CompetencyDefinition[] = [
  { id: "combat.melee", name: "Combattimento corpo a corpo", area: "Combattimento", governingAttribute: "forza", description: "Uso efficace di armi e tecniche da mischia." },
  { id: "combat.ranged", name: "Combattimento a distanza", area: "Combattimento", governingAttribute: "destrezza", description: "Uso efficace di armi e strumenti a distanza." },
  { id: "movement.athletics", name: "Atletica", area: "Movimento e agilità", governingAttribute: "forza", description: "Sforzo fisico, arrampicata, salto e nuoto." },
  { id: "movement.stealth", name: "Furtività", area: "Movimento e agilità", governingAttribute: "destrezza", description: "Muoversi senza attirare l'attenzione." },
  { id: "movement.manual-dexterity", name: "Destrezza manuale", area: "Movimento e agilità", governingAttribute: "destrezza", description: "Manipolazioni precise e movimenti fini." },
  { id: "insight.perception", name: "Percezione", area: "Percezione e investigazione", governingAttribute: "saggezza", description: "Notare dettagli attraverso i sensi." },
  { id: "insight.investigation", name: "Investigazione", area: "Percezione e investigazione", governingAttribute: "intelligenza", description: "Analizzare informazioni e ricostruire fatti." },
  { id: "insight.intuition", name: "Intuito", area: "Percezione e investigazione", governingAttribute: "saggezza", description: "Cogliere impressioni e incongruenze." },
  { id: "exploration.navigation", name: "Orientamento", area: "Esplorazione e sopravvivenza", governingAttribute: "saggezza", description: "Trovare e mantenere una direzione." },
  { id: "exploration.survival", name: "Sopravvivenza", area: "Esplorazione e sopravvivenza", governingAttribute: "saggezza", description: "Gestire le necessità in ambienti ostili." },
  { id: "exploration.tracking", name: "Tracciamento", area: "Esplorazione e sopravvivenza", governingAttribute: "saggezza", description: "Riconoscere e seguire tracce." },
  { id: "social.persuasion", name: "Persuasione", area: "Relazioni e interazione sociale", governingAttribute: "carisma", description: "Convincere e negoziare." },
  { id: "social.deception", name: "Inganno", area: "Relazioni e interazione sociale", governingAttribute: "carisma", description: "Mentire e dissimulare intenzioni." },
  { id: "social.intimidation", name: "Intimidazione", area: "Relazioni e interazione sociale", governingAttribute: "carisma", description: "Imporre pressione attraverso la presenza." },
  { id: "social.empathy", name: "Empatia", area: "Relazioni e interazione sociale", governingAttribute: "saggezza", description: "Comprendere emozioni e reazioni altrui." },
  { id: "knowledge.general", name: "Conoscenze", area: "Conoscenza e medicina", governingAttribute: "intelligenza", description: "Conoscenze generali, scientifiche e culturali." },
  { id: "knowledge.medicine", name: "Medicina", area: "Conoscenza e medicina", governingAttribute: "intelligenza", description: "Primo soccorso e conoscenze mediche." },
  { id: "knowledge.research", name: "Ricerca e analisi", area: "Conoscenza e medicina", governingAttribute: "intelligenza", description: "Ricerca metodica e analisi di fonti." },
  { id: "technical.repair", name: "Riparazione", area: "Tecnica e dispositivi", governingAttribute: "intelligenza", description: "Individuare guasti e riparare sistemi." },
  { id: "technical.lockpicking", name: "Scassinare", area: "Tecnica e dispositivi", governingAttribute: "destrezza", description: "Aprire serrature e sistemi di chiusura." },
  { id: "technical.operation", name: "Uso di dispositivi", area: "Tecnica e dispositivi", governingAttribute: "intelligenza", description: "Utilizzare strumenti e apparati." },
  { id: "technical.piloting", name: "Conduzione e pilotaggio", area: "Tecnica e dispositivi", governingAttribute: "destrezza", description: "Condurre veicoli e mezzi." },
  { id: "craft.crafting", name: "Artigianato", area: "Costruzione e produzione", governingAttribute: "intelligenza", description: "Costruire e lavorare materiali." }
];

export function getSuggestedCompetencies(
  attributes: Attributes,
  catalog: readonly CompetencyDefinition[] = COMPETENCY_CATALOG
): CompetencyDefinition[] {
  const ranked = Object.values(attributes).sort((a, b) => b - a);
  const cutoff = ranked[1];
  return catalog
    .filter((entry) => attributes[entry.governingAttribute] >= cutoff)
    .sort((a, b) => attributes[b.governingAttribute] - attributes[a.governingAttribute]);
}
