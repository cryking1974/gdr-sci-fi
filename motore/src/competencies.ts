export interface CompetencyDefinition {
  id: string;
  name: string;
  area: string;
  description: string;
}

export const COMPETENCY_CATALOG: readonly CompetencyDefinition[] = [
  { id: "combat.melee", name: "Combattimento corpo a corpo", area: "Combattimento", description: "Uso efficace di armi e tecniche da mischia." },
  { id: "combat.ranged", name: "Combattimento a distanza", area: "Combattimento", description: "Uso efficace di armi e strumenti a distanza." },
  { id: "movement.athletics", name: "Atletica", area: "Movimento e agilità", description: "Sforzo fisico, arrampicata, salto e nuoto." },
  { id: "movement.stealth", name: "Furtività", area: "Movimento e agilità", description: "Muoversi senza attirare l'attenzione." },
  { id: "movement.manual-dexterity", name: "Destrezza manuale", area: "Movimento e agilità", description: "Manipolazioni precise e movimenti fini." },
  { id: "insight.perception", name: "Percezione", area: "Percezione e investigazione", description: "Notare dettagli attraverso i sensi." },
  { id: "insight.investigation", name: "Investigazione", area: "Percezione e investigazione", description: "Analizzare informazioni e ricostruire fatti." },
  { id: "insight.intuition", name: "Intuito", area: "Percezione e investigazione", description: "Cogliere impressioni e incongruenze." },
  { id: "exploration.navigation", name: "Orientamento", area: "Esplorazione e sopravvivenza", description: "Trovare e mantenere una direzione." },
  { id: "exploration.survival", name: "Sopravvivenza", area: "Esplorazione e sopravvivenza", description: "Gestire le necessità in ambienti ostili." },
  { id: "exploration.tracking", name: "Tracciamento", area: "Esplorazione e sopravvivenza", description: "Riconoscere e seguire tracce." },
  { id: "social.persuasion", name: "Persuasione", area: "Relazioni e interazione sociale", description: "Convincere e negoziare." },
  { id: "social.deception", name: "Inganno", area: "Relazioni e interazione sociale", description: "Mentire e dissimulare intenzioni." },
  { id: "social.intimidation", name: "Intimidazione", area: "Relazioni e interazione sociale", description: "Imporre pressione attraverso la presenza." },
  { id: "social.empathy", name: "Empatia", area: "Relazioni e interazione sociale", description: "Comprendere emozioni e reazioni altrui." },
  { id: "knowledge.general", name: "Conoscenze", area: "Conoscenza e medicina", description: "Conoscenze generali, scientifiche e culturali." },
  { id: "knowledge.medicine", name: "Medicina", area: "Conoscenza e medicina", description: "Primo soccorso e conoscenze mediche." },
  { id: "knowledge.research", name: "Ricerca e analisi", area: "Conoscenza e medicina", description: "Ricerca metodica e analisi di fonti." },
  { id: "technical.repair", name: "Riparazione", area: "Tecnica e dispositivi", description: "Individuare guasti e riparare sistemi." },
  { id: "technical.lockpicking", name: "Scassinare", area: "Tecnica e dispositivi", description: "Aprire serrature e sistemi di chiusura." },
  { id: "technical.operation", name: "Uso di dispositivi", area: "Tecnica e dispositivi", description: "Utilizzare strumenti e apparati." },
  { id: "technical.piloting", name: "Conduzione e pilotaggio", area: "Tecnica e dispositivi", description: "Condurre veicoli e mezzi." },
  { id: "craft.crafting", name: "Artigianato", area: "Costruzione e produzione", description: "Costruire e lavorare materiali." }
];

