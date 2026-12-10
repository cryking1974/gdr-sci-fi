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
| Categorie impostazioni | Definite |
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
| Dettaglio grafico della schermata catalogo | Da progettare |
| Implementazione | Non iniziata |
