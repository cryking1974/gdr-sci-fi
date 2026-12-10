# Catalogo universale delle competenze

> Versione di lavoro 0.1. Proposta editoriale per il Game Designer.
>
> Questo documento organizza una prima proposta concreta di aree e competenze universali. **È collegato al prototipo come base iniziale, ma non è un catalogo definitivo.** Gli identificativi sono proposti per la progettazione e potranno essere consolidati prima del rilascio del catalogo stabile. Gli attributi sono riferimenti suggeriti, non formule di prova approvate.

## 1. Criteri del catalogo

Il catalogo deve:

- usare capacità riconoscibili in qualsiasi genere;
- evitare di inserire nel nucleo universale nomi legati a un singolo strumento o periodo storico;
- lasciare alle ambientazioni le specializzazioni concrete;
- evitare duplicazioni tra competenze che rappresentano la stessa capacità;
- distinguere le competenze permanenti dalle azioni che esse consentono;
- usare identificativi tecnici stabili, indipendenti da lingua e nome visualizzato.

Le aree sono raggruppamenti editoriali e di interfaccia. Non sono attributi, livelli o requisiti automatici.

## 2. Prima proposta di aree e competenze

Gli attributi indicati sono il riferimento principale suggerito per ciascuna competenza. Non costituiscono ancora una regola di calcolo. Le specializzazioni riportate sono esempi per illustrare l'adattamento, non elenchi definitivi.

### 2.1 Combattimento

| ID proposto | Competenza universale | Attributo di riferimento proposto | Esempi di specializzazione |
|---|---|---|---|
| `combat.melee` | Combattimento corpo a corpo | Forza | Lame, armi contundenti, lotta |
| `combat.ranged` | Combattimento a distanza | Destrezza | Archi, armi da fuoco, armi energetiche |

La competenza non concede automaticamente armi o equipaggiamento. Le singole azioni di combattimento, le manovre e i requisiti saranno definiti separatamente.

### 2.2 Movimento e agilità

| ID proposto | Competenza universale | Attributo di riferimento proposto | Esempi di specializzazione |
|---|---|---|---|
| `movement.athletics` | Atletica | Forza | Arrampicata, salto, nuoto |
| `movement.stealth` | Furtività | Destrezza | Nascondersi, movimento silenzioso, mimetizzazione |
| `movement.manual-dexterity` | Destrezza manuale | Destrezza | Borseggio, giochi di prestigio, manipolazione fine |

### 2.3 Percezione e investigazione

| ID proposto | Competenza universale | Attributo di riferimento proposto | Esempi di specializzazione |
|---|---|---|---|
| `insight.perception` | Percezione | Saggezza | Vista, udito, ricerca di dettagli sensoriali |
| `insight.investigation` | Investigazione | Intelligenza | Analisi di scene, ricerca di indizi, ricostruzione |
| `insight.intuition` | Intuito | Saggezza | Valutare intenzioni, cogliere incongruenze, leggere situazioni |

Percezione riguarda ciò che viene notato attraverso i sensi; investigazione riguarda l'analisi metodica di informazioni e indizi; intuito riguarda valutazioni immediate e non necessariamente dimostrabili. La distinzione dovrà essere mantenuta nei contenuti per evitare sovrapposizioni.

### 2.4 Esplorazione e sopravvivenza

| ID proposto | Competenza universale | Attributo di riferimento proposto | Esempi di specializzazione |
|---|---|---|---|
| `exploration.navigation` | Orientamento | Saggezza | Navigazione terrestre, marittima, spaziale |
| `exploration.survival` | Sopravvivenza | Saggezza | Sopravvivenza in natura, ambienti estremi, ambienti ostili |
| `exploration.tracking` | Tracciamento | Saggezza | Tracce animali, piste umane, individuazione di passaggi |

### 2.5 Relazioni e interazione sociale

| ID proposto | Competenza universale | Attributo di riferimento proposto | Esempi di specializzazione |
|---|---|---|---|
| `social.persuasion` | Persuasione | Carisma | Negoziazione, diplomazia, comando persuasivo |
| `social.deception` | Inganno | Carisma | Menzogna, travestimento sociale, dissimulazione |
| `social.intimidation` | Intimidazione | Carisma | Minaccia, pressione, presenza intimidatoria |
| `social.empathy` | Empatia | Saggezza | Comprensione emotiva, ascolto, lettura delle reazioni |

