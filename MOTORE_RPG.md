# GDR SCI-FI — Motore RPG

> Documento vivo dedicato ai sistemi RPG centrali della piattaforma.
>
> **Documento di riferimento.** Questo file raccoglie requisiti, decisioni di design e incrementi implementati. Ogni sezione distingue le regole confermate dalle proposte e dalle funzionalità effettivamente presenti nel codice. La presenza di una regola nel documento non implica che sia già implementata.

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
| Abilità e competenze specifiche del genere/ambientazione | Confermato | Cataloghi e classificazione da definire; le capacità del personaggio persistono tra le ambientazioni |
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
| Compatibilità contestuale delle capacità tra ambientazioni | Confermato | Tre stati: disponibile, adattata, non disponibile; la capacità originale e i suoi progressi restano conservati |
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

## 10. Ruoli nel processo di progettazione e sviluppo

- **Game Designer (utente):** definisce la visione del gioco, le esperienze desiderate, i sistemi, le regole, i contenuti e le priorità. Mantiene l'ultima parola sulle decisioni di design.
- **Programmazione e supporto tecnico (ChatGPT):** propone soluzioni architetturali, traduce le decisioni approvate in specifiche e codice, realizza prototipi, test e documentazione, e segnala rischi o incoerenze.
- Le idee tecniche o di gioco proposte da ChatGPT non diventano automaticamente requisiti approvati. Devono essere presentate chiaramente e confermate dal Game Designer quando incidono sul comportamento del gioco o sulla direzione del progetto.
- Le decisioni confermate vengono riportate nei documenti del repository GitHub. Il repository è il riferimento versionato, non la sola cronologia della conversazione.

## 11. Direzione architetturale multipiattaforma — proposta

### 11.1 Obiettivo

Realizzare un unico motore RPG condiviso, indipendente dall'interfaccia e dal dispositivo, che possa alimentare nel tempo:
- browser web;
- applicazione iOS;
- applicazione Android;
- applicazione desktop per PC;
- eventuale distribuzione tramite Steam.

L'obiettivo è condividere regole, dati e comportamento del gioco, evitando di mantenere implementazioni distinte del motore per ogni piattaforma.

### 11.2 Stack candidato

- **TypeScript:** linguaggio principale proposto per il motore RPG e la logica applicativa condivisa.
- **React:** interfaccia utente a componenti.
- **Vite:** ambiente di sviluppo e compilazione web.
- **HTML5 e CSS:** struttura e presentazione responsive.
- **PWA:** installazione dal browser e supporto offline compatibile.
- **Capacitor:** candidato per distribuire l'applicazione su iOS e Android e integrare funzionalità native.
- **Tauri o Electron:** alternative da valutare per desktop e Steam, sulla base dei requisiti effettivi.
- **Supabase:** candidato per backend, PostgreSQL, autenticazione e archiviazione cloud.
- **IndexedDB:** candidato per persistenza locale nell'ambiente web.
- **Vitest e Playwright:** strumenti proposti per test della logica e dei flussi dell'interfaccia.
- **Python:** possibile supporto per strumenti editoriali, validazione dei pacchetti, automazioni e flussi di traduzione AI; non è previsto come linguaggio principale del motore.
- **C#:** non previsto nello stack iniziale; potrà essere valutato per necessità specifiche future.

### 11.3 Separazione dei livelli

1. **Core/Engine:** stato della partita, regole, validazione delle azioni e risoluzione degli esiti. Non deve dipendere da React, dal browser o da API specifiche di un sistema operativo.
2. **Domains:** sistemi di personaggi, attributi, abilità, inventario, equipaggiamento, combattimento, missioni, esplorazione, bestiario e progressione.
3. **Chapter Runtime:** caricamento e interpretazione di pacchetti di contenuto strutturati e controllati.
4. **UI:** interfaccia React e componenti visivi, separati dalle regole.
5. **Persistence:** salvataggi locali, versionamento e migrazioni dei dati.
6. **Sync/Backend:** account, profili, catalogo, acquisti e sincronizzazione cloud.
7. **Platform Adapters:** integrazioni specifiche per browser, iOS, Android e desktop.

### 11.4 Principi tecnici

- Le regole devono poter essere eseguite e testate senza avviare l'interfaccia.
- L'interfaccia comunica con il motore tramite API interne definite.
- Le funzioni specifiche del dispositivo passano attraverso adattatori.
- Il motore deve supportare il funzionamento offline nei limiti stabiliti per il capitolo e per la licenza.
- I pacchetti dei capitoli devono usare dati strutturati e meccaniche supportate dal motore, senza eseguire codice arbitrario non verificato.
- La compatibilità con ogni piattaforma dovrà essere verificata con build e test reali: la scelta di uno stack condiviso non garantisce automaticamente la pubblicazione sugli store.

### 11.5 Stato

La presente sezione documenta la direzione tecnica raccomandata e le alternative considerate. È una **proposta tecnica da confermare**, non una scelta definitiva dello stack né una dichiarazione di funzionalità già implementate. Prima dell'adozione andranno verificati requisiti aggiornati, costi, licenze, sicurezza e vincoli degli store.

## 12. Primo incremento implementato — modello personaggio

È stato aggiunto nel repository il primo nucleo eseguibile del motore, nella cartella `motore/`.

### Codice presente

- Modello TypeScript del personaggio con i sei attributi base concordati.
- Struttura per abilità e competenze, ciascuna collegata a un attributo principale.
- Funzioni per creare un personaggio, aggiornare un attributo in modo immutabile e aggiungere un'abilità/competenza.
- Validazione dei dati e identificativi duplicati.
- Serializzazione e ripristino JSON con versione dello schema.
- Test automatici con Vitest.
- Workflow GitHub Actions per eseguire controllo tipi e test.

### Limiti espliciti di questo incremento

- Non sono definiti valori iniziali o intervalli ammessi per gli attributi.
- Non sono definite formule, bonus, punteggi o progressione delle abilità.
- Le associazioni agli attributi sono metadati: non applicano ancora calcoli.
- La serializzazione JSON consente esportazione e ripristino, ma non equivale ancora a salvataggio automatico locale o sincronizzazione cloud.
- Non è ancora presente l'interfaccia React del personaggio.

### Verifica

Il codice e i test sono stati aggiunti al repository. L'esito effettivo del workflow automatico dovrà essere controllato prima di dichiarare superata la verifica.

## 13. Secondo incremento implementato — interfaccia della scheda personaggio

