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

La homepage statica è pubblicata tramite GitHub Pages all'indirizzo https://cryking1974.github.io/gdr-sci-fi/. La pubblicazione è stata verificata dal workflow GitHub Actions sul commit `e9582f10b374874581bb3f8961a7760352037382`. Login, registrazione, acquisti, libreria personale e funzioni account non sono ancora implementati.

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

La direzione del logo è stata tradotta in un primo concept visivo e in tre varianti SVG versionate in `assets/brand/`: logo principale, logo orizzontale e icona app. Questi asset sono prime versioni operative, non ancora il pacchetto definitivo; restano da verificare tipografia, leggibilità a dimensioni ridotte e resa su sfondi diversi.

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
| Obiettivo e piattaforme | Definiti a livello funzionale |
| Account Apple e Google | Requisito definito; implementazione non iniziata |
| Collegamento provider allo stesso profilo | Definito a livello funzionale |
| Profilo giocatore | Definito a livello funzionale |
| Categorie impostazioni | Definite |
| Rilevamento lingua e preferenze separate per interfaccia/contenuti | Definiti a livello funzionale |
| Traduzione AI dei capitoli, glossario e controlli di coerenza | Decisi a livello funzionale; implementazione da progettare |
| Salvataggi locali e cloud | Requisiti definiti; sincronizzazione cloud non implementata |
| Modalità offline | Requisito definito; implementazione da progettare |
| Motore indipendente dai capitoli | Definito come principio architetturale |
| Capitoli separati e scaricabili | Definiti come requisito |
| Generi delle avventure | Elenco iniziale definito e aperto |
| Struttura del catalogo | Definita a livello funzionale |
| Modello commerciale | Primo capitolo gratuito, tutti gli altri a pagamento |
| Prezzo standard dei capitoli premium | 2,99 € |
| Prezzi e sistema di pagamento | Prezzo base definito; implementazione e aspetti fiscali/store da progettare |
| Strategia conflitti di sincronizzazione | Da progettare |
| Stack tecnologico | Proposto, da confermare |
| Portale pubblico e sezioni informative | Definiti a livello funzionale |
| Accesso dalla homepage e aree riservate | Definiti a livello funzionale |
| Dettaglio grafico della schermata catalogo | Da progettare |
| Direzione grafica del portale | Multiverso scelta; dettagli da progettare |
| Palette cromatica dei generi | Prima palette approvata; codici esatti da definire |
| Direzione del logo | Portale dimensionale circolare con frattura luminosa e nome integrato |
| Concept e varianti operative del marchio | Concept realizzato; tre SVG versionati in `assets/brand/`, revisione ancora necessaria |
| Struttura tecnica del portale | Da progettare |
| Homepage pubblica | Prima versione statica realizzata e pubblicata su GitHub Pages |
| Demo applicativa | SUPER ALPHA: esplorazione 2D dall'alto a tile e combattimento a turni |
| Account, acquisti, libreria e funzioni cloud | Non implementati |

## 12. Ruoli e responsabilità nel progetto

La collaborazione è organizzata distinguendo il ruolo creativo da quello tecnico:

- **Utente — Game Designer:** definisce visione, esperienza di gioco, generi, ambientazioni, regole, sistemi, priorità e comportamento desiderato del prodotto. Approva o respinge le proposte di design e le decisioni che cambiano il gioco.
- **ChatGPT — Programmazione e supporto tecnico:** propone l'architettura, traduce le decisioni approvate in specifiche tecniche e codice, prepara prototipi, test e documentazione, individua problemi e propone soluzioni. Non deve trasformare autonomamente una propria idea in una regola di gioco approvata.
- **Decisioni condivise:** le proposte tecniche e di design vengono spiegate in modo comprensibile e registrate con il loro stato. In caso di dubbio, una proposta resta tale finché il Game Designer non la conferma.
- **Repository GitHub:** è il riferimento versionato del progetto. Le decisioni confermate, le specifiche e il codice devono essere aggiornati nel repository; non bisogna affidarsi soltanto alla memoria della conversazione.