### 2.6 Conoscenza e medicina

| ID proposto | Competenza universale | Attributo di riferimento proposto | Esempi di specializzazione |
|---|---|---|---|
| `knowledge.general` | Conoscenze | Intelligenza | Storia, scienze, cultura, tecnologia, occulto |
| `knowledge.medicine` | Medicina | Intelligenza | Primo soccorso, diagnosi, chirurgia, medicina aliena |
| `knowledge.research` | Ricerca e analisi | Intelligenza | Analisi documentale, laboratorio, decifrazione |

### 2.7 Tecnica e dispositivi

| ID proposto | Competenza universale | Attributo di riferimento proposto | Esempi di specializzazione |
|---|---|---|---|
| `technical.repair` | Riparazione | Intelligenza | Meccanica, elettronica, sistemi energetici |
| `technical.lockpicking` | Scassinare | Destrezza | Serrature meccaniche, serrature di precisione, sistemi di chiusura |
| `technical.operation` | Uso di dispositivi | Intelligenza | Strumenti scientifici, terminali, apparati di comunicazione |
| `technical.piloting` | Conduzione e pilotaggio | Destrezza | Cavalcature, veicoli terrestri, imbarcazioni, velivoli, astronavi |

### 2.8 Costruzione e produzione

| ID proposto | Competenza universale | Attributo di riferimento proposto | Esempi di specializzazione |
|---|---|---|---|
| `craft.crafting` | Artigianato | Intelligenza | Falegnameria, metallurgia, sartoria, costruzione di oggetti |

## 3. Riepilogo quantitativo della proposta

La proposta contiene:

- 8 aree editoriali;
- 22 competenze universali;
- 6 attributi di riferimento già presenti nel modello del personaggio.

Questi numeri descrivono questa bozza e non sono limiti strutturali del motore.

## 4. Distinzioni e confini da preservare

### Competenza e specializzazione

La competenza rappresenta la capacità generale. La specializzazione indica un ambito più circoscritto, spesso legato agli strumenti o alle condizioni di una specifica ambientazione.

Esempio: `combat.ranged` è universale; Archi, Armi da fuoco e Armi energetiche sono possibili specializzazioni definite dai rispettivi capitoli.

### Competenza e azione

Una competenza non coincide con ogni singola azione possibile. Per esempio, `technical.lockpicking` è la competenza; aprire una serratura di difficoltà 5 è un'azione con una soglia richiesta. Il livello e gli effetti dell'esempio non sono definiti in questo documento.

### Competenza e attributo

L'attributo di riferimento suggerisce quale caratteristica è normalmente associata alla competenza. Non è ancora deciso se un'azione specifica possa richiedere un attributo diverso, né come l'attributo entri nella risoluzione.

### Competenza e abilità speciale

Le capacità speciali con effetti propri, come poteri, benedizioni, rigenerazione o capacità straordinarie, non vengono inserite automaticamente in questo catalogo. Dovranno essere trattate da un sistema distinto o da un'estensione formalmente progettata.

## 5. Questioni editoriali da verificare

Prima di congelare il catalogo occorre verificare con il Game Designer:

1. Se le otto aree sono chiare e sufficientemente distinte.
2. Se le 22 competenze coprono le azioni ricorrenti senza creare doppioni.
3. Se manca una capacità universale importante.
4. Se alcune competenze devono essere unite o separate.
5. Se gli attributi di riferimento proposti sono coerenti.
6. Se una competenza deve essere universale o appartenere soltanto a una specifica ambientazione.

## 6. Stato

- La struttura a nucleo universale e specializzazioni per ambientazione è una decisione confermata.
- Il catalogo v0.1 è adottato come base iniziale del prototipo, senza congelarne la composizione.
- Il motore usa le voci per suggerire competenze in base ai due attributi più alti; tutte le voci restano selezionabili.
- Nessuna delle 22 competenze, dei relativi attributi o delle specializzazioni esemplificative è ancora approvata singolarmente.
- Nessun livello, costo, bonus, formula o requisito è definito qui.
- Le 22 voci e le associazioni agli attributi restano revisionabili dal Game Designer.
