# Progressione del personaggio — proposta v0.1

> Documento di progettazione. Questa proposta traduce i requisiti del Game Designer in un modello numerico da simulare e bilanciare. I valori qui riportati sono **parametri proposti**, non ancora regole definitive né implementazione.

## 1. Obiettivi

- Supportare personaggi dal livello 1 senza un limite massimo teorico.
- Conservare la progressione sul personaggio, non sulla singola avventura.
- Consentire costruzioni molto diverse senza permettere di massimizzare ogni ambito.
- Separare attributi, competenze e specializzazioni, mantenendo però una crescita coordinata.
- Evitare ricompense casuali: ogni avanzamento deve essere scelto dal giocatore.
- Permettere a un'avventura di dichiarare una fascia di livello e regole di compatibilità senza riscrivere la scheda permanente.

## 2. Livello ed esperienza

Il livello è globale e persistente. L'esperienza si conserva tra avventure.

Proposta per l'esperienza necessaria a raggiungere il livello successivo:

`XP_successivo = 100 + 20 × (livello_corrente - 1)`

L'esperienza è cumulativa e non esiste un livello massimo. Le fasce 1–100, 101–200, 201–300 e successive sono fasce descrittive di progressione, non tetti. La curva XP dovrà essere ricalibrata e verificata anche oltre il livello 100: non deve diventare impossibile avanzare, né rendere irrilevante ogni ricompensa.

La curva è un punto di partenza per il bilanciamento: le avventure dovranno dichiarare ricompense XP coerenti con durata e difficoltà. Non si assegna XP automaticamente per ogni azione ripetibile, per evitare farming.

## 3. Due percorsi di crescita

La crescita usa due budget distinti, per evitare che un giocatore debba sacrificare completamente le competenze per migliorare gli attributi o viceversa.

### 3.1 Punti attributo

- Si ottiene 1 punto attributo ogni 2 livelli guadagnati.
- I punti non spesi si conservano.
- Il giocatore sceglie liberamente quale attributo aumentare.
- Il costo di un aumento dipende dal valore che si sta raggiungendo:

| Valore di destinazione | Costo in punti attributo |
|---|---:|
| 8–12 | 1 |
| 13–16 | 2 |
| 17–20 | 3 |
| 21–24 | 4 |
| 25–26 | 5 |

- Tetto proposto per fascia di livello (da estendere oltre il 100 con una curva controllata, non con un tetto finale):

| Livello personaggio | Valore massimo per attributo |
|---|---:|
| 1–20 | 18 |
| 21–40 | 20 |
| 41–60 | 22 |
| 61–80 | 24 |
| 81–100 | 26 |\n| 101–120 | 28 |\n| 121–140 | 30 |\n\nDopo il livello 140 la curva va definita tramite simulazioni: non si presume che gli aumenti continuino linearmente. Il tetto per attributo deve crescere più lentamente del livello e i costi devono aumentare in modo da mantenere scelte reali.

Il tetto limita il singolo attributo, non la somma. Il costo crescente rende possibile una specializzazione marcata, ma impedisce di portare tutti e sei gli attributi al massimo.

Gli aumenti da equipaggiamento restano temporanei/derivati e non consentono di superare il tetto permanente; la gestione di eventuali eccezioni va dichiarata dal contenuto che le introduce.

### 3.2 Punti competenza

- Si ottiene 1 punto competenza a ogni level-up.
- I punti non spesi si conservano.
- I punti possono essere spesi solo su voci del catalogo compatibili con l'ambientazione e con i requisiti.
- Acquisire una nuova competenza costa 3 punti.
- Aumentare di un grado una competenza già posseduta costa in base al grado di destinazione:

| Grado di destinazione | Costo |
|---|---:|
| 2–3 | 1 punto |
| 4–6 | 2 punti |
| 7–8 | 3 punti |
| 9–10 | 4 punti |

- Grado massimo proposto: 10.
- Nessuna competenza è legata permanentemente a un attributo. La singola azione continua a dichiarare l'attributo pertinente.

La progressione di competenza non concede automaticamente ogni azione: i requisiti delle azioni restano definiti dal capitolo e possono richiedere grado minimo, specializzazione, strumenti o altre condizioni.

## 4. Specializzazioni

Le specializzazioni sono sviluppi contestuali di una competenza, non nuove competenze universali.