Il Game Designer mantiene l'autorità sulle scelte creative e funzionali. Il supporto tecnico ha responsabilità di chiarezza, coerenza architetturale, implementazione e verifica, segnalando in anticipo costi, limiti e conseguenze delle scelte.

## 13. Direzione tecnica multipiattaforma — proposta

L'obiettivo architetturale è realizzare un unico GDR con un motore condiviso e interfacce/adattatori per le diverse piattaforme, evitando di sviluppare giochi separati per browser, dispositivi mobili e PC.

### Stack candidato

- **TypeScript:** linguaggio principale proposto per il motore RPG e la logica applicativa condivisa.
- **React:** interfaccia utente a componenti.
- **Vite:** ambiente di sviluppo e build dell'applicazione web.
- **HTML5 e CSS:** struttura e presentazione responsive.
- **PWA:** installazione dal browser e supporto alle funzionalità offline compatibili.
- **Capacitor:** candidato per confezionare l'applicazione su iOS e Android e accedere alle funzionalità native necessarie.
- **Tauri o Electron:** alternative da valutare per la distribuzione desktop e un'eventuale versione Steam. La scelta verrà fatta quando saranno chiari requisiti, dimensioni, integrazioni e vincoli di distribuzione.
- **Supabase:** candidato per backend, database PostgreSQL, autenticazione e archiviazione cloud.
- **IndexedDB:** candidato per dati e salvataggi locali nel browser/app web.
- **Vitest e Playwright:** strumenti proposti per test automatici della logica e dei flussi dell'interfaccia.
- **Python:** possibile linguaggio ausiliario per strumenti editoriali, elaborazione e validazione dei pacchetti, automazioni e supporto ai flussi di traduzione AI; non è previsto come linguaggio principale del motore.
- **C#:** non previsto nello stack iniziale; potrà essere valutato per servizi o strumenti specifici qualora emerga una necessità concreta.

### Principi multipiattaforma

1. Il motore RPG non deve dipendere da React, dal browser o da API specifiche di un sistema operativo.
2. Le regole devono poter essere eseguite e testate senza avviare l'interfaccia grafica.
3. L'interfaccia comunica con il motore attraverso API interne ben definite.
4. Le funzionalità specifiche del dispositivo passano attraverso adattatori, senza contaminare le regole centrali.
5. Il motore e i contenuti devono poter funzionare offline nei limiti previsti dal capitolo e dalla licenza.
6. La distribuzione su iOS, Android, PC/Steam e browser è un obiettivo futuro di progettazione, non una funzionalità già implementata o una compatibilità già verificata.

### Architettura logica proposta

- **Core/Engine:** stato della partita, regole, validazione delle azioni e risoluzione degli esiti.
- **Domains:** personaggi, attributi, abilità, inventario, equipaggiamento, combattimento, missioni, esplorazione, bestiario e progressione.
- **Chapter Runtime:** caricamento e interpretazione dei pacchetti di contenuto in un formato dati controllato.
- **UI:** schermate e componenti React, separati dalle regole.
- **Persistence:** salvataggi locali, versionamento e migrazioni.
- **Sync/Backend:** account, profili, catalogo, acquisti e sincronizzazione cloud.
- **Platform Adapters:** integrazioni specifiche per browser, iOS, Android e desktop.

### Stato della proposta

Questa sezione registra la direzione tecnica raccomandata e le alternative considerate. Lo stack non è ancora una decisione definitiva: dovrà essere confermato dal Game Designer prima di diventare vincolo di implementazione. Le tecnologie e i servizi dovranno inoltre essere verificati rispetto a requisiti aggiornati, costi, licenze e regole degli store prima dell'adozione.



## 23. Direzione del gameplay — esplorazione 2D dall'alto a caselle