È stata aggiunta la prima interfaccia React collegata direttamente al modello TypeScript del motore, nella cartella `app/`.

### Funzioni presenti

- Creazione di un personaggio con nome e inserimento manuale dei sei attributi base.
- Visualizzazione e modifica degli attributi.
- Inserimento di abilità e competenze.
- Scelta del tipo (abilità o competenza) e dell'attributo principale associato.
- Visualizzazione delle capacità registrate nella scheda.
- Salvataggio automatico nel `localStorage` del browser e ripristino all'apertura.
- Rimozione del personaggio salvato sul dispositivo.
- Interfaccia responsive per schermi desktop e smartphone.

L'interfaccia importa e usa le funzioni del motore in `motore/src`: non duplica le regole del modello.

### Limiti e decisioni ancora aperte

- I valori degli attributi sono inseriti manualmente: non esistono ancora valori iniziali, limiti o formule approvate.
- Non sono implementati punti, livelli, bonus o calcoli derivati.
- L'associazione tra capacità e attributo principale è registrata ma non produce ancora modificatori.
- Il salvataggio è locale al browser corrente; non è sincronizzato tra dispositivi e non è un salvataggio cloud.
- Non sono ancora implementati account, scelta del genere/ambientazione, cataloghi ufficiali di abilità o strumenti editoriali.
- La build automatica dell'interfaccia è configurata tramite GitHub Actions; il suo esito va controllato prima di dichiarare completato il controllo.

### Avvio in ambiente di sviluppo

Dalla cartella `app/`:
```bash
npm install
npm run dev
```
Per verificare la build:
```bash
npm run build
```


## 14. Continuità delle capacità tra ambientazioni — decisione confermata

Il personaggio può viaggiare tra avventure e ambientazioni differenti mantenendo la propria identità e i propri progressi. Le capacità acquisite non vengono cancellate né sovrascritte quando il personaggio entra in un nuovo mondo.

Ogni ambientazione determina come ciascuna capacità può essere utilizzata nel proprio contesto. Il motore gestisce questa compatibilità tramite tre stati contestuali:

1. **Disponibile:** la capacità è compatibile con l'ambientazione e può essere utilizzata nella sua forma originale.
2. **Adattata:** la capacità viene reinterpretata per risultare coerente con le regole e la tecnologia/soprannaturalità dell'ambientazione. L'adattamento deve conservarne, per quanto possibile, la funzione e l'identità, senza attribuire automaticamente poteri o vantaggi non giustificati.
3. **Non disponibile:** la capacità non può essere utilizzata nell'ambientazione corrente, ma resta nella scheda permanente del personaggio e può tornare utilizzabile in un altro contesto.

### Regole di conservazione

- La definizione originale della capacità e i progressi del personaggio non devono essere sovrascritti dall'adattamento.
- Lo stato contestuale è determinato rispetto alla singola ambientazione/avventura e non modifica la capacità permanente.
- La scheda operativa dell'avventura può mostrare la forma utilizzabile della capacità, mentre la scheda permanente conserva la definizione originale.
- L'adattamento deve essere coerente con il mondo di destinazione e non deve diventare una conversione arbitraria che aumenta o cambia gratuitamente le capacità del personaggio.
- Le capacità non disponibili restano registrate e non vengono eliminate.

### Responsabilità editoriale

Il sistema deve consentire agli autori/Game Designer di definire in che modo le capacità vengono riconosciute, adattate o rese non disponibili in ciascuna ambientazione. Il motore applica tali definizioni e conserva i dati originali; non inventa autonomamente equivalenze narrative o meccaniche non configurate.

### Aspetti ancora da progettare

- Struttura dei dati per capacità originali, adattamenti e stati contestuali.
- Modalità con cui gli autori definiscono e verificano gli adattamenti.
- Criteri per preservare la funzione e la potenza relativa della capacità adattata.
- Gestione di capacità senza equivalenti coerenti nel mondo di destinazione.
- Effetti dell'adattamento su prove, attributi, progressione, equipaggiamento e bilanciamento.

La decisione sui tre stati e sulla conservazione permanente delle capacità è confermata. Le regole numeriche e i criteri dettagliati di adattamento restano da progettare.


## 15. Creazione del personaggio e distribuzione attributi — prototipo

### Decisione generale confermata

La creazione del personaggio utilizza punti da distribuire tra i sei attributi universali. Non si usano valori liberi inseriti manualmente.

### Parametri provvisori del prototipo

Per rendere concreta e verificabile l'interfaccia è stata adottata una prima configurazione dimostrativa:

- Budget iniziale: **72 punti**.
- Valore minimo alla creazione: **6 punti per attributo**.
- Valore massimo alla creazione: **18 punti per attributo**.
- I punti sono interi.
- Per completare la creazione occorre distribuire esattamente il budget.
- I sei attributi restano quelli condivisi: Forza, Destrezza, Costituzione, Intelligenza, Saggezza e Carisma.

Questi numeri sono **parametri provvisori di prototipo**, non bilanciamento definitivo approvato. Sono centralizzati nel motore per poterli modificare senza riscrivere l'interfaccia.

### Separazione tra creazione e progressione

Il limite massimo di 18 riguarda esclusivamente la distribuzione iniziale del prototipo. Il modello del personaggio e le funzioni di aggiornamento non impongono un tetto massimo generale: i test verificano che un personaggio possa conservare attributi superiori a 100.

Le regole di crescita, i costi per aumentare gli attributi, i livelli e le fasce di potenza non sono ancora definiti. La creazione iniziale non anticipa tali regole.

### Implementazione del prototipo

- Il motore espone parametri e validazione della distribuzione.
- Il motore rifiuta budget incompleti, valori frazionari e valori fuori dai limiti iniziali provvisori.
- L'interfaccia sostituisce l'inserimento manuale con controlli incrementa/decrementa.
- Il giocatore vede punti distribuiti e rimanenti.
- La creazione è possibile solo quando il budget è distribuito esattamente.
- Gli attributi della scheda sono visualizzati senza modifica manuale libera; la progressione sarà collegata a regole dedicate.
- Il salvataggio locale esistente continua a conservare la scheda.
- L'inserimento manuale delle abilità resta uno strumento provvisorio di test e non rappresenta il catalogo definitivo.

### Stato

La distribuzione tramite punti è una scelta confermata. I valori 72 / minimo 6 / massimo iniziale 18 sono provvisori e richiedono una successiva verifica di bilanciamento con il Game Designer.


## 16. Archivio locale multi-personaggio — incremento implementato