Proposta:
- una specializzazione richiede almeno grado 5 nella competenza madre;
- costa 3 punti competenza;
- una competenza può avere più specializzazioni, se il catalogo dell'ambientazione le prevede;
- una specializzazione non aumenta automaticamente il grado della competenza madre;
- le azioni indicano se richiedono la competenza base, una specializzazione o entrambe.

Una specializzazione appresa resta nella scheda permanente, ma in un'altra ambientazione può risultare disponibile, adattata o non disponibile. Non viene convertita automaticamente in una specializzazione diversa.

## 5. Scelte di crescita e varietà

A ogni level-up il giocatore riceve i budget previsti sopra e decide quando spenderli. Non ci sono estrazioni casuali né premi obbligatori.

Per dare varietà senza introdurre bonus incontrollati, si propongono traguardi ogni 10 livelli:
- livelli 10, 20, 30 ... 100: scelta di un riconoscimento non numerico, titolo, tratto narrativo o opzione cosmetica definita dall'avventura;
- tali riconoscimenti non danno bonus meccanici universali;
- un'avventura può offrire ricompense narrative o addestramento speciale, ma deve dichiararne costo, requisiti e impatto.

Questo evita che i traguardi decennali diventino un secondo flusso nascosto di potenza.

## 6. Personaggio persistente e avventure modulari

La scheda permanente conserva:
- livello ed esperienza;
- attributi permanenti;
- punti attributo e punti competenza non spesi;
- competenze, gradi e provenienza;
- specializzazioni e ambientazione di apprendimento.

Ogni avventura dichiara:
- fascia di livello consigliata;
- contenuti e specializzazioni compatibili;
- eventuali adattamenti contestuali;
- ricompense XP e addestramento previsti.

La fascia consigliata è accompagnata da una politica d'ingresso obbligatoria, scelta dall'autore del modulo:\n\n1. **Libera:** nessun adattamento; il personaggio mantiene la propria potenza. Adatta a campagne aperte o volutamente permissive.\n2. **Bilanciata:** viene creato un profilo temporaneo di sessione che limita i valori meccanici rilevanti alla fascia dichiarata. La scheda permanente, i progressi e le scelte non vengono mai cancellati. Le competenze non compatibili o superiori alla fascia vengono trattate secondo regole di adattamento dichiarate dal modulo, non eliminate.\n3. **Scalata:** il modulo adatta avversari, ostacoli e ricompense al gruppo effettivo. Non deve semplicemente moltiplicare salute e danno: deve preservare le meccaniche e le sfide dell'avventura.\n\nEsempio: avventura consigliata livello 5–8, personaggio livello 30. In modalità Libera entra con tutta la sua potenza; in modalità Bilanciata usa un profilo temporaneo equivalente alla fascia prevista; in modalità Scalata affronta una versione più impegnativa degli incontri. L'autore dichiara la modalità nel modulo.\n\nLa modalità Bilanciata è la predefinita raccomandata per moduli narrativi progettati per una fascia precisa. L'adattamento non deve mai modificare la scheda permanente e viene rimosso alla fine della Run.

Inventario, equipaggiamento, ferite, risorse e oggetti trasferibili seguono le rispettive regole di persistenza e trasferimento; non sono implicitamente inclusi nella progressione.

## 6.1 Scalatura degli incontri e del bestiario

La modalità **Scalata** può adattare gli incontri al livello effettivo del gruppo senza sostituire automaticamente il bestiario o la struttura dell'avventura.

Distinzione obbligatoria:
- **Incontri casuali:** possono usare profili scalabili, con HP e danno calcolati in base alla fascia di potenza del gruppo.
- **Incontri progettati dall'autore:** mantengono il profilo definito nel modulo, salvo che l'autore abiliti esplicitamente la scalatura.
- **Boss e incontri narrativi:** non vengono scalati automaticamente; l'autore decide se e come adattarli.

Un nemico scalabile conserva identità, categoria, comportamento e ruolo tattico. La scalatura modifica i parametri numerici dichiarati dal suo profilo, non trasforma arbitrariamente la creatura in un'altra.

Parametri candidati:
- HP massimi;
- danno minimo/massimo o profilo di attacco;
- difesa;
- eventuali resistenze, solo se previste dal tipo di nemico.

Il modulo/bestiario deve poter definire per ogni nemico:
- valori base;
- fascia di livello di riferimento;
- crescita per fascia o curva configurabile;
- minimo e massimo dei parametri scalabili;
- parametri esclusi dalla scalatura;
- eventuali varianti autorizzate.