Questa decisione sostituisce la precedente direzione di esplorazione in prima persona. I riferimenti a *The Quest*, *Eye of the Beholder* e *Dungeon Master* restano riferimenti storici, non definiscono la visuale attuale.

### Decisioni confermate

- L'esplorazione usa una visuale **2D dall'alto (top-down)**.
- Il mondo è composto da mappe tile-based; il personaggio occupa una casella e si muove per passi discreti.
- Il movimento è ortogonale, una casella alla volta; non è previsto lo spostamento libero o diagonale.
- Il giocatore può esplorare ambienti interni, dungeon e aree all'aperto. Ogni avventura definisce un punto iniziale preciso sulla propria mappa.
- Il combattimento è una modalità distinta, presentata in una schermata dedicata e gestita a turni.
- L'interfaccia deve adattarsi a smartphone, tablet e desktop. Nell'area di gioco tutti gli elementi essenziali devono restare contenuti nello schermo, evitando lo scroll generale della schermata durante il gioco.
- L'area di gioco è l'elemento visivo dominante e l'avatar resta proporzionato e poco ingombrante. L'HUD comprende indicatori HP/MP, minimappa in alto a destra e comandi di movimento e azione nella fascia inferiore; la disposizione si adatta alla dimensione del dispositivo.
- La minimappa è sempre disponibile durante l'esplorazione e mostra soltanto le aree conosciute. La scoperta procede con il movimento, una casella alla volta.
- Selezionando la minimappa si apre una mappa più ampia delle zone già esplorate.
- Il menu inventario/equipaggiamento si apre come banner/overlay sopra la schermata di gioco: la scena sottostante resta visibile ma sfocata e inattiva; chiudendo il banner si riprende immediatamente il controllo.
- Nel menu di gioco sono disponibili le azioni Salva, Carica, Quicksave e Torna al titolo. Nella SUPER ALPHA i salvataggi sono locali al dispositivo; la persistenza cloud e la gestione dei salvataggi multipli saranno definite con il sistema account.
- Il personaggio conserva il proprio orientamento sulla mappa; l'interfaccia deve renderlo riconoscibile.
- L'esplorazione può includere porte, oggetti, PNG, nemici, terminali, punti d'interesse, missioni, sotto-missioni, enigmi, trappole, risorse e percorsi alternativi. Non ogni area deve contenere un combattimento.

### Regole di movimento e interazione

- I comandi di movimento spostano il personaggio di una casella nelle direzioni consentite dalla mappa.
- Pareti, ostacoli e porte non superate impediscono il passaggio.
- Porte e punti d'interesse sono elementi interattivi distinti dal semplice movimento.
- Alcune porte richiedono oggetti specifici; altre possono ammettere soluzioni alternative più rischiose, secondo le regole già approvate per *Ombre sul Castello*.
- Dialoghi ordinari a scelta multipla, esami, ricerche e interazioni seguono le regole temporali delle sezioni successive.

### Aspetti ancora da definire

- Dimensioni standard dei tile e risoluzione logica delle mappe.
- Set definitivo di comandi touch, tastiera e controller.
- Simboli e livello di dettaglio della minimappa e della mappa estesa.
- Rappresentazione di piani sovrapposti, scale, ascensori e collegamenti verticali.
- Regole specifiche di interazione per ciascuna categoria di elemento.
- Dettagli di transizione tra esplorazione e schermata di combattimento.

Questa sezione definisce la direzione di gameplay approvata. La demo corrente è una SUPER ALPHA e non implica che tutti i sistemi elencati siano già implementati.


## 24. Tempo reattivo durante l'esplorazione — decisione confermata

- Durante l'esplorazione il mondo è **reattivo**.
- Ogni movimento del personaggio fa avanzare il tempo di gioco.
- Pattuglie, nemici, trappole temporizzate ed eventi ambientali possono reagire all'avanzamento del tempo e alle azioni del giocatore.
- Le consultazioni dell'interfaccia, come aprire la mappa o leggere la scheda, non consumano tempo di gioco.
- Il dettaglio di quali altre azioni consumano tempo, la durata dei turni esplorativi e le regole specifiche di reazione restano da definire.

