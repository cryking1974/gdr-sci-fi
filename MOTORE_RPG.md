# GDR SCI-FI — Motore RPG

> Documento vivo dedicato ai sistemi RPG centrali della piattaforma.
>
> **Stato: progettazione.** Questo documento registra i requisiti già espressi e distingue ciò che è ancora da decidere. Non descrive funzionalità già implementate e non autorizza ad avviare una partita.

## 1. Scopo

Il progetto deve includere un vero sistema RPG interattivo. La scheda del personaggio, l'equipaggiamento, l'inventario, i combattimenti e la progressione non devono essere semplici elementi decorativi o schermate statiche: devono incidere realmente sullo stato della partita e sulle possibilità del giocatore.

Il motore RPG dovrà essere progettato come parte centrale e riutilizzabile della piattaforma GDR SCI-FI. I dettagli delle regole non sono ancora stati definiti.

## 2. Requisiti confermati

I seguenti sistemi sono stati indicati esplicitamente come parte fondamentale del gioco.

### 2.1 Scheda personaggio interattiva

- Deve esistere una scheda del personaggio consultabile e interattiva.
- La scheda deve rappresentare le caratteristiche e lo stato del personaggio.
- Deve essere collegata agli altri sistemi: equipaggiamento, armi, oggetti, combattimento e progressione.

**Modello approvato:** sistema ibrido composto da attributi numerici, abilità e competenze.

**Ancora da definire:** quali attributi saranno presenti, come saranno calcolati e utilizzati, quali abilità e competenze esisteranno, come si svilupperanno, quali risorse e condizioni saranno tracciate, e come sarà organizzata e modificata la scheda.

### 2.2 Armature, abiti ed equipaggiamento

- Il gioco deve prevedere armature e abiti.
- L'equipaggiamento deve essere gestito dal sistema di gioco e collegato al personaggio.

**Da definire:** categorie e slot, regole per indossare/sostituire gli elementi, statistiche e bonus, limitazioni, aspetto visivo e conseguenze dell'equipaggiamento.

### 2.3 Armi

- Il gioco deve prevedere armi.
- Le armi devono essere elementi effettivi del sistema RPG, non semplici oggetti descrittivi.

**Da definire:** categorie, statistiche, requisiti, modalità d'uso, munizioni o cariche quando pertinenti, usura ed eventuali effetti speciali.

### 2.4 Oggetti e inventario interattivo

- Il gioco deve prevedere oggetti.
- L'inventario deve essere interattivo.
- Gli oggetti devono poter avere una funzione nel gioco, secondo regole da definire.

**Da definire:** raccolta, utilizzo, consumo, scambio, combinazione, quantità, organizzazione, limiti di capacità e gestione degli oggetti importanti per la storia.

### 2.5 Combattimenti a turni

- Il gioco deve prevedere combattimenti a turni.
- Il combattimento deve essere un sistema giocabile e collegato a personaggi, armi, equipaggiamento, oggetti e avversari.

**Da definire:** ordine dei turni, azioni disponibili, calcolo dei colpi e dei danni, difesa, abilità, effetti, condizioni di vittoria e sconfitta, fuga e conseguenze del combattimento.

### 2.6 Bestiario modificabile

- Il gioco deve prevedere un bestiario.
- Il bestiario deve poter essere modificato, così da permettere di definire e aggiornare le creature o gli avversari previsti da un'avventura.

**Da definire:** campi della scheda creatura, statistiche, abilità, comportamenti, immagini, ricompense, modalità di scoperta da parte del giocatore e strumenti con cui gli autori potranno modificarlo.

### 2.7 Incontri casuali

- Il gioco deve prevedere incontri casuali.

**Da definire:** condizioni di attivazione, frequenza, luoghi, tabelle o regole di selezione, categorie di incontro e possibilità di influenzarne la comparsa.

### 2.8 Progressione e level-up

- Il gioco deve prevedere un sistema di progressione.
- Deve essere possibile avanzare di livello (level-up).

**Da definire:** esperienza, soglie, attributi o capacità migliorabili, ricompense, limiti e modalità di progressione specifiche dei diversi generi.

### 2.9 Oggetti unici

- Il gioco deve prevedere oggetti unici.

**Da definire:** cosa rende unico un oggetto, eventuali proprietà speciali, condizioni per ottenerlo, unicità per partita o per personaggio e gestione di eventuali copie.

### 2.10 Missioni secondarie

- Il gioco deve prevedere quest o missioni secondarie, oltre al percorso principale.

**Da definire:** struttura degli obiettivi, requisiti, scadenze eventuali, diramazioni, ricompense, fallimento e conseguenze sul mondo di gioco.

### 2.11 Dungeon casuali

- Il gioco deve prevedere dungeon generati casualmente.

**Da definire:** cosa viene generato, regole e modelli di generazione, stanze, percorsi, nemici, ricompense, trappole, boss, difficoltà, coerenza narrativa e riproducibilità del dungeon nei salvataggi.

## 3. Principi di progettazione da rispettare

Questi principi traducono i requisiti sopra riportati in criteri di progettazione, senza anticipare regole di gioco non ancora approvate.

- **Interattività reale:** le azioni del giocatore devono modificare lo stato della partita quando previsto dalle regole.
- **Coerenza tra sistemi:** scheda, equipaggiamento, inventario, combattimento, progressione, missioni e mondo devono usare dati coerenti.
- **Persistenza:** le modifiche rilevanti devono essere conservate nei salvataggi e ripristinate correttamente.
- **Configurabilità dei contenuti:** autori e capitoli devono poter definire i propri personaggi, oggetti, avversari, missioni e contenuti secondo strutture e regole che il motore supporta.
- **Nessuna meccanica implicita:** una regola non è approvata solo perché compare in un esempio o in una proposta. Le decisioni vanno confermate e documentate.

