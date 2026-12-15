# GDR Sci-Fi

Progetto in sviluppo per la creazione di un ecosistema di GDR grafica-testuali basato su un motore condiviso e su avventure ambientate in mondi ed epoche differenti.

L'obiettivo attuale è un GDR grafico-testuale con esplorazione **2D dall'alto**, movimento a caselle e combattimenti in schermata dedicata a turni. La direzione conserva l'attenzione all'esplorazione e alla gestione tattica tipica dei dungeon crawler classici, ma non adotta la visuale in prima persona. *The Quest*, *Eye of the Beholder* e *Dungeon Master* restano riferimenti storici e d'ispirazione, non vincoli per la visuale della demo.

## Visione del progetto

- Un motore comune per avventure fantasy, sci-fi, horror, urban, western e altre ambientazioni.
- Un personaggio persistente che può affrontare avventure indipendenti e ambientate in epoche diverse.
- Esplorazione, combattimenti, trappole, enigmi, missioni e interazioni.
- Un hub persistente per preparare i viaggi e gestire il personaggio e gli oggetti trasferibili.
- Architettura predisposta a un party, senza richiedere un sistema completo di compagni nella prima versione.

Le caratteristiche elencate descrivono la direzione progettuale. Non tutte sono già implementate.

## Stato attuale

Il progetto comprende un motore condiviso in evoluzione e una demo grafica SUPER ALPHA separata dal nucleo del motore. La demo attuale esplora una mappa 2D dall'alto a caselle e usa un combattimento a turni in schermata dedicata. Il CORE 0.1 del motore comprende:

- profilo giocatore e deposito permanente;
- personaggi persistenti con livello ed esperienza;
- definizioni delle avventure;
- Run separate, collegate a un personaggio e a un'avventura;
- stato del mondo e inventario locale indipendenti per ogni Run;
- politiche di trasferibilità degli oggetti;
- validazione, serializzazione e deserializzazione del Game State;
- operazioni immutabili per avviare, recuperare, aggiornare e chiudere una Run.

Il motore non implementa ancora la simulazione completa delle avventure, le regole definitive di progressione, il trasferimento effettivo degli oggetti, l'autenticazione o la persistenza cloud. L'interfaccia esistente è un prototipo e non rappresenta ancora il prodotto completo.

## Struttura principale

- `motore/src/`: modelli, logica e validazioni del motore.
- `motore/tests/`: test automatici del motore.
- `app/src/`: applicazione e interfaccia React.
- `MOTORE_RPG.md`: documentazione delle decisioni e dell'architettura del motore.
- `COMPETENZE.md`: documentazione del sistema delle competenze.
- `docs/PIPELINE_GRAFICA_PERSONAGGI_CREATURE.md`: procedura per generare, preparare, verificare e integrare personaggi, creature e altri asset grafici.

## Verificare il motore

È necessario avere Node.js e npm installati.

```bash
cd motore
npm install
npm run typecheck
npm test
```

I comandi eseguono il controllo TypeScript e i test automatici del motore.

## Principi architetturali

- Il motore deve restare indipendente dall'interfaccia e dal backend.
- Le operazioni sullo stato privilegiano immutabilità e validazione.
- Il contenuto statico di un'avventura è distinto dallo stato modificabile di ogni Run.
- I dati permanenti del personaggio e del profilo sono separati dai dati locali di una partita.
- L'eventuale backend dovrà applicare validazioni server-side: il client non sarà considerato fonte attendibile per progressione, inventario o risorse.

## Demo

- [Sito del progetto](https://cryking1974.github.io/gdr-sci-fi/)
- [Applicazione](https://cryking1974.github.io/gdr-sci-fi/app/)

Il progetto è in sviluppo: demo e interfaccia possono non riflettere ancora tutte le funzionalità descritte nella visione.