Questa decisione definisce il principio del mondo reattivo, non le singole logiche di nemici, pattuglie o trappole.


## 25. Mappa di esplorazione — decisione confermata

- Durante l'esplorazione è sempre visibile una **mini-mappa**.
- Il giocatore può aprire anche una **mappa grande** per consultare la struttura dell'area.
- La mappa rappresenta la griglia, la posizione e l'orientamento del personaggio, le aree visitate e i passaggi scoperti.
- La mini-mappa e la mappa grande devono rispettare le informazioni effettivamente conosciute dal personaggio: le aree sconosciute non vengono rivelate automaticamente.
- Le mappe sono strumenti di consultazione e non consumano tempo di gioco.

### Aspetti ancora da definire

- Quali simboli e dettagli sono mostrati sulla mini-mappa.
- Se la mappa grande può essere annotata dal giocatore.
- Se indizi, scansioni o strumenti possono rivelare porzioni di mappa non ancora visitate.
- La rappresentazione di piani, livelli e collegamenti verticali.


## 26. Costi temporali delle interazioni — decisione confermata

- Il sistema usa impulsi temporali durante l'esplorazione reattiva.
- Le azioni semplici e concrete costano normalmente **un impulso**.
- Le azioni complesse hanno una durata definita caso per caso dall'autore dell'avventura.
- Le consultazioni dell'interfaccia e delle informazioni già disponibili non consumano impulsi.
- Un tentativo fallito può comunque consumare tempo; il comportamento preciso dipende dal tipo di azione e dalle condizioni definite per quell'azione.
- Il costo delle singole azioni, la gestione dei dialoghi e delle ricerche approfondite devono essere specificati nei contenuti o nelle regole pertinenti.

La scelta conferma il modello misto: regola semplice per le interazioni ordinarie, durata esplicita per quelle complesse.


## 27. Dialoghi durante l'esplorazione — decisione confermata

- I dialoghi ordinari non consumano impulsi temporali.
- Le normali battute e le risposte a scelta multipla possono essere consultate senza far avanzare il mondo.
- Le azioni dialogiche speciali, come persuadere, minacciare, interrogare o negoziare, possono consumare impulsi secondo il costo definito per quella specifica interazione.
- Le condizioni e i requisiti delle opzioni dialogiche possono dipendere dallo stato del personaggio, dalle informazioni raccolte e dagli oggetti disponibili.
- Le conversazioni possono essere interrotte; le conseguenze dell'interruzione dipendono dal contenuto e dallo stato della scena.

La distinzione tra dialogo ordinario e azione dialogica speciale è confermata. I costi e gli esiti delle singole opzioni restano da definire nei contenuti.


## 28. Ricerche ed esami durante l'esplorazione — decisione confermata

Le ricerche ambientali sono articolate in tre livelli:

1. **Osservazione:** gratuita; mostra gli elementi evidenti senza rivelare automaticamente segreti.
2. **Esame:** costa normalmente un impulso; analizza un elemento specifico dell'ambiente.
3. **Ricerca approfondita:** azione complessa con durata definita caso per caso; può richiedere più impulsi.

### Requisiti e risultati

- Alcuni risultati possono richiedere una competenza specifica, un livello minimo o uno strumento adeguato.
- I requisiti dipendono dall'elemento esaminato e dal risultato che si intende ottenere.
- Il Game Designer definisce quali informazioni, oggetti e segreti sono presenti e le condizioni per scoprirli.
- Il motore gestisce i tentativi, i requisiti e le conseguenze senza inventare contenuti o risultati.
- Le ricerche ripetute sulla stessa fonte non devono generare all'infinito oggetti o informazioni già ottenuti.
- Il dettaglio delle formule, delle probabilità e dei costi resta da definire.