L'interfaccia non è più limitata a un singolo personaggio salvato. È stato introdotto un archivio locale nel browser.

### Funzioni implementate

- Creazione di più personaggi indipendenti.
- Selezione del personaggio attivo dall'archivio.
- Duplicazione di un personaggio, inclusi attributi e capacità, con nuovi identificativi.
- Eliminazione indipendente di un personaggio, con richiesta di conferma.
- Esportazione dell'intero archivio in un file JSON.
- Importazione di un backup JSON nell'archivio corrente.
- Gestione dei conflitti di identificativo durante l'importazione, generando un nuovo ID quando necessario.

### Migrazione del salvataggio precedente

Al primo avvio della nuova versione, se non esiste ancora un archivio multiplo ma è presente il vecchio salvataggio singolo, il personaggio viene caricato automaticamente come primo elemento dell'archivio.

La vecchia chiave di salvataggio non viene cancellata durante la migrazione, così da non eliminare subito la copia precedente.

### Limiti

- I dati restano locali al browser e al dispositivo: non c'è ancora sincronizzazione cloud.
- Cancellazione dei dati del browser o cambio dispositivo può rendere necessario il ripristino da backup.
- Il backup JSON è una copia esportata dall'utente; non è un servizio di backup automatico remoto.
- L'importazione aggiunge i personaggi al contenuto già presente, non lo sostituisce.

### Stato

Archivio multi-personaggio, selezione, duplicazione, eliminazione e backup JSON sono implementati nell'interfaccia. La build automatica deve essere verificata prima di dichiarare completato il controllo.


## 17. Competenze standard e specializzazioni per ambientazione

La progettazione del catalogo e delle regole delle competenze è registrata nel documento dedicato **`COMPETENZE.md`**, che costituisce il riferimento specifico per questo sistema.

### Decisioni confermate

- Il sistema adotta un **nucleo universale di competenze con specializzazioni per ambientazione**.
- Le competenze possono essere ottenute alla creazione del personaggio oppure acquisite durante il gioco.
- La competenza scelta in creazione è iniziale, ma non nativa. Non è stato deciso alcun vantaggio meccanico legato alla provenienza.
- Ogni competenza possiede un livello numerico.
- Le fasce descrittive associate ai livelli hanno funzione esclusivamente scenica e non producono modificatori.
- Alcune azioni richiedono il possesso di una competenza e un livello minimo. Requisiti ed effetti sono definiti per singola azione.
- Le competenze e i relativi progressi restano nel personaggio quando cambia ambientazione, applicando le regole di compatibilità contestuale già definite.
- Il giocatore seleziona voci da cataloghi controllati e non può creare liberamente competenze tramite testo libero.

### Conseguenze per il prototipo

L'inserimento manuale di abilità/competenze presente nell'interfaccia attuale è da considerare uno strumento temporaneo di test. Non rappresenta il sistema definitivo e dovrà essere sostituito da selezione da catalogo quando il modello sarà progettato e implementato.

Le voci già presenti nei salvataggi dovranno essere conservate durante la futura migrazione, senza cancellazioni o associazioni arbitrarie.

### Aspetti ancora da progettare

Catalogo universale definitivo, progressione, eventuali differenze tra competenze iniziali e acquisite, specializzazioni, requisiti delle azioni, formule di prova e bilanciamento restano da definire. Gli esempi e i numeri riportati in `COMPETENZE.md` non costituiscono regole approvate.



## 18. Regola superata — suggerimenti delle competenze in base agli attributi

**Regola superata dalle decisioni successive:** i suggerimenti non dipendono più dagli attributi. La proposta iniziale è un gruppo editoriale fisso tratto dal catalogo e viene mostrata prima del catalogo completo. Gli attributi non assegnano, ordinano o modificano le competenze.



## 19. Flusso canonico di creazione e gestione dei personaggi

### Sequenza confermata dal Game Designer

La gestione dei personaggi e la creazione seguono questo ordine:

1. **Archivio personaggi:** elenco dei personaggi locali, comando ADD PERSONAGGIO, accesso alla scheda, eliminazione e importazione.
2. **Attribuzione caratteristiche:** i sei attributi partono dal valore minimo 6. Il giocatore distribuisce i punti disponibili; la conferma è disponibile soltanto quando il budget è stato distribuito interamente.
3. **Scelta competenza:** dopo la conferma degli attributi, il giocatore sceglie esattamente una competenza iniziale. La proposta iniziale è fissa e indipendente dagli attributi; il catalogo completo è esplorabile tramite filtro per area.
4. **Scheda personaggio:** dopo la conferma della competenza viene creato e salvato il personaggio; la scheda dossier diventa la schermata di consultazione e gestione.
5. **Scelta scenario:** dalla scheda il giocatore passa al catalogo delle avventure. Il primo capitolo è previsto gratuito; gli altri capitoli sono acquistabili singolarmente secondo il modello commerciale definito.

### Regole di navigazione

- La scheda non viene mostrata come schermata introduttiva prima della creazione: viene visualizzata dopo il completamento dei passaggi.
- Dalla selezione della competenza è possibile tornare alle caratteristiche senza perdere i valori distribuiti.
- La selezione della competenza non è automatica: il giocatore mantiene la scelta.
- Alla creazione si sceglie esattamente una competenza. Le competenze successive si sviluppano tramite progressione, secondo regole ancora da definire.
- La competenza scelta alla creazione è **iniziale, non nativa**. La provenienza non attribuisce bonus speciali.
- Il personaggio viene aggiunto all'archivio solo al completamento della selezione.
- Se il giocatore interrompe la creazione prima della conferma finale, il personaggio non viene aggiunto all'archivio.

### Stato dell'interfaccia

Queste regole descrivono il flusso approvato. Le schermate e le funzioni non ancora presenti nel prototipo devono restare indicate come non implementate; non dedurre la disponibilità di catalogo avventure, acquisti, login o sincronizzazione cloud dalla sola presenza di elementi grafici.

## 20. Navigazione tra archivio e scheda — decisione e implementazione

- L'archivio locale è la schermata principale dell'applicazione.
- L'azione di creazione è etichettata **"Crea nuovo personaggio"**, non "ADD".
- Selezionando un personaggio dall'archivio si apre la sua scheda in una schermata dedicata; l'archivio non rimane contemporaneamente sotto la scheda.
- Dalla scheda è disponibile il comando **"Torna all'archivio"**.
- Non è previsto un comando "Logoff" perché il prototipo non ha ancora autenticazione o sessione utente. Il ritorno all'archivio è la navigazione corretta per questa fase.
- Creazione e duplicazione aprono direttamente la scheda del personaggio risultante.
- Eliminando l'unico personaggio attivo si ritorna all'archivio.

