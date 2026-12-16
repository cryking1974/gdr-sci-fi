# Competenze, specializzazioni e progressione

> Documento di progettazione del sistema di competenze. Distingue le decisioni confermate dal Game Designer dagli esempi e dai parametri ancora da definire.
>
> Stato: principi del modello e direzione della progressione confermati. Formule, soglie XP, catalogo definitivo e dettagli di bilanciamento ancora da definire.

## 1. Obiettivo

Il motore deve offrire un sistema standard di competenze, condiviso tra generi e ambientazioni. Le competenze rappresentano capacità sviluppate dal personaggio e possono essere utilizzate in combattimento, esplorazione, interazione e in altri contesti previsti dal capitolo.

Il sistema deve mantenere una struttura riconoscibile e stabile, consentendo ai singoli capitoli di adattare specializzazioni, strumenti e applicazioni al proprio mondo narrativo.

## 2. Architettura del catalogo

La direzione scelta è **nucleo universale con specializzazioni per ambientazione**.

La struttura concettuale è:

1. **Area di competenza:** raggruppamento ampio e universale, per esempio combattimento, esplorazione, conoscenza o interazione.
2. **Competenza:** capacità universale identificata dal motore, per esempio combattimento a distanza, percezione, furtività o medicina.
3. **Specializzazione:** declinazione della competenza nel contesto di un genere o di un'ambientazione, per esempio archi, armi da fuoco o armi energetiche.
4. **Applicazione/azione:** operazione concreta prevista dalle regole del capitolo, con eventuali requisiti e risultati.

Le aree e le competenze costituiscono il nucleo comune. Le specializzazioni sono definite in relazione all'ambientazione. Le applicazioni sono contenuti e regole del capitolo e non devono richiedere eccezioni ad hoc nel codice centrale.

### Esempio illustrativo: combattimento a distanza

| Livello | Fantasy | Western | Fantascienza |
|---|---|---|---|
| Area | Combattimento | Combattimento | Combattimento |
| Competenza universale | Combattimento a distanza | Combattimento a distanza | Combattimento a distanza |
| Specializzazione | Archi | Armi da fuoco | Armi energetiche |
| Applicazioni | Tiro mirato, tiro rapido | Tiro mirato, tiro dalla copertura | Tiro mirato, fuoco controllato |

L'esempio descrive la struttura, non un catalogo approvato né regole di combattimento definitive.

## 3. Competenze suggerite e scelta libera alla creazione

Durante la creazione del personaggio, il sistema individua competenze coerenti con il profilo del personaggio. Gli **attributi e le abilità più sviluppate** contribuiscono a determinare quali competenze suggerire.

Le competenze suggerite rappresentano le inclinazioni e le capacità più naturali del personaggio e partono con una condizione iniziale migliore.

Il giocatore mantiene comunque la libertà di scegliere una competenza diversa da quelle suggerite. Questa scelta è consentita, ma comporta uno svantaggio iniziale: la competenza scelta fuori dalle proposte coerenti parte meno sviluppata e con un valore numerico inferiore.

### Esempio iniziale, non ancora bilanciato

| Tipo di scelta | Livello iniziale d'esempio | Valore iniziale d'esempio |
|---|---:|---:|
| Competenza suggerita (nativa) | 3 | +2 |
| Competenza scelta liberamente fuori dai suggerimenti (alternativa) | 1 | 0 |

L'esempio rende esplicita la differenza iniziale di un livello e di un punto nel valore numerico. I valori 3, 2, +2 e +1 sono riferimenti di progettazione e non costituiscono ancora una scala definitiva.

La scelta libera non rende la competenza inutilizzabile né la esclude dalla progressione: il personaggio potrà svilupparla attraverso il gioco.

## 4. Livello, valore numerico e punti esperienza

Ogni competenza deve possedere tre elementi distinti:

- **Livello della competenza:** indica il grado di sviluppo e padronanza.
- **Valore numerico:** bonus utilizzabile nelle prove quando la competenza è pertinente.
- **XP della competenza:** esperienza accumulata dalla singola competenza verso il proprio avanzamento.

Questi elementi non devono essere confusi con il livello generale del personaggio.

### 4.1 Progressione tramite utilizzo

Ogni competenza possiede una propria barra XP.