La scelta conferma i tre livelli con requisiti contestuali di competenze e strumenti.


## 29. Fallimenti critici — decisione confermata

- Le azioni dall'esito incerto possono produrre un fallimento critico, oltre al fallimento ordinario.
- Il fallimento critico può comportare conseguenze particolarmente gravi, coerenti con l'azione e con la situazione.
- Le conseguenze possibili devono essere definite dal Game Designer per la specifica azione o situazione; il motore non deve inventare penalità arbitrarie.
- Non tutte le azioni devono necessariamente esporre al rischio di fallimento critico.
- Requisiti, condizioni, probabilità e conseguenze precise restano da progettare insieme al sistema delle prove.

La scelta conferma l'esistenza del rischio critico. Non sono ancora approvate probabilità, formule o una tabella universale delle conseguenze.


## 30. Sistema delle prove — dado d20 — decisione confermata

- Le prove usano un singolo dado a venti facce (**d20**) confrontato con una difficoltà.
- Il risultato del dado, gli eventuali modificatori e la difficoltà determinano l'esito.
- Il sistema deve poter distinguere successo, fallimento ordinario e fallimento critico.
- Le formule dei modificatori, la scala delle difficoltà, le soglie critiche e il rapporto numerico tra attributi e competenze restano da definire.
- Non tutte le azioni richiedono una prova: le azioni automatiche o impossibili per mancanza di requisiti vengono gestite senza un tiro casuale.

La scelta conferma il dado d20 come base del sistema, non una formula numerica completa.


## 31. Ruolo delle competenze nelle prove — decisione confermata

- Le competenze hanno un ruolo **misto** nelle prove.
- Una competenza può costituire un requisito per sbloccare o consentire una determinata azione, eventualmente con un livello minimo.
- Quando pertinente, il livello della competenza contribuisce con un bonus numerico alla prova.
- Le competenze non sono associate stabilmente a un attributo.
- È l'azione a dichiarare quale attributo è pertinente alla prova; la stessa competenza può quindi essere usata in azioni che coinvolgono attributi differenti, se la situazione lo giustifica.
- La struttura concettuale della prova è d20 + modificatore dell'attributo pertinente + bonus della competenza pertinente, contro una difficoltà.
- La formula esatta del modificatore attributo, la progressione dei bonus competenza, i livelli, le difficoltà numeriche e le eccezioni restano da definire.

Questa decisione conferma il principio del sistema misto, non i valori numerici della formula.

## 32. Conversione degli attributi nelle prove — decisione confermata

- Il punteggio dell'attributo non viene sommato direttamente al d20.
- Il punteggio viene convertito in un modificatore contenuto, compreso tra **−1 e +2**.
- Il modificatore così ottenuto viene aggiunto al tiro insieme all'eventuale bonus della competenza pertinente.
- La struttura della prova diventa quindi: **d20 + modificatore dell'attributo pertinente + bonus della competenza pertinente**, contro una difficoltà.
- Le soglie esatte che associano ciascun punteggio al modificatore restano da definire.

La scelta conferma l'intervallo dei modificatori, non ancora la tabella completa di conversione.

## 33. Scala delle difficoltà delle prove — decisione confermata

Le prove basate sul d20 utilizzano la seguente scala di difficoltà:

| Difficoltà | Valore bersaglio |
|---|---:|
| Molto facile | 6 |
| Facile | 9 |
| Normale | 12 |
| Impegnativa | 15 |
| Difficile | 18 |
| Molto difficile | 21 |
| Estrema | 24 |
| Quasi impossibile | 27 |

Il personaggio supera la prova raggiungendo o superando il valore bersaglio con il risultato complessivo del tiro e dei modificatori applicabili.

La scala è approvata come riferimento del sistema. La calibrazione rispetto alla progressione dei bonus delle competenze e alle soglie di successo/fallimento critico resta da verificare quando tali elementi saranno definiti.