La scalatura deve essere deterministica e riproducibile: a parità di nemico, gruppo e configurazione del modulo, produce gli stessi parametri. Gli incontri casuali possono variare nella composizione e nella quantità secondo le tabelle dell'avventura, ma non devono generare statistiche senza limiti.

**Esempio illustrativo:** un drone da pattuglia conserva il proprio comportamento e la propria identità. Contro un gruppo di livello più alto può avere più HP e infliggere più danno, entro i limiti impostati nel suo profilo scalabile. Un boss scritto dall'autore può invece restare invariato.

La formula numerica di crescita non è ancora definita. Va simulata contro le formule di attacco e difesa del motore per evitare che l'aumento degli HP produca combattimenti interminabili o che il danno renda irrilevanti le difese.

## 7. Salvaguardie di bilanciamento

- Il livello non aumenta direttamente danno, difesa o salute: questi valori derivano dalle regole esplicite del sistema e dagli effetti di attributi, competenze, equipaggiamento e capacità. Il livello è un indicatore di progressione e non deve essere usato da solo come moltiplicatore universale di potenza.
- Gli attributi non assegnano bonus automatici alle competenze; la prova usa l'attributo dichiarato dall'azione e la competenza pertinente.
- I bonus numerici delle competenze e i modificatori degli attributi devono essere definiti con una scala comune di difficoltà prima di collegarli alle prove.
- Le azioni e le specializzazioni devono avere requisiti ed effetti espliciti.
- Le ricompense XP devono essere configurabili per avventura, ma soggette a linee guida comuni.
- I contenuti non possono concedere punti permanenti fuori dai canali dichiarati dal sistema, salvo ricompense speciali esplicite e versionate.

## 8. Esempi di costruzione

Gli esempi sono illustrativi e non costituiscono build ottimali:
- **Specialista:** concentra punti attributo su uno o due attributi e punti competenza su pochi ambiti fino a gradi elevati e specializzazioni.
- **Versatile:** distribuisce gli attributi in modo equilibrato e acquisisce più competenze a gradi medi.
- **Tecnico:** investe in competenze e specializzazioni utili a risolvere situazioni specifiche, senza massimizzare gli attributi.
- **Personaggio sociale:** sviluppa Carisma e competenze d'interazione, ma mantiene risorse limitate per combattimento o esplorazione.

Nessuna build deve essere universalmente superiore: le avventure devono alternare contesti e offrire più di una soluzione praticabile.

## 9. Parametri da simulare prima dell'implementazione

Prima di trasformare la proposta in regole definitive, occorre simulare almeno:
- distribuzione dei punti attributo ai livelli 10, 25, 50, 75 e 100;
- costo totale per portare uno, due o sei attributi ai rispettivi tetti;
- numero di competenze acquisibili e gradi raggiungibili con 99 punti competenza;
- valore effettivo dei bonus competenza rispetto al d20 e alla scala delle difficoltà;
- XP ottenibile in avventure brevi, medie e lunghe;
- impatto di equipaggiamento e bonus temporanei sui tetti;
- trasferimento di personaggi tra avventure con fasce di livello diverse;\n- confronto tra modalità Libera, Bilanciata e Scalata;\n- scalatura di HP, danno e difesa per incontri casuali, con boss e incontri autoriali non scalati per impostazione predefinita;\n- personaggi di livello 100, 200, 500 e 1000 per verificare la crescita a lungo termine.

I parametri numerici non vanno implementati come regole definitive finché le simulazioni non confermano che specialista, versatile e personaggio focalizzato su competenze restano opzioni giocabili.

## 10. Decisioni e stato

**Requisiti già confermati**
- livello e progressione persistenti e senza limite massimo teorico;
- personaggio riutilizzabile tra avventure;
- competenze indipendenti dagli attributi;
- competenze numeriche con specializzazioni contestuali;
- scelta del giocatore, senza assegnazioni casuali;
- compatibilità contestuale delle capacità tra ambientazioni.

**Proposta v0.2 da validare**
- curva XP senza livello massimo;\n- fasce di progressione successive al livello 100;\n- politiche di ingresso Libera, Bilanciata e Scalata;
- due budget separati;
- un punto attributo ogni due livelli;
- un punto competenza per livello;
- costi e tetti numerici;
- specializzazione dal grado 5 al costo di 3 punti;
- riconoscimenti non meccanici ogni 10 livelli.

Questa proposta non modifica né sostituisce le decisioni già registrate in `COMPETENZE.md`. In caso di conflitto prevalgono i requisiti confermati; i valori qui elencati restano parametri di progetto fino alla validazione e ai test di bilanciamento.