Quando il personaggio utilizza una competenza, questa può ricevere XP. La quantità assegnata dipende dal tipo di utilizzo e dalla natura dell'azione: usi differenti possono quindi produrre quantità differenti di esperienza.

La progressione della competenza è legata al suo impiego e non avviene automaticamente a ogni avanzamento del livello generale del personaggio.

Restano da stabilire:
- quali tipi di utilizzo assegnano XP;
- quanti XP assegna ciascun tipo di utilizzo;
- quanta XP serve per raggiungere il livello successivo;
- se e come la difficoltà, il risultato o il contesto dell'azione incidano sugli XP assegnati.

### 4.2 Avanzamento collegato al livello del personaggio

È prevista anche una cadenza di avanzamento collegata alla progressione generale: la competenza sale di livello ogni **3 level-up del personaggio**.

Questo avanzamento non significa che livello generale e livello della competenza procedano di pari passo. La competenza conserva una propria progressione e una propria barra XP.

Il rapporto operativo tra gli avanzamenti ottenuti tramite XP d'uso e quelli collegati ai tre level-up del personaggio deve essere precisato prima dell'implementazione, così da evitare doppi conteggi o avanzamenti involontari.

### 4.3 Rapporto tra livello e valore numerico

Il livello della competenza e il suo valore numerico sono dati distinti. È confermato che il valore numerico iniziale delle competenze suggerite è superiore di un punto rispetto a quello delle competenze scelte liberamente fuori dai suggerimenti.

Non è ancora stabilito se il valore numerico aumenti automaticamente a ogni livello della competenza oppure segua una tabella di crescita separata.

## 5. Uso delle competenze

Una competenza può essere utilizzata in contesti diversi. In particolare, alcune competenze possono avere applicazioni:

- in combattimento;
- durante l'esplorazione della mappa;
- in entrambi i contesti;
- in altre situazioni definite dalle regole del capitolo.

Le applicazioni concrete dipendono dall'ambientazione e dalle regole dell'azione.

Esempi di possibili applicazioni durante l'esplorazione:
- individuare un dungeon in una mappa ancora inesplorata;
- individuare un villaggio in una mappa ancora inesplorata.

Questi esempi indicano il tipo di funzione desiderata, ma non assegnano ancora tali azioni a una competenza specifica né ne definiscono requisiti o probabilità.

## 6. Requisiti delle azioni e prove

Un'azione può richiedere:
- il possesso di una specifica competenza;
- un livello minimo della competenza;
- eventualmente una specializzazione;
- eventuali ulteriori condizioni stabilite dal capitolo.

Il livello della competenza può quindi avere due ruoli:
1. contribuire al bonus numerico di una prova, quando la competenza è pertinente;
2. soddisfare un requisito minimo per consentire un'azione o un effetto.

La singola azione dichiara l'attributo pertinente. La stessa competenza può concorrere a prove basate su attributi diversi, in funzione dell'azione: non esiste un'associazione rigida e permanente tra una competenza e un solo attributo.

La struttura concettuale delle prove resta:

**d20 + modificatore dell'attributo pertinente all'azione + bonus della competenza pertinente**, contro una difficoltà.

Formula definitiva, modificatori, bonus e scala delle difficoltà sono ancora da definire.

## 7. Separazione tra competenza, specializzazione, azione ed equipaggiamento

- La **competenza** rappresenta una capacità sviluppata dal personaggio.
- La **specializzazione** precisa un ambito della competenza nel mondo di gioco.
- L'**azione** è ciò che il personaggio tenta di fare e dichiara requisiti ed effetti.
- L'**equipaggiamento** è costituito dagli strumenti posseduti o utilizzati.

Possedere un oggetto o un'arma non attribuisce automaticamente la competenza necessaria a utilizzarlo efficacemente.

## 8. Continuità tra ambientazioni

Le competenze e i relativi progressi devono poter restare nella scheda permanente quando il personaggio cambia ambientazione.

Si applica la compatibilità contestuale delle capacità:
- disponibile;
- adattata;
- non disponibile.

Un adattamento non deve cancellare o sovrascrivere la definizione originale o i progressi permanenti. Una specializzazione appresa in un mondo non conferisce automaticamente una specializzazione diversa in un altro.

## 9. Catalogo controllato e strumenti editoriali

Il giocatore seleziona competenze e specializzazioni da cataloghi controllati; non crea liberamente voci arbitrarie nella scheda.