## 34. Navigazione della home personale — decisione confermata

Dopo l'accesso, la home personale presenta le principali azioni del giocatore:

- **Continua:** apre l'elenco delle partite in corso e permette al giocatore di scegliere quale riprendere. Non carica automaticamente l'ultima partita.
- **Crea nuovo personaggio:** avvia direttamente il flusso di creazione del personaggio.
- **Avventure:** apre l'area dedicata alle avventure disponibili, distinguendo quelle già acquistate o accessibili da quelle ancora da acquistare.

La scelta di una partita dall'elenco Continua dovrà permettere di identificare chiaramente il personaggio e l'avventura associati prima di riprendere il gioco.

### Separazione concettuale da preservare

- Il **personaggio** è un'entità del profilo del giocatore e contiene la sua scheda permanente.
- L'**avventura** è un contenuto/capitolo che il giocatore può possedere o al quale può avere accesso.
- La **partita** è una sessione di gioco che associa un personaggio a un'avventura e conserva lo stato specifico di quella partita, inclusi progressi e salvataggi.

Questa separazione è un requisito di progettazione da rispettare nell'architettura, nei dati e nell'interfaccia. Le schermate e i dettagli del flusso restano da progettare.

## 35. Architettura del motore comune e scenari — decisione confermata

Il progetto adotta un **unico motore GDR condiviso**, utilizzabile in scenari e ambientazioni differenti.

- Il motore mantiene un nucleo comune di regole e sistemi.
- Gli scenari utilizzano il motore comune e possono aggiungere, configurare o sostituire contenuti e componenti specifici dell'ambientazione, entro i limiti definiti dall'architettura.
- Non si realizzano giochi indipendenti con motori separati per ogni genere.
- La direzione di gameplay condivisa è l'esplorazione 2D dall'alto, tile-based, con combattimento tattico a turni in schermata dedicata. Le vecchie ipotesi di esplorazione in prima persona sono superate; le regole correnti sono documentate nella sezione 23.

### Scenari previsti

- Sci-fi
- Urban
- War
- Western
- Preistorico
- Horror
- Fantasy
- Distopico
- Romance

L'elenco identifica le ambientazioni previste, non implica che tutti i relativi contenuti o sistemi specifici siano già progettati o implementati.

### Da definire

La separazione precisa tra sistemi comuni, componenti configurabili e regole specifiche di scenario sarà progettata prima di sviluppare i singoli pacchetti. Le decisioni approvate dovranno rimanere compatibili con questa architettura.


## Decisioni aggiornate: scheda e creazione personaggio

- La scheda persistente registra Sesso, Genere (se applicabile), background e ricompensa assegnata.
- Sesso è selezionato da menu: Maschio, Femmina, Ermafrodito, Asessuato. Per Asessuato il campo Genere non viene mostrato; negli altri casi è richiesto e usa le opzioni definite in `SESSO_GENERE.md`.
- Ogni background assegna automaticamente una sola ricompensa fissa durante la creazione. Non esiste una scelta fra tre ricompense e la ricompensa non viene riassegnata quando si consulta la scheda.
- Gli effetti concreti delle ricompense (oggetti, crediti, contatti, compagni, impianti o bonus) saranno collegati quando i relativi sistemi saranno definiti. La registrazione descrittiva non equivale ancora all'assegnazione di una risorsa funzionante.
- I suggerimenti delle competenze derivano da background e ricompensa iniziale. Gli attributi sono esclusi da suggerimenti, filtri e ordinamento. La scelta della competenza resta libera.
- Sesso e genere potranno influenzare Carisma, dialoghi, percezione sociale e reazioni dei PNG secondo ambientazione e contesto; non sono approvati bonus o penalità automatici.
- I salvataggi precedenti privi del campo Sesso restano validi e vengono mostrati come non specificati.