## 21. Valenza attuale delle competenze nel prototipo

Le competenze selezionate alla creazione hanno valore descrittivo e di identità del personaggio nel prototipo. Il loro ruolo meccanico è definito a livello di regola, ma non tutte le azioni e le formule sono ancora implementate.

Il modello della competenza prevede:
- identificativo stabile nel catalogo;
- nome e descrizione localizzabili;
- provenienza iniziale o acquisita;
- livello numerico, quando la progressione sarà implementata;
- eventuali specializzazioni definite dall'ambientazione.

Le competenze **non possiedono un attributo guida** e non sono collegate strutturalmente ai sei attributi. Eventuali campi legacy come `governingAttribute` possono essere conservati temporaneamente per compatibilità, ma devono essere ignorati dalle nuove regole.

### Ruolo nelle prove

- La singola azione dichiara quale attributo è pertinente alla prova.
- Una competenza può essere un requisito per accedere o tentare l'azione, eventualmente con un livello minimo.
- Quando pertinente, il livello della competenza contribuisce con un bonus numerico alla prova.
- La struttura concettuale approvata è: d20 + modificatore dell'attributo dichiarato dall'azione + bonus della competenza pertinente, contro una difficoltà.

La formula esatta del bonus competenza, la progressione, i livelli e i requisiti delle singole azioni restano da definire. Le competenze non devono essere presentate come già operative in ogni sistema di gioco.

## 22. Revisione competenze iniziali — decisioni più recenti

Le decisioni di questa sezione prevalgono sulle formulazioni precedenti in caso di conflitto.

- Alla creazione si sceglie **una sola competenza**.
- La schermata competenze mostra in alto una **proposta iniziale fissa**, indipendente dai valori degli attributi, seguita dal catalogo completo.
- Il giocatore può scegliere la proposta oppure esplorare il catalogo.
- Le competenze non sono collegate agli attributi: non hanno un attributo guida obbligatorio e gli attributi non determinano suggerimenti, bonus o modificatori sulle competenze.
- La competenza scelta in creazione è classificata come **iniziale**, non nativa. Il termine indica soltanto che è presente dall'inizio della partita; non implica un vantaggio speciale.
- Le competenze acquisite successivamente saranno registrate come acquisite. La distinzione meccanica tra competenza iniziale e acquisita non è ancora definita e non va inventata.
- Il flusso di creazione è composto da schermate separate: archivio, distribuzione attributi, scelta competenza, scheda personaggio.

Il vecchio campo governingAttribute, presente in alcuni salvataggi, è mantenuto solo per compatibilità con i dati legacy e non ha più significato meccanico nel nuovo modello.


## 23. CORE 0.1 — Game State

**Stato: modello dati implementato; regole di gioco e persistenza online non implementate.**

Il primo incremento del core introduce un modello centrale che separa i dati permanenti del giocatore dai dati locali di ogni partita.

### Struttura

- **Profilo giocatore:** identifica il profilo e contiene il deposito permanente dell'hub.
- **Personaggio persistente:** conserva il modello del personaggio e un contenitore di progressione con livello ed esperienza. Soglie, assegnazione XP e regole di avanzamento restano da definire.
- **Avventura:** identifica un contenuto, la sua ambientazione, la versione e la fascia di livello consigliata. La fascia è informativa e non introduce scaling automatico degli incontri.
- **Partita (Run):** collega un personaggio a un'avventura e conserva stato del mondo, inventario locale e stato della partita.
- **Inventari:** il deposito permanente appartiene al profilo; l'inventario locale appartiene alla singola Run. Gli oggetti registrano una politica di trasferimento: trasferibile, locale oppure trasferibile solo con autorizzazione dell'autore.

### Principi

- Il personaggio non contiene direttamente l'inventario.
- Oro e risorse economiche locali non vengono trasferiti automaticamente.
- Il modello registra la politica di trasferimento degli oggetti, ma non implementa ancora il trasferimento effettivo.
- Lo stato del mondo della Run è rappresentato come dato JSON strutturato, senza imporre in questa fase uno schema definitivo per mappe, missioni o incontri.
- La struttura conserva separatamente personaggi, avventure e Run e valida i riferimenti tra queste entità.
- Il modello è indipendente dall'interfaccia e dal backend. Non costituisce ancora persistenza cloud né sicurezza server-authoritative.

### Codice e verifica

Il modello è implementato in `motore/src/game-state.ts`, esportato da `motore/src/index.ts` e verificato da `motore/tests/game-state.test.ts`.

La workflow GitHub Actions **Verifica motore RPG** sul commit `b43b7b08a80ac64458fbaafe874608e94254f3c5` ha completato con esito positivo sia il controllo TypeScript sia i test automatici.

Questo incremento definisce le strutture e le validazioni di base. Non implementa ancora creazione/chiusura delle Run, trasferimento degli oggetti, gestione dei salvataggi, sincronizzazione online, party o simulazione del mondo.


### Operazioni minime sulle Run — CORE 0.1

Sono state aggiunte funzioni pure e immutabili per il ciclo di vita minimo di una partita:

- `startRun`: crea una nuova Run collegando un personaggio e un'avventura esistenti. Può ricevere lo stato iniziale del mondo e una dotazione iniziale già autorizzata.
- `findRun`: recupera una Run tramite identificativo senza esporre riferimenti mutabili allo stato originale.
- `closeRun`: conclude o abbandona una Run attiva.

La chiusura non trasferisce oggetti, non converte risorse e non modifica il personaggio persistente. Le Run concluse restano archiviate nello stato. Il modello non impone un limite al numero di Run attive per personaggio: tale regola non è stata ancora definita.

Le operazioni e i relativi casi di errore sono coperti dai test automatici in `motore/tests/game-state.test.ts`.


**Verifica delle operazioni Run:** la workflow GitHub Actions sul commit `9269d9c956e17837b3ac80396bc9d106f2d926aa` ha completato con esito positivo il controllo TypeScript e i test automatici per avvio, recupero, chiusura e dotazione iniziale. La precedente esecuzione fallita riguardava un commit intermedio, prima della correzione degli export pubblici.

### Aggiornamento dello snapshot di una Run — CORE 0.1

È disponibile `updateRunSnapshot`, operazione immutabile che sostituisce in un unico passaggio:
- lo stato JSON del mondo della Run;
- l'inventario locale della Run.