Gli autori possono configurare specializzazioni e applicazioni per le proprie ambientazioni entro la struttura supportata dal motore. L'introduzione di nuove competenze universali resta governata dal catalogo centrale e dal processo editoriale.

Il documento CATALOGO_COMPETENZE.md contiene una proposta editoriale v0.1 di 8 aree e 23 competenze universali, con identificativi tecnici proposti e specializzazioni esemplificative. È una base di lavoro e non un elenco congelato.

## 10. Dati da prevedere nel modello tecnico

Il futuro modello dovrà poter rappresentare almeno:
- identificativo stabile della competenza;
- definizione e area della competenza;
- provenienza o modalità di acquisizione;
- livello della competenza;
- valore numerico/bonus;
- XP correnti e soglia per il livello successivo;
- specializzazioni possedute e relativa ambientazione;
- applicazioni e azioni associate;
- requisiti di competenza, livello e specializzazione delle azioni;
- storico o contatori necessari a gestire gli avanzamenti collegati ai level-up del personaggio;
- versione dello schema.

Gli identificativi tecnici non devono dipendere dalle etichette tradotte. Le traduzioni possono cambiare il testo mostrato senza modificare l'identità della competenza.

## 11. Migrazione dal prototipo esistente

L'interfaccia attuale consente di inserire abilità e competenze con testo libero. Tale funzione è esclusivamente uno strumento provvisorio di prototipazione e non rappresenta il sistema standard definitivo.

Le voci già presenti nei salvataggi non devono essere cancellate automaticamente. In una futura migrazione dovranno essere conservate come voci legacy da verificare o associare al catalogo, senza inventare equivalenze automatiche non giustificate.

## 12. Decisioni confermate

- Il sistema adotta un nucleo universale di competenze con specializzazioni per ambientazione.
- Le competenze suggerite alla creazione sono individuate considerando gli attributi e le abilità più sviluppate del personaggio.
- Il giocatore sceglie una sola competenza iniziale: può essere una competenza nativa suggerita oppure una competenza alternativa scelta liberamente da qualsiasi area del catalogo, senza restrizioni legate ad abilità o background.
- La competenza nativa parte al livello 3 con bonus +2; la competenza alternativa parte al livello 1 con bonus 0.
- Ogni competenza possiede un livello, un valore numerico e una propria barra XP.
- L'utilizzo della competenza assegna XP in base al tipo di utilizzo.
- È previsto un avanzamento della competenza ogni 3 level-up del personaggio, senza sincronizzare le due progressioni.
- Le competenze possono essere utilizzate in combattimento, nell'esplorazione o in entrambi i contesti.
- Le azioni possono richiedere una competenza e un livello minimo.
- L'attributo pertinente è dichiarato dalla singola azione; una competenza non è legata permanentemente a un solo attributo.
- Il catalogo selezionabile è controllato e non prevede l'inserimento libero di nuove competenze da parte del giocatore.

## 13. Punti ancora da definire

- Elenco definitivo delle aree e delle competenze universali.
- Regole esatte con cui attributi e abilità contribuiscono a suggerire le competenze.
- Numero e composizione delle competenze native suggerite per ciascun profilo.
- Formula precisa che genera le competenze native suggerite dalle abilità e modalità con cui il background aggiunge o modifica i suggerimenti.
- Conferma della curva di progressione successiva ai valori iniziali definiti.
- Formula che collega il livello della competenza al suo bonus numerico.
- Soglie XP e quantità assegnate ai diversi tipi di utilizzo.
- Rapporto preciso tra avanzamento tramite XP e avanzamento ogni 3 level-up del personaggio.
- Livello massimo, eventuali limiti e curva di progressione.
- Requisiti e progressione delle specializzazioni.
- Requisiti, difficoltà ed effetti delle singole azioni.
- Interazione con equipaggiamento, condizioni e contesto.
- Strumenti editoriali e processo di revisione del catalogo.

Nessun valore numerico indicato come esempio in questo documento deve essere implementato come regola definitiva finché non viene approvato esplicitamente.

## 14. Regola di processo

Le decisioni riportate come confermate costituiscono requisiti di progettazione. Gli esempi e i parametri ancora aperti non devono essere trasformati in regole implementate senza approvazione.

Prima di implementare il sistema, il modello dati e le regole di progressione devono essere coerenti con questo documento e con MOTORE_RPG.md.
