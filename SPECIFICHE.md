# GDR SCI-FI — Specifiche di progetto

> Documento vivo delle decisioni concordate. Aggiornare questo file quando una scelta viene confermata o modificata.
>
> Stato: progettazione. **Non avviare ancora una partita né considerare implementate le funzionalità descritte.**

## 1. Obiettivo

Realizzare una piattaforma GDR grafica-testuale utilizzabile da smartphone e desktop. Il progetto comprenderà un motore riutilizzabile e avventure/contenuti separati. La prima avventura in progettazione è **Ombre sul Castello**.

La piattaforma è pensata per ospitare capitoli di generi diversi, non un solo universo narrativo.

## 2. Piattaforme e distribuzione

- Interfaccia responsive per smartphone, tablet e desktop.
- Applicazione web installabile come PWA.
- Modalità offline prevista.
- La disponibilità offline dovrà comprendere almeno l'accesso ai contenuti già scaricati e ai salvataggi locali; le operazioni cloud verranno sincronizzate quando la connessione torna disponibile.

### Stack proposto, da confermare

- React
- TypeScript
- Vite
- CSS responsive
- PWA

Questa è una proposta architetturale, non una decisione definitiva finché non viene approvata esplicitamente.

## 3. Account e autenticazione

- L'autenticazione è obbligatoria per giocare.
- Metodi di accesso richiesti: **Apple** e **Google**.
- Lo stesso profilo di gioco deve poter collegare entrambi i provider.
- L'accesso tramite Apple o Google deve condurre allo stesso profilo quando i provider sono stati collegati.
- Evitare la creazione involontaria di profili duplicati durante il collegamento.
- Non consentire di scollegare un provider se ciò lascia il profilo senza un metodo di accesso funzionante.

## 4. Profilo giocatore

Ogni profilo deve prevedere:

- Caricamento di una foto avatar.
- Nome giocatore pubblico.
- ID univoco generato automaticamente e non modificabile.
- Impostazioni personali.

## 5. Impostazioni

Le impostazioni saranno organizzate in sei categorie:

1. **Grafica:** tema, luminosità e dimensioni degli elementi.
2. **Audio:** musica, effetti sonori e volume.
3. **Lingua:** lingua dell'interfaccia e dei contenuti.
4. **Accessibilità:** caratteri, contrasto e leggibilità.
5. **Notifiche:** aggiornamenti, sincronizzazione e comunicazioni.
6. **Privacy:** visibilità del profilo e gestione dei dati.

Le preferenze dovranno essere associate all'account e sincronizzate tra dispositivi.

### 5.1 Gestione multilingua e traduzione AI

È approvato il principio di usare un sistema di intelligenza artificiale come traduttore predefinito per i contenuti narrativi che non dispongono ancora di una traduzione ufficiale. La traduzione AI non sostituisce né cancella il testo originale.

**Rilevamento e preferenze linguistiche**
- Al primo accesso, il sistema rileva le lingue preferite dichiarate dal browser o dal dispositivo e seleziona la prima lingua supportata disponibile.
- La lingua scelta manualmente dal giocatore ha sempre la precedenza sul rilevamento automatico.
- La preferenza linguistica viene salvata nel profilo e sincronizzata tra dispositivi.
- La lingua dell'interfaccia e quella dei contenuti narrativi sono preferenze distinte: il giocatore può, ad esempio, usare i menu in italiano e leggere un capitolo in inglese.
- La posizione geografica o l'indirizzo IP non devono determinare automaticamente la lingua.

**Traduzione dei capitoli**
- Ogni capitolo conserva una versione originale identificata dalla relativa lingua.
- Quando manca una traduzione nella lingua richiesta, il sistema può richiedere una traduzione AI e conservarla come versione localizzata del capitolo.
- La traduzione viene generata e salvata una volta per versione del contenuto, non a ogni apertura o visualizzazione; le versioni già generate possono essere riutilizzate e incluse nei download offline.
- Ogni capitolo dichiara le lingue disponibili e lo stato della relativa traduzione.
- Il giocatore deve poter consultare la lingua originale, anche quando è disponibile una traduzione.