L'operazione rifiuta identificativi di Run inesistenti e riapplica la validazione completa del Game State. Lo stato precedente resta invariato. Non applica regole di progressione, trasferimento degli oggetti o modifica dello stato di chiusura: tali regole restano da definire.

La workflow **Verifica motore RPG** sul commit `e3048b3b46873b6cc64a5fad2103b2dcf6d2c8d5` ha completato con esito positivo il controllo TypeScript e i test automatici, inclusi i nuovi casi per l'aggiornamento dello snapshot.

### Validazione robusta dei salvataggi — CORE 0.1

La validazione del Game State ora controlla anche la struttura annidata dei dati ricevuti:
- profilo, personaggi, avventure e partite devono avere la struttura prevista;
- ogni personaggio persistente viene validato attraverso il modello canonico del personaggio;
- la versione dello schema del personaggio deve essere supportata;
- i dati JSON malformati vengono rifiutati prima di essere accettati nello stato.

Sono stati aggiunti test per salvataggi con struttura principale incompleta e personaggi con attributi non validi. La workflow **Verifica motore RPG** sul commit `f3623bc1aaf3970b7136423a54263dcc37c6524b` ha completato con esito positivo il controllo TypeScript e tutti i test.

Una prima esecuzione dei nuovi test aveva evidenziato un errore di tipizzazione nel test stesso, non nel motore. Il test è stato corretto e la revisione successiva ha superato la verifica completa.

### Separazione tra contenuto dell'avventura e stato della Run — CORE 0.1

Il modello distingue due livelli:

- **AdventureDefinition** contiene metadati condivisi e descrittivi dell'avventura: identificativo, titolo, ambientazione, versione del contenuto e fascia di livello consigliata. Non contiene lo stato modificabile del mondo.
- **GameRun** contiene lo stato specifico di una singola partita: posizione e condizioni del mondo tramite `worldState`, oltre all'inventario locale.

Di conseguenza, più Run possono riferirsi alla stessa avventura senza condividere le rispettive modifiche. Aprire una porta, attivare un allarme, completare una missione o raccogliere un oggetto in una Run non modifica le altre Run né la definizione dell'avventura.

Il contenuto iniziale può fornire i dati con cui avviare una Run; da quel momento lo stato di gioco viene conservato nello snapshot della Run interessata. Il modello non introduce ancora uno schema specifico per mappe, missioni, porte o incontri.

Un test automatico crea due Run sulla stessa avventura, modifica lo stato del mondo e l'inventario della prima e verifica che la seconda e la definizione condivisa restino invariate.

### Versione del contenuto fissata alla creazione della Run — decisione confermata

Ogni Run deve conservare un riferimento immutabile alla versione esatta dell'avventura con cui è stata avviata.

- Gli aggiornamenti dell'avventura si applicano alle nuove Run, non modificano automaticamente quelle già esistenti.
- Una Run continua a utilizzare il contenuto della propria versione, anche se viene pubblicata una versione successiva.
- Eventuali migrazioni di una Run a una versione nuova richiederanno una procedura esplicita e controllata; non sono previste migrazioni automatiche.
- La separazione protegge anche i contenuti e i materiali acquistati: un aggiornamento editoriale non deve cancellare o alterare retroattivamente beni o contenuti già associati al giocatore o alla partita.

Il modello attuale registra già `contentVersion` nella definizione dell'avventura, ma non implementa ancora un archivio immutabile delle versioni né il vincolo di versione sulla Run. Questi elementi dovranno essere introdotti prima di gestire aggiornamenti e contenuti acquistabili in produzione.

### Direzione approvata per i salvataggi delle Run

Il sistema di salvataggio comune dovrà offrire:

- **Autosalvataggio:** attivo come protezione di base, dopo eventi significativi e modifiche rilevanti dello stato.
- **Salvataggi manuali:** più slot, quando consentiti dalle regole dell'avventura.
- **Checkpoint:** punti definiti dall'autore, utilizzabili come momenti di ripristino o progressione.
- **Interruzioni tecniche:** disconnessioni e chiusure impreviste non devono causare la perdita delle operazioni già registrate.
- **Combattimenti:** l'autosalvataggio continua a proteggere lo stato; l'autore può configurare limitazioni al salvataggio manuale durante gli scontri.
- **Oggetti speciali:** singole avventure possono introdurre dispositivi o oggetti che abilitano salvataggi o checkpoint speciali. Non sono un requisito universale del motore.

Il sistema comune fornisce quindi le capacità di base, mentre ogni avventura può configurare restrizioni e varianti. La direzione è approvata dal Game Designer; struttura degli slot, frequenza esatta, ripristino, regole anti-abuso e implementazione server-authoritative restano da progettare. Nessuna di queste funzioni è dichiarata implementata dal presente documento.

### Prima implementazione del vincolo di versione — CORE 0.1

Il modello `GameRun` ora conserva il campo obbligatorio `contentVersion`. `startRun` lo copia automaticamente dalla definizione dell'avventura selezionata: il chiamante non può scegliere una versione arbitraria.

La validazione rifiuta Run prive di una versione non vuota. Una successiva modifica della versione corrente in `AdventureDefinition` non riscrive il valore già registrato nella Run.

Questo realizza il vincolo nel modello di stato. Non costituisce ancora un archivio storico dei pacchetti di contenuto: la disponibilità effettiva dei file/versioni precedenti dovrà essere garantita dal futuro sistema di distribuzione delle avventure. I salvataggi Game State precedenti a questo campo richiederanno una migrazione esplicita prima di essere riutilizzati.

### Punto di partenza definito dall'avventura — decisione confermata

Ogni avventura definisce un punto iniziale preciso sulla propria mappa.

- Il punto di partenza appartiene alla definizione/contenuto dell'avventura ed è stabilito dall'autore.
- Quando viene creata una Run, la posizione iniziale viene copiata nello stato specifico di quella Run.
- Da quel momento la posizione corrente appartiene alla Run e cambia in seguito agli spostamenti del personaggio.
- Avviare più Run della stessa avventura significa partire dallo stesso punto previsto, mantenendo però indipendenti tutte le posizioni e le modifiche successive.

La struttura tecnica esatta della posizione (identificativo mappa, cella/coordinate e orientamento) sarà definita insieme al modello della mappa e del movimento. Non viene introdotto ora un formato di coordinate arbitrario.



### Interazioni modulari, condizioni ed effetti — primo nucleo