## 4. Rapporto con i capitoli e i generi

La specifica generale del progetto stabilisce che il motore debba essere separato dai singoli capitoli e che i contenuti siano distribuiti come pacchetti distinti.

Di conseguenza, la progettazione del motore RPG dovrà chiarire quali sistemi sono comuni e quali possono essere configurati o disattivati in base al capitolo.

**Proposta ancora da confermare:** un nucleo RPG comune, con regole e contenuti configurabili per genere e avventura. Non è ancora deciso in che misura fantasy, fantascienza, giallo, thriller e gli altri generi condividano statistiche, combattimento, progressione e inventario.

## 5. Decisioni ancora aperte

Le seguenti aree richiedono una progettazione condivisa prima di poter essere considerate specifiche definitive:

1. Dettaglio del modello ibrido del personaggio: elenco degli attributi numerici, abilità, competenze, risorse, condizioni e relative regole.
2. Struttura e funzionamento della scheda personaggio.
3. Slot, categorie e regole dell'equipaggiamento.
4. Tipi di armi e relative regole.
5. Struttura, capacità e operazioni dell'inventario.
6. Regole complete del combattimento a turni.
7. Struttura dei dati e gestione editoriale del bestiario.
8. Regole e frequenza degli incontri casuali.
9. Esperienza, livelli e progressione.
10. Rarità, proprietà e gestione degli oggetti unici.
11. Struttura e stati delle missioni secondarie.
12. Generazione, salvataggio e coerenza dei dungeon casuali.
13. Regole condivise tra generi e personalizzazioni per capitolo.
14. Interfaccia e controlli su smartphone e desktop.
15. Bilanciamento, test e strumenti per gli autori.

## 6. Registro delle decisioni

| Elemento | Stato | Nota |
|---|---|---|
| Presenza di una scheda personaggio interattiva | Confermato | Modello ibrido approvato; dettagli da progettare |
| Modello del personaggio ibrido (attributi numerici + abilità + competenze) | Confermato | Struttura generale approvata |
| Sei attributi di base condivisi tra i generi | Confermato | Forza, Destrezza, Costituzione, Intelligenza, Saggezza, Carisma; valori e regole da definire |
| Abilità e competenze specifiche del genere/ambientazione | Confermato | Esempi forniti; cataloghi e classificazione da definire |
| Armature e abiti | Confermato | Regole e slot da progettare |
| Armi | Confermato | Categorie e statistiche da progettare |
| Oggetti | Confermato | Funzioni e regole da progettare |
| Inventario interattivo | Confermato | Struttura e operazioni da progettare |
| Combattimenti a turni | Confermato | Regole da progettare |
| Bestiario modificabile | Confermato | Campi e strumenti da progettare |
| Incontri casuali | Confermato | Regole da progettare |
| Progressione e level-up | Confermato | Sistema da progettare |
| Oggetti unici | Confermato | Regole da progettare |
| Missioni secondarie | Confermato | Struttura da progettare |
| Dungeon casuali | Confermato | Generazione da progettare |
| Nucleo comune configurabile per genere | Da confermare | Proposta architetturale |
| Dettagli numerici e bilanciamento | Da definire | Nessun valore approvato |

## 7. Metodo di aggiornamento

- Ogni decisione confermata durante la progettazione deve essere aggiunta a questo documento.
- Se una decisione viene modificata, aggiornare la relativa sezione e il registro, senza cancellare silenziosamente la storia delle scelte.
- Le proposte devono rimanere chiaramente etichettate come proposte fino alla conferma.
- Le funzionalità descritte non devono essere indicate come implementate finché non esistono nel codice e non sono state testate.
- Prima di iniziare lo sviluppo del motore, verificare che le regole fondamentali siano state definite e che non ci siano contraddizioni tra i sistemi.

## 8. Metodo di sviluppo: progettazione e prototipo in parallelo

Per evitare che la progettazione documentale preceda troppo a lungo la realizzazione concreta, il lavoro procede su due binari coordinati:

1. **Progettazione e documentazione:** le decisioni confermate, le proposte e i punti aperti vengono registrati nei documenti del repository, distinguendo sempre il loro stato.
2. **Prototipo funzionante:** si realizzano incrementi piccoli e verificabili del prodotto, così da poter provare presto le interazioni e correggere la direzione sulla base dell'esperienza.

Il prototipo non deve attendere la definizione completa di ogni regola. Può usare dati dimostrativi e comportamenti provvisori, purché siano chiaramente identificati e non vengano scambiati per regole approvate.

Ogni incremento del prototipo deve:
- avere un obiettivo limitato e verificabile;
- non introdurre decisioni di design non approvate come se fossero definitive;
- essere mantenuto separato dalle funzionalità già pubblicate del portale, finché non è pronto;
- essere versionato nel repository;
- essere provato prima di essere dichiarato completato.

**Primo incremento scelto:** prototipo di scheda personaggio interattiva, con i sei attributi base e una prima rappresentazione di abilità/competenze. I valori e gli esempi inseriti nel prototipo sono dimostrativi; non definiscono ancora il bilanciamento né il catalogo definitivo.

## 9. Stato del documento

Questo documento registra i requisiti RPG dichiarati finora. È il punto di partenza per la progettazione dettagliata del motore; non è ancora una specifica tecnica completa e non descrive un motore già realizzato.