**Coerenza e controlli**
- Ogni capitolo deve avere un glossario coerente per nomi propri, luoghi, personaggi, oggetti, abilità e termini ricorrenti.
- La traduzione deve preservare struttura, scelte, identificativi, variabili, condizioni, segnaposto e riferimenti tecnici. Questi elementi non devono essere tradotti o alterati.
- I controlli automatici devono verificare completezza e coerenza dei riferimenti narrativi e di gioco, con attenzione particolare a enigmi, indizi, oggetti, porte e conseguenze delle scelte.
- I controlli automatici riducono il rischio di errori ma non garantiscono una traduzione perfetta. I contenuti sensibili per la giocabilità devono poter essere sottoposti a revisione umana prima della pubblicazione.

**Stato delle traduzioni**
- **Ufficiale:** traduzione revisionata e approvata.
- **AI verificata:** traduzione generata dall'AI e passata attraverso i controlli automatici previsti; non equivale a una revisione umana.
- **Non disponibile:** traduzione non ancora pronta; resta accessibile la lingua originale.

Il fornitore e il modello AI, i costi, le politiche di trattamento dei testi, i limiti di utilizzo, la gestione degli errori e il flusso di revisione editoriale saranno definiti nella progettazione tecnica. Questa decisione definisce il comportamento desiderato, non indica che il sistema di traduzione sia già implementato.

## 6. Salvataggi e sincronizzazione

- Salvataggi locali sul dispositivo.
- Salvataggi cloud associati all'account.
- Sincronizzazione tra smartphone e desktop.
- Modalità offline.
- Le modifiche effettuate offline dovranno essere messe in coda e sincronizzate al ritorno della connessione.
- Definire in fase di progettazione una strategia esplicita per risolvere i conflitti tra salvataggi modificati su dispositivi diversi.
- Non dare per scontata la sincronizzazione riuscita: mostrare lo stato e gli eventuali errori.

## 7. Architettura funzionale proposta

Separare il motore di gioco dall'interfaccia e dai contenuti delle singole avventure. Moduli inizialmente previsti:

- **Engine:** stato della partita e regole.
- **Narrative:** stanze, descrizioni e dialoghi.
- **Inventory:** oggetti e combinazioni.
- **Characters:** personaggi e relazioni.
- **Exploration:** stanze, porte, mappe e percorsi.
- **Save System:** persistenza locale e cloud.
- **UI:** interfaccia responsive.
- **Account/Profile:** autenticazione, profilo e preferenze.
- **Chapter Loader/Catalog:** catalogo, download, installazione, aggiornamento e rimozione dei capitoli.

Il motore deve essere indipendente dai singoli capitoli. I capitoli saranno pacchetti di contenuti separati, caricabili e aggiornabili individualmente. Il giocatore potrà scaricare soltanto quelli che desidera e usarli offline dopo il download.

Ogni capitolo dichiarerà i propri metadati e requisiti di compatibilità con la versione del motore. I contenuti narrativi e le risorse saranno separati dal codice centrale. Eventuali meccaniche esclusive dovranno usare estensioni controllate e interfacce definite dal motore, senza introdurre codice arbitrario non verificato nei pacchetti.

## 8. Generi e catalogo delle avventure

La piattaforma dovrà poter ospitare capitoli appartenenti a generi e ambientazioni differenti, tra cui:

- **Fantasy:** castelli, magia, creature, dungeon e regni.
- **Sci-fi classica:** astronavi, civiltà aliene ed esplorazione spaziale.
- **Sci-fi preistorica:** mondi primordiali, creature gigantesche e tecnologia perduta.
- **Urban thriller:** città contemporanee, criminalità e cospirazioni.
- **Giallo:** indizi, interrogatori, sospetti e deduzioni.
- **Avventure marine:** navi, isole, pirati, tesori e tempeste.

L'elenco è aperto: nuovi generi e ambientazioni potranno essere aggiunti senza modificare il nucleo del motore.

### 8.1 Schermata principale del catalogo

Dopo l'accesso, il giocatore raggiungerà il catalogo delle avventure. La schermata dovrà comprendere:

- Intestazione GDR SCI-FI e accesso al profilo.
- Area principale **Esplora i mondi**.
- Generi presentati tramite riquadri illustrati e selezionabili.
- Sezione **La mia libreria**, con i capitoli già installati.
- Accesso rapido alle partite in corso, quando presenti.
- Ricerca e filtri per genere e stato del capitolo.

### 8.2 Scheda del capitolo

Ogni capitolo avrà una propria scheda con:

- Immagine di copertina, titolo e genere.
- Breve descrizione e presentazione dell'ambientazione.
- Lingue disponibili.
- Dimensione del download.
- Versione del capitolo e compatibilità con il motore.
- Stato: disponibile, non installato, in download, installato o aggiornamento disponibile.
- Indicazione chiara della disponibilità offline.
- Prezzo e stato di acquisto.
- Azione contestuale: **Acquista**, **Scarica**, **Avvia**, **Aggiorna** o **Rimuovi**.

### 8.3 Modello commerciale e proprietà degli acquisti

- Il **primo capitolo** della piattaforma è gratuito.
- **Tutti i capitoli successivi sono a pagamento**.
- Il prezzo standard deciso per ogni capitolo a pagamento è **2,99 €**.
- Non sono previsti capitoli premium gratuiti nel modello attuale.
- Ogni capitolo a pagamento è acquistabile separatamente, senza abbonamento obbligatorio.
- Il prezzo standard è uguale per tutti i generi e capitoli, salvo una futura decisione esplicita che modifichi questa regola.
- L'acquisto è associato all'account del giocatore, non al singolo dispositivo.
- Il giocatore può riscaricare su dispositivi compatibili i capitoli già acquistati senza doverli ricomprare.
- Dopo l'acquisto e il download, il capitolo può essere utilizzato offline; eventuali verifiche periodiche della licenza e i limiti imposti dal negozio/piattaforma dovranno essere definiti nella progettazione tecnica e commerciale.
- Il prezzo mostrato all'utente, le imposte, i rimborsi, il provider di pagamento e le regole specifiche degli store dovranno essere definiti prima dell'implementazione commerciale.
- La libreria deve distinguere chiaramente capitoli gratuiti, acquistati e non ancora acquistati.

### 8.4 Installazione e utilizzo

- Il giocatore scarica soltanto i capitoli che desidera.
- Il download mostra avanzamento, dimensione e possibilità di annullamento.
- Un capitolo installato può essere avviato anche senza connessione, nei limiti dei contenuti già scaricati e delle regole di licenza applicabili.
- La rimozione di un capitolo non deve cancellare automaticamente i salvataggi del giocatore.
- Gli aggiornamenti devono indicare versione e modifiche rilevanti.
- Se un aggiornamento è necessario per la compatibilità, il gioco deve spiegarlo prima di impedire l'avvio.

### 8.5 Adattamento ai dispositivi

- **Smartphone:** navigazione verticale, schede a tutta larghezza o griglia compatta, comandi touch ampi.
- **Desktop:** griglia di copertine più ampia, filtri laterali e maggiori informazioni visibili.
- Le funzioni e i contenuti devono essere equivalenti su tutte le piattaforme; cambia la disposizione, non ciò che il giocatore può fare.

### 8.6 Portale pubblico del progetto

Il progetto prevede un **portale web ufficiale pubblico**, accessibile a chiunque anche senza autenticazione. Il portale sarà il punto centrale di presentazione, informazione, accesso alla piattaforma e comunicazione dello sviluppo di GDR SCI-FI.

La homepage potrà ospitare direttamente le funzioni di accesso e registrazione. Non sarà necessario raggiungere una pagina separata per autenticarsi.

Sezioni pubbliche previste:

- **Homepage:** presentazione del progetto, avventure in evidenza, novità e collegamenti alle aree principali; accesso e registrazione ben visibili.
- **Catalogo delle avventure:** consultazione pubblica di generi, capitoli, copertine, descrizioni, lingue e prezzi.
- **Come funziona il GDR:** spiegazione del motore, delle regole e dei sistemi di gioco, ad esempio dialoghi, personaggi, inventario, esplorazione e salvataggi.
- **Diario aggiornamenti:** registro cronologico delle versioni, delle modifiche e delle novità pubblicate.
- **Stato dello sviluppo:** panoramica delle aree completate, in lavorazione, in test e pianificate. Lo stato dovrà riflettere il lavoro effettivamente svolto.
- **Nuove funzionalità:** presentazione delle feature in progettazione o sviluppo e delle evoluzioni previste.
- **Accesso account:** login e registrazione disponibili anche dalla homepage.

Funzioni riservate agli utenti autenticati:

- Acquisto delle avventure a pagamento.
- Accesso alla libreria personale e ai contenuti acquistati.
- Download e gestione delle avventure.
- Avvio delle partite e accesso ai salvataggi.
- Gestione del profilo e delle preferenze.

Un visitatore non autenticato potrà esplorare il portale e consultare il catalogo; quando tenterà un acquisto o l'accesso a un'avventura, verrà invitato ad autenticarsi. Dopo il login dovrà tornare alla destinazione richiesta, senza perdere il contesto dell'operazione.

Il portale pubblico e l'applicazione di gioco dovranno condividere lo stesso sistema di account e identità del giocatore. La separazione tra sito informativo, servizi account, catalogo/acquisti e motore di gioco dovrà essere valutata nell'architettura tecnica, evitando duplicazioni di profili e autenticazioni.

La struttura grafica e le tecnologie del portale restano da progettare. Le sezioni elencate sono requisiti funzionali approvati, non funzionalità già implementate.

### 8.12 Prima homepage concreta

È stata realizzata e caricata nel repository una prima homepage pubblica statica in `index.html`.

La pagina comprende:
- Header con marchio e navigazione responsive.
- Hero introduttiva con il logo principale.
- Presentazione dei generi e palette cromatica.
- Sezione dedicata alla prima avventura, **Ombre sul Castello**, il cui stato è indicato come "In progettazione".
- Spiegazione sintetica del sistema di gioco.
- Sezioni sullo stato dello sviluppo e sugli aggiornamenti.
- Area di accesso/account presentata come futura funzionalità.
- Footer e collegamento alle specifiche del progetto.

La pagina usa gli asset SVG presenti in `assets/brand/` e include layout responsive per desktop e smartphone. Le funzioni di login, registrazione, acquisto, libreria e gioco non sono ancora implementate e sono indicate come non disponibili.

La homepage è presente nel repository, ma la pubblicazione tramite GitHub Pages o un altro hosting deve ancora essere configurata e verificata. La pagina non va quindi considerata già online.

### 8.11 Prime varianti operative del marchio

Sono state create e caricate nel repository le prime tre varianti vettoriali SVG del marchio, nella cartella `assets/brand/`:

- `logo-principale.svg`: composizione principale con portale multiverso e nome GDR SCI-FI.
- `logo-orizzontale.svg`: versione compatta orizzontale per intestazioni e spazi ridotti.
- `icona-app.svg`: simbolo quadrato semplificato per l'icona dell'applicazione.

Questi file sono asset reali versionati nel repository e possono essere visualizzati e riutilizzati. Sono prime versioni vettoriali operative, da sottoporre a revisione grafica e test di leggibilità prima dell'uso definitivo in produzione. Il concept illustrato completo resta un riferimento artistico distinto dalle varianti SVG semplificate.

### 8.10 Primo concept visivo del logo

È stato generato un primo concept visivo del marchio GDR SCI-FI sulla base della direzione approvata.

Il concept interpreta il portale dimensionale come un anello luminoso che racchiude scorci di universi differenti, attraversato da una frattura energetica. Il nome GDR SCI-FI è collocato in primo piano. La composizione utilizza accenti viola, blu, ciano e oro su fondo spaziale scuro.

Il concept è un riferimento creativo iniziale, non ancora il pacchetto definitivo del marchio. Restano da progettare e verificare:
- Versione semplificata per favicon e icona dell'app.
- Versione compatta e orizzontale per l'intestazione del sito.
- Leggibilità a dimensioni ridotte e su sfondi chiari/scuri.
- File grafici finali e loro integrazione nel portale.

### 8.9 Direzione del logo

È approvata la proposta di identità del logo GDR SCI-FI:

- Simbolo principale: **portale dimensionale circolare**.
- Il portale è attraversato da una frattura luminosa, a rappresentare il passaggio tra mondi e universi differenti.
- Il nome **GDR SCI-FI** sarà integrato nella composizione.
- Il marchio dovrà funzionare sia nell'intestazione del portale web sia come icona dell'applicazione.

La direzione del logo dovrà essere coerente con lo stile Multiverso: base scura, resa moderna e accenti cromatici luminosi. Forma definitiva, tipografia e varianti del marchio saranno definite nella fase di progettazione grafica. Il logo non è ancora stato realizzato.

### 8.8 Palette cromatica dei generi

È approvata una prima palette distintiva per identificare visivamente i generi nel catalogo e nelle relative schede:

| Genere | Colori distintivi |
|---|---|
| Fantasy | Oro e viola |
| Sci-fi classica | Blu e ciano |
| Sci-fi preistorica | Verde e ambra |
| Urban thriller | Rosso e antracite |
| Giallo | Giallo e nero |
| Avventure marine | Turchese e blu profondo |

I colori dei generi saranno accenti riconoscibili applicati a copertine, badge, elementi di navigazione e dettagli delle schede, mantenendo una base scura e un'identità comune al portale. Non dovranno compromettere contrasto, leggibilità o accessibilità.

La palette è una direzione cromatica approvata; tonalità esatte, codici colore e regole d'uso saranno definiti durante la progettazione dell'interfaccia.

### 8.7 Identità grafica del portale

È stato scelto lo stile **C — Multiverso** per il portale pubblico GDR SCI-FI.

Principi visivi approvati:
- Base grafica scura e contemporanea.
- Colori e accenti distintivi per rappresentare i diversi generi e universi narrativi.
- Immaginario visivo basato sulla varietà dei mondi e sul loro collegamento attraverso un unico portale.
- Identità coerente tra homepage, catalogo, schede delle avventure e sezioni informative.
- La grafica dovrà mantenere leggibilità e accessibilità su smartphone e desktop.

La palette precisa, la tipografia, il logo e i dettagli dei componenti restano da definire. Questa scelta riguarda la direzione artistica, non costituisce ancora un'interfaccia implementata.

## 9. Prima avventura: Ombre sul Castello

Decisioni già concordate:

- **Dialoghi:** risposte a scelta multipla (scelta A).
- **Porte:** alcune richiedono oggetti precisi; altre ammettono alternative rischiose (scelta C).
- Non iniziare la partita durante la fase di progettazione.

I dettagli narrativi, le stanze, gli oggetti, i personaggi e le regole non ancora definiti restano da progettare.

## 10. Metodo di lavoro

- Procedere per incrementi piccoli e verificabili.
- Tenere documentazione e codice versionati su GitHub.
- Separare progettazione, implementazione e test.
- Non segnare una funzione come completata finché non è stata implementata e verificata.
- Aggiornare questo documento quando vengono approvate nuove decisioni.

## 11. Stato attuale

| Area | Stato |
|---|---|
| Obiettivo e piattaforme | Definiti |
| Account Apple e Google | Requisito definito |
| Collegamento provider allo stesso profilo | Definito |
| Profilo giocatore | Definito |
| Categorie impostazioni | Definite |\n| Rilevamento lingua e preferenze separate per interfaccia/contenuti | Definiti a livello funzionale |\n| Traduzione AI dei capitoli, glossario e controlli di coerenza | Decisi a livello funzionale; implementazione da progettare |
| Salvataggi locali e cloud | Definiti |
| Modalità offline | Definita |
| Motore indipendente dai capitoli | Definito come principio architetturale |
| Capitoli separati e scaricabili | Definiti come requisito |
| Generi delle avventure | Elenco iniziale definito e aperto |
| Struttura del catalogo | Definita a livello funzionale |
| Modello commerciale | Primo capitolo gratuito, tutti gli altri a pagamento |
| Prezzo standard dei capitoli premium | 2,99 € |
| Prezzi e sistema di pagamento | Prezzo base definito, implementazione e aspetti fiscali/store da progettare |
| Strategia conflitti di sincronizzazione | Da progettare |
| Stack tecnologico | Proposto, da confermare |
| Portale pubblico e sezioni informative | Definiti a livello funzionale |\n| Accesso dalla homepage e aree riservate | Definiti a livello funzionale |\n| Dettaglio grafico della schermata catalogo | Da progettare |
| Direzione grafica del portale | Multiverso scelta; dettagli da progettare |\n| Palette cromatica dei generi | Prima palette approvata; codici esatti da definire |\n| Direzione del logo | Portale dimensionale circolare con frattura luminosa e nome integrato; dettagli da progettare |\n| Primo concept visivo del logo | Generato come riferimento creativo |\n| Varianti operative del marchio | Tre SVG caricati in assets/brand; revisione e integrazione da completare |\n| Struttura tecnica del portale | Da progettare |\n| Implementazione homepage | Prima versione realizzata; non ancora pubblicata |\n| Implementazione delle funzioni account, acquisti e gioco | Non iniziata |