Il motore espone una prima API generica per descrivere interazioni senza incorporare nel codice centrale i nomi o le regole di uno scenario specifico.

Una definizione di interazione dichiara:
- un identificativo proprio e un identificativo del bersaglio nel contenuto;
- una o più azioni con etichetta e risposta;
- condizioni che determinano la disponibilità di ciascuna azione;
- effetti dichiarativi che impostano o rimuovono valori nello stato della Run.

Il motore fornisce due operazioni pure: getInteractionOptions valuta le opzioni rispetto allo stato corrente; executeInteractionAction verifica le condizioni, applica gli effetti e restituisce risposta e nuovo stato senza modificare quello ricevuto. Le prime condizioni supportate sono uguaglianza, presenza e assenza di una chiave dello stato. Gli effetti iniziali sono impostazione e rimozione di una chiave.

Questo consente, ad esempio, a un terminale di registrare un'informazione e a un'altra interazione di verificare quello stato per mostrare una risposta diversa. Terminali, porte, pannelli, PNG e obiettivi di missione possono usare la stessa API; i testi, gli identificativi e le combinazioni di condizioni/effetti appartengono ai pacchetti di contenuto.

Il primo nucleo non è ancora un sistema completo di dialoghi o quest. Non comprende condizioni composte, confronti numerici, inventario come requisito, eventi temporizzati, editor visuale, scripting arbitrario o gestione grafica delle interazioni. Queste estensioni dovranno essere progettate separatamente e mantenere la compatibilità con il modello dichiarativo e validabile.


## Modello generico delle porte

Il motore espone un modello comune per tre categorie di porte:

- **Automatiche**: `openAutomaticDoor` apre la porta quando il contenuto rileva l’ingresso nell’area di attivazione; `closeDoor` può richiuderla.
- **Con chiave**: `useDoorKey` verifica il template della chiave nell’inventario locale della Run. La definizione dichiara se la chiave viene consumata oppure resta riutilizzabile.
- **A congegno**: `openDoorFromDevice` verifica che il congegno sia quello associato alla porta e che il suo stato `device:<id>:activated` sia attivo.

Lo stato aperto/chiuso/bloccato viene conservato nel `worldState` tramite una chiave derivata dall’ID stabile della porta. Le funzioni restituiscono nuovi stati e, nel caso delle chiavi, un nuovo inventario senza mutare gli input. La grafica resta responsabilità del contenuto/UI, che legge lo stato della porta e seleziona lo sprite corrispondente.

Questa API costituisce il nucleo riutilizzabile; l’integrazione con trigger spaziali, interfaccia «Usa la chiave» e animazioni dei singoli asset avviene nel livello scenario.


## Atlante centrale e cataloghi condivisi — proposta architetturale

**Stato: direzione architetturale proposta; struttura tecnica e regole editoriali da confermare. Non è ancora implementata.**

L'atlante è il catalogo centrale e condiviso dei contenuti di gioco. Non è una raccolta di schermate isolate né un archivio duplicato dentro ogni avventura. Le avventure dichiarano quali elementi utilizzano e in quali condizioni diventano disponibili al giocatore.

### Ambiti del catalogo

Il catalogo potrà contenere, con definizioni tipizzate e identificativi stabili:

- **Creature e bestiario:** mostri, animali, specie, varianti, statistiche, abilità, comportamenti e possibili ricompense.
- **Oggetti:** chiavi, consumabili, materiali, artefatti e oggetti legati alle missioni.
- **Equipaggiamento:** armi, armature, abiti, protezioni, strumenti e modifiche.
- **Luoghi e conoscenze:** luoghi, fazioni, tecnologie, documenti e anomalie.

Gli ambiti sono una proposta di organizzazione iniziale, non un elenco definitivo. Le categorie potranno essere ampliate senza cambiare l'identità degli elementi già pubblicati.

### Identificativi e riferimenti

Ogni definizione del catalogo deve avere un ID stabile e non dipendente dal nome visualizzato o dalla lingua. Esempi puramente illustrativi: `MONSTER_001`, `ITEM_014`, `WEAPON_008`, `LOCATION_003`.

Le avventure, gli incontri, l'inventario, l'equipaggiamento e le missioni fanno riferimento a questi ID. Non devono copiare e mantenere versioni indipendenti delle schede. La localizzazione dei nomi e delle descrizioni non modifica gli identificativi.

### Definizioni statiche e stato della partita

È necessario mantenere separati:

1. **Definizione di catalogo:** descrive che cos'è un elemento e quali proprietà di base possiede. È un dato condiviso e versionato.
2. **Istanza runtime:** descrive la presenza concreta di quell'elemento in una specifica Run, con lo stato che può cambiare durante il gioco.

Esempi:
- la definizione di una creatura contiene i dati di base; l'istanza di un incontro conserva punti ferita correnti, condizioni, posizione e stato dell'incontro;
- la definizione di un oggetto descrive il suo template; l'inventario conserva le istanze, le quantità e gli eventuali dati variabili;
- la definizione di un luogo è condivisa; la Run conserva ciò che il personaggio ha visitato, attivato o scoperto.

Le modifiche effettuate in una Run non devono alterare il catalogo condiviso né le altre Run.

### Collegamento tra catalogo e sistemi

- **Inventario e accessi:** le chiavi e gli altri oggetti richiesti dalle porte o da altre interazioni devono riferirsi agli ID/template del catalogo. Il modello porte già presente usa `keyTemplateId`; il modello definitivo degli oggetti dovrà essere coerente con questo riferimento.
- **Combattimento:** un incontro fa riferimento agli ID delle creature del catalogo. Il motore crea lo stato runtime dei combattenti per quello scontro e applica le regole di turno, azione, danno ed effetti. Il combattimento non deve contenere copie manuali delle schede del bestiario.
- **Equipaggiamento:** armi e protezioni sono definite nel catalogo e le istanze equipaggiate appartengono allo stato del personaggio o della Run secondo le regole che verranno definite.
- **Missioni e interazioni:** requisiti e ricompense fanno riferimento agli stessi oggetti e alle stesse definizioni, evitando duplicazioni di contenuto.

### Atlante consultabile e scoperta

L'atlante consultabile dal giocatore è una vista del catalogo, non il catalogo stesso. La disponibilità delle informazioni mostrate può dipendere dalla scoperta nella specifica Run: una voce può essere sconosciuta, individuata oppure documentata in modo più completo. Questi livelli sono una possibilità progettuale da definire; non sono ancora regole approvate né funzionalità implementate.

La scoperta registrata in una partita deve essere separata dai dati statici della voce. In questo modo una creatura può esistere nel catalogo anche quando il personaggio non ne conosce ancora le caratteristiche.

### Versioni e compatibilità

Le definizioni del catalogo dovranno essere versionate. Le Run devono continuare a riferirsi alla versione dei contenuti con cui sono state avviate, in coerenza con il vincolo di versione già documentato per le avventure. Una modifica editoriale non deve cambiare retroattivamente il comportamento di una partita esistente. Eventuali migrazioni dovranno essere esplicite e controllate.

### Confini del primo sviluppo

Prima di implementare il combattimento completo, il percorso tecnico raccomandato è:

1. definire un modello minimo e validabile per le definizioni di catalogo;
2. separare definizioni e istanze runtime;
3. introdurre un registro centrale con ID stabili e riferimenti verificabili;
4. definire il primo modello condiviso di oggetto, compatibile con inventario e porte;
5. aggiungere in seguito le definizioni delle creature e il modello runtime degli incontri.

Questo ordine evita di costruire il combattimento su schede nemico hardcoded nella demo e impedisce che ogni avventura inventi un proprio formato incompatibile. Non stabilisce ancora statistiche, formule di danno, rarità, categorie definitive, interfaccia dell'atlante o strumenti editoriali: tali decisioni restano aperte.


### Primo modello del catalogo oggetti — implementato

**Stato: modello dati e test implementati; nessuna interfaccia editoriale o inventario completo.**

È stato aggiunto `motore/src/catalog.ts` con:

- `ItemDefinition`: definizione condivisa con ID stabile, nome, descrizione, categoria, indicazione di accumulabilità e politica di trasferimento;
- `CatalogRegistry`: registro versionato con `schemaVersion` e `contentVersion`;
- `createCatalogRegistry`: validazione della struttura, dei campi obbligatori e degli ID duplicati;
- `findCatalogItem`: ricerca per ID, con copia del risultato;
- `createInventoryItem`: creazione di un'istanza inventario collegata al template, con ID e quantità propri.

La definizione centrale non contiene la quantità posseduta: questa appartiene all'istanza nell'inventario della partita. Il campo `templateId` prodotto da `createInventoryItem` è compatibile con il riferimento già usato dal sistema porte (`keyTemplateId`).

Sono coperti da test la validazione, gli ID duplicati, la ricerca, la separazione tra definizione e istanza, l'accumulabilità e l'immutabilità del risultato della ricerca.

**Limiti:** il registro non è ancora collegato al salvataggio Game State, non esiste ancora un catalogo di creature/equipaggiamento e non sono implementate operazioni complete d'inventario (raccolta, uso, trasferimento o fusione). Le categorie restano stringhe descrittive e non costituiscono un vocabolario definitivo.


### Verifica incrociata catalogo e porte

Un test d'integrazione crea una chiave tramite `createInventoryItem`, partendo da una `ItemDefinition`, e la utilizza con `useDoorKey`. Il test verifica che l'ID della definizione diventi il `templateId` dell'istanza e che il sistema porte riconosca la chiave e la consumi secondo la configurazione della porta.

Questo controllo dimostra la compatibilità tra i due moduli senza introdurre dipendenze del motore porte dal catalogo: entrambi continuano a comunicare attraverso il modello condiviso `InventoryItem` e il suo `templateId`.


### Primo modello delle creature nel catalogo centrale

Il registro centrale comprende ora anche `CreatureDefinition`, con ID stabile, nome, descrizione, specie, categoria, tag descrittivi e riferimento opzionale alla creatura base da cui deriva una variante.

La validazione controlla i campi obbligatori, l'unicità degli ID tra oggetti e creature e l'esistenza della creatura base indicata da una variante. `findCatalogCreature` recupera una definizione per ID restituendone una copia.

Questa prima struttura è intenzionalmente descrittiva: non definisce ancora punti ferita, danni, iniziativa, statistiche, abilità eseguibili, comportamento tattico o bottino. Questi dati richiedono un modello condiviso con il futuro motore di combattimento e non devono essere improvvisati in questa fase. Lo stato concreto di una creatura durante un incontro resterà separato dalla definizione statica del catalogo.


### Primo stato runtime degli incontri

È stato introdotto un modello separato per l'istanza concreta di uno scontro. Un incontro conserva un ID proprio, uno stato (`prepared`, `active`, `finished`), un eventuale esito e i partecipanti runtime.

Ogni partecipante conserva un ID d'istanza distinto dal riferimento alla definizione. Le creature devono risolversi tramite un ID presente nel catalogo centrale; i personaggi sono referenziati tramite il loro ID persistente. Lo stato runtime del partecipante può essere presente, sconfitto o ritirato.

Le operazioni pure disponibili sono:
- `createEncounter`: crea un incontro preparato e verifica i riferimenti, gli ID e la presenza di entrambi gli schieramenti;
- `startEncounter`: avvia un incontro preparato;
- `updateEncounterParticipant`: aggiorna lo stato di un partecipante durante lo scontro;
- `finishEncounter`: registra esplicitamente l'esito e conclude l'incontro.

Questo modello non contiene ancora turni, iniziativa, punti ferita, danni, abilità, condizioni tattiche o ricompense. Non deduce automaticamente la vittoria quando gli avversari risultano sconfitti: la risoluzione dello scontro sarà responsabilità del futuro motore di combattimento. Le definizioni del catalogo restano immutate durante ogni incontro.


### Ciclo dei turni: ordine esplicito e round

Il modello runtime degli incontri supporta ora un ordine dei turni esplicito, senza imporre una formula d'iniziativa. `setEncounterTurnOrder` verifica che l'elenco contenga esattamente una volta ogni partecipante ancora presente. Il primo elemento riceve il primo turno del round 1.

`getCurrentEncounterTurn` restituisce il partecipante attivo; `advanceEncounterTurn` passa al successivo partecipante ancora presente e incrementa il round quando l'ordine ricomincia. I partecipanti sconfitti o ritirati vengono saltati.

L'ordine può essere fornito in futuro dal sistema d'iniziativa, da una scelta dello scenario o da una regola specifica. Questo modulo non decide ancora come venga determinato. Non sono ancora presenti azioni, punti azione, limiti per turno, danni o durata delle condizioni.


### Dichiarazione delle azioni di combattimento

Il ciclo degli incontri registra ora le azioni dichiarate dal partecipante del turno corrente. I tipi iniziali sono attacco, abilità, oggetto, difesa, fuga e passaggio. Le azioni di abilità e oggetto richiedono un identificativo; il bersaglio, quando indicato, deve essere un partecipante ancora presente.

`recordEncounterAction` verifica che l'attore sia quello del turno corrente, aggiunge una voce sequenziale al registro dell'incontro e avanza il turno. Il registro conserva round, attore, tipo di azione e riferimenti opzionali all'azione e al bersaglio.

Questa è soltanto la fase di dichiarazione e tracciamento. Non applica danni, non consuma oggetti, non attiva abilità, non modifica statistiche e non determina l'esito dello scontro. La risoluzione concreta richiederà definizioni di azioni, requisiti, costi e risultati, da concordare e implementare come livello separato.


### Profili e stato runtime dei combattenti

Ogni partecipante può ricevere un `CombatProfile` esplicito con salute massima, attacco, difesa e iniziativa. Quando viene creato l'incontro, il motore ne crea una copia runtime con salute corrente inizializzata al massimo. I valori non vengono calcolati automaticamente dagli attributi del personaggio o dalla descrizione della creatura.

`setCombatantHealth` consente di impostare la salute corrente durante un incontro attivo; il valore deve essere un intero compreso tra zero e il massimo. A zero, il partecipante viene marcato come sconfitto. L'operazione non definisce come si calcola il danno né come si applicano armature, abilità o modificatori.

Questa struttura prepara lo stato necessario al combattimento e mantiene separati i dati di profilo e quelli della singola istanza. Restano da definire le formule per derivare i profili, il significato numerico di attacco/difesa/iniziativa, i tipi di danno, le resistenze e le regole di recupero.


### Applicazione del danno allo stato runtime

È disponibile una funzione pura per applicare a un bersaglio un valore di danno finale già calcolato. Il bersaglio deve essere presente e possedere un profilo combattimento; il danno deve essere un intero non negativo. La salute non scende sotto zero e, quando raggiunge zero, il partecipante viene marcato come sconfitto.

La funzione non calcola il danno a partire da attacco e difesa e non applica armature o resistenze. Il valore passato è già il risultato del futuro sistema di risoluzione. Questa separazione consente di definire e testare le formule in modo indipendente, senza incorporare ora una scelta provvisoria nelle regole di base.

 
### Risoluzione atomica di un attacco

È disponibile `resolveCombatAttack`, che unisce in un'unica operazione i controlli dell'attaccante, la validazione del bersaglio, l'applicazione del danno finale, la registrazione dell'azione e l'avanzamento del turno. Il bersaglio deve essere presente, appartenere allo schieramento opposto e possedere un profilo combattimento.

Il danno finale è fornito dal chiamante: questa funzione non calcola ancora il tiro per colpire, non confronta attacco e difesa e non applica modificatori. Se una validazione fallisce, l'oggetto originale resta invariato e non viene registrata alcuna azione. I test verificano anche l'immutabilità e il rifiuto di bersagli alleati o privi di profilo.

 
### Primo sistema di abilità in combattimento

È stato aggiunto un modello dichiarativo per abilità con ID stabile, nome, descrizione, modalità bersaglio (sé stessi, alleato, avversario) ed effetto. Gli effetti iniziali supportati sono danno e cura con quantità intera non negativa.

`resolveCombatAbility` verifica il turno dell'utilizzatore, la presenza del bersaglio e la compatibilità con la modalità bersaglio. Applica l'effetto, registra l'ID dell'abilità nel registro azioni e avanza il turno. La cura non supera la salute massima; il danno riutilizza la funzione comune di applicazione danno.

Questa prima versione non gestisce ancora costi di risorse, consumo di oggetti, ricariche, requisiti di competenza, effetti di stato o abilità ad area. Le quantità sono definite nella singola abilità: non sono ancora formule basate su attributi o competenze.

 
### Effetti di stato temporanei

Il runtime dei combattenti supporta ora effetti temporanei con identificativo, tipo, quantità e round di scadenza. Il primo effetto implementato è un bonus alla difesa, applicabile tramite un'abilità a sé stessi o a un alleato secondo la modalità bersaglio dichiarata.

La durata è espressa in round: l'effetto resta attivo fino al round indicato e viene rimosso quando il ciclo dei turni passa al round successivo. Riapplicare lo stesso ID sostituisce il precedente effetto con la nuova durata, evitando duplicati ambigui.

Il bonus è registrato nello stato runtime ma non viene ancora sommato automaticamente alla risoluzione degli attacchi, perché il calcolo di attacco/difesa deve essere definito in un passaggio dedicato. Non sono ancora implementati veleno, stordimento, sanguinamento o altri effetti con conseguenze automatiche.

 
### Difesa effettiva e bonus temporanei

È disponibile `getEffectiveCombatDefense`, che restituisce la difesa base del combattente sommata ai bonus difensivi temporanei ancora attivi nel round corrente. La funzione legge lo stato runtime senza modificarlo e rifiuta partecipanti privi di profilo combattimento.

Questo passaggio collega gli effetti di stato alle statistiche effettive, ma non stabilisce ancora una formula di danno o di successo dell'attacco. Il futuro risolutore potrà usare il valore restituito insieme alle regole di attacco che verranno definite separatamente.


### Prima schermata di combattimento Helix-9

La demo include un accesso esplicito alla prova di combattimento dalla schermata di esplorazione. L'incontro di prova crea un drone di sicurezza nel catalogo centrale e avvia un incontro runtime con il personaggio giocante.

La schermata mostra round, partecipanti, integrità corrente, stato e azioni disponibili. Il giocatore può attaccare oppure attivare un assetto difensivo temporaneo; il turno del drone viene risolto con un contrattacco esplicito. La schermata mostra vittoria o sconfitta e consente di ripetere la prova.

I valori numerici di questo incontro (integrità, danno e bonus) sono parametri dimostrativi provvisori e non costituiscono ancora le formule generali del sistema. L'interfaccia usa le API runtime del motore per creare l'incontro, gestire i turni, risolvere attacchi e abilità e concludere lo scontro.


### Incontro ostile collocato nell'ambiente

Il drone della prima prova di combattimento è collocato nella cella 17:10 della mappa Helix-9. Non esiste più un comando globale per avviare lo scontro: il giocatore deve raggiungere la cella adiacente e usare Interagisci. Il drone viene mostrato sulla mappa e sulla minimappa; dopo la vittoria resta visibile come unità disattivata e lo stato viene conservato nel world state della sessione.
