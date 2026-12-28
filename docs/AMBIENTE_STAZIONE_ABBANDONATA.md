# Primo ambiente: stazione spaziale abbandonata

## Obiettivo

Realizzare il primo ambiente realmente esplorabile del progetto, sostituendo la mappa provvisoria fantasy della demo con una piccola sezione di una stazione spaziale dismessa.

Questa è la prima consegna della Fase 1 della roadmap. Non avvia ancora una campagna narrativa e non anticipa il sistema di combattimento.

## Specifiche tecniche iniziali

- Visuale: dall'alto.
- Movimento: a caselle, una casella per input.
- Direzioni: quattro (nord, sud, est, ovest), senza diagonali.
- Griglia: 20 colonne × 12 righe.
- Dimensione logica di una casella: 32 × 32 pixel.
- Collisioni: pareti, porte chiuse e arredi solidi bloccano il movimento.
- Input: frecce direzionali e WASD; mantenere i controlli touch già presenti.
- Esplorazione: il personaggio resta allineato alla griglia; nessuno scorrimento libero tra le caselle.

## Struttura della mappa

La prima area comprende:
1. un ingresso di servizio nella parte ovest;
2. un corridoio principale che attraversa la sezione;
3. una sala di controllo accessibile dal corridoio;
4. un locale tecnico laterale;
5. una porta automatica che conduce a un tratto ancora inaccessibile;
6. un terminale utilizzabile come prima interazione ambientale.

La geometria deve creare un percorso leggibile e almeno un breve ramo laterale da esplorare. Le stanze devono essere collegate da passaggi reali, non soltanto decorate.

## Elementi ambientali

- Pavimento metallico modulare.
- Pareti e angoli metallici.
- Porte automatiche.
- Pannelli e console.
- Arredi tecnici che fungono da ostacoli.
- Luci d'emergenza e segnaletica.
- Terminale interattivo.

## Comportamento delle interazioni

- Il personaggio non può attraversare pareti, arredi solidi o porte chiuse.
- Il terminale si attiva quando il personaggio è adiacente e il giocatore usa il comando interazione.
- La porta bloccata mostra un messaggio contestuale; non richiede ancora un sistema completo di chiavi o inventario.
- Le aree non esplorate possono restare nascoste nella minimappa, riutilizzando il comportamento già presente.

## Fuori ambito in questa consegna

- Combattimento e nemici.
- Missioni e trama completa.
- Inventario ed equipaggiamento definitivi.
- Progressione, statistiche e abilità.
- Salvataggi definitivi.

I menu e le funzioni già presenti nella demo vanno preservati, salvo incompatibilità dirette con la nuova mappa.

## Asset grafici

Il tileset sarà prodotto come immagine unica con celle da 32 × 32 pixel, griglia regolare e sfondo trasparente dove necessario. Gli elementi animati (porte e luci) potranno usare frame separati in una fase successiva. La grafica deve essere coerente, leggibile dall'alto e priva di testo incorporato nei tile, così le etichette potranno essere localizzate nell'interfaccia.

## Criteri di completamento

- Il personaggio si muove di una casella per input nelle quattro direzioni.
- Non attraversa pareti, porte chiuse o arredi.
- La mappa contiene ingresso, corridoio, sala di controllo, locale tecnico e porta bloccata.
- Il terminale è raggiungibile e attivabile da una casella adiacente.
- La minimappa riflette le caselle esplorate.
- La scena resta utilizzabile con tastiera e controlli touch.


## Zoom e adattamento agli schermi

- Zoom disponibili: 1x, 1,5x e 2x.
- Zoom predefinito all'apertura dell'ambiente: 1,5x, come compromesso iniziale tra leggibilità e porzione di mappa visibile.
- Il cambio di zoom modifica soltanto la scala visiva della mappa: non altera la griglia logica, le collisioni o il movimento a caselle.
- I pixel devono restare nitidi: usare una scala intera o un rendering pixel-perfect, evitando interpolazioni sfocate.
- La minimappa mantiene dimensioni e scala indipendenti dallo zoom principale.
- I controlli per cambiare zoom devono essere raggiungibili senza coprire il personaggio o le informazioni essenziali.
- Su smartphone, la scena deve adattarsi alla larghezza disponibile mantenendo visibili i controlli touch; lo zoom 1,5x è il valore iniziale.
- Il layout desktop deve continuare a funzionare senza ridurre inutilmente l'area di gioco.

## Fase 2: protagonista nel mondo

La seconda consegna collega il personaggio creato alla scena esplorabile, senza introdurre ancora statistiche operative o progressione.

- Il protagonista usa l'atlas grafico già presente nel progetto, senza sostituirlo con un segnaposto testuale.
- Le quattro righe dell'atlas rappresentano fronte, sinistra, destra e retro; le colonne rappresentano i fotogrammi.
- La direzione cambia in base all'ultimo comando di movimento, anche quando una collisione impedisce lo spostamento.
- Ogni spostamento valido resta di una sola casella e avvia una breve animazione di camminata.
- La posizione logica del protagonista coincide sempre con una singola cella della griglia; l'animazione è soltanto visiva e non altera collisioni o tempi di gioco.
- Il personaggio mantiene proporzioni e punto d'appoggio coerenti durante il cambio di direzione e l'animazione.
- Il nome del personaggio creato resta visibile nell'interfaccia e nell'accesso al menu personaggio.
- La minimappa continua a indicare la posizione corrente senza riprodurre l'animazione dello sprite.

### Criteri di completamento della fase 2

- Il personaggio creato è visibile sulla mappa con l'atlas del protagonista.
- Sono riconoscibili tutte e quattro le direzioni.
- Un movimento valido riproduce una breve sequenza di camminata nella direzione corretta.
- Un movimento bloccato non sposta il personaggio né incrementa il contatore dei passi.
- Tastiera e controlli touch producono lo stesso comportamento.
- Menu, salvataggi, minimappa, zoom e collisioni restano funzionanti.
- L'animazione rispetta la preferenza di movimento ridotto del dispositivo.


## Correzione animazione protagonista

La camminata usa la riga dell'atlas corrispondente alla direzione e scorre orizzontalmente le quattro colonne. La posizione verticale è mantenuta tramite una variabile CSS dedicata, così l'animazione orizzontale non interferisce con la selezione della direzione. Ogni spostamento valido riavvia una breve sequenza; a riposo il personaggio torna al primo fotogramma della direzione corrente. La struttura dell'atlas resta quella 4 × 4 già adottata e dovrà essere verificata visivamente sui fotogrammi originali.


## Avanzamento dei fotogrammi a caselle

Il protagonista non usa un'animazione temporizzata continua. Ogni movimento valido di una casella avanza di un fotogramma nella riga dell'atlas relativa alla direzione corrente; i movimenti bloccati non cambiano fotogramma. Da fermo resta visibile l'ultimo fotogramma selezionato.


## Collegamento della scheda personaggio alla scena

La scena di gioco riceve il modello completo `Character` selezionato nell'archivio, non una copia ridotta contenente soltanto il nome.

Nel menu personaggio sovrapposto alla scena vengono mostrati i dati già presenti nella scheda:
- nome, sesso e genere quando disponibili;
- background e ricompensa iniziale;
- i sei attributi con i rispettivi valori;
- competenze possedute, con livello e bonus registrati quando presenti.

Questa visualizzazione è informativa: non modifica attributi, competenze, movimento, collisioni o prove. I dati restano quelli salvati nell'archivio locale. Non vengono introdotti equipaggiamento reale, progressione o nuove regole.


## Fase 3: prima interazione a scelta multipla

Il terminale di servizio diventa la prima interazione dialogica strutturata:
- all'apertura presenta due argomenti selezionabili: leggere il registro di manutenzione oppure analizzare l'interblocco della porta est;
- la scelta mostra una risposta contestuale distinta;
- la scelta effettuata resta registrata nel salvataggio locale e nel quicksave;
- i salvataggi precedenti, privi del nuovo campo, continuano a essere caricabili;
- la scelta non ripristina l'alimentazione e non sblocca la porta: per ora fornisce informazioni, senza introdurre sistemi non ancora implementati.

Questa consegna costituisce il primo esempio di dialogo a scelta multipla. Non introduce ancora PNG, missioni o conseguenze permanenti.


## Conseguenza contestuale dell'analisi del terminale

La scelta di analizzare l'interblocco viene riconosciuta quando il protagonista si avvicina alla porta est:
- se l'interblocco non è stato consultato, la porta mostra il messaggio generico di blocco;
- se è stato consultato, la porta restituisce una descrizione coerente con i dati letti al terminale;
- la porta resta chiusa in entrambi i casi: la consultazione non equivale a una riparazione e non concede accesso.

La conseguenza è informativa e dipende dallo stato già registrato nel salvataggio.


## Direzione architetturale: interazioni modulari

Le interazioni non devono essere implementate come eccezioni specifiche della stazione Helix-9. Il motore introduce un modello generico in cui il contenuto dichiara:

- un identificativo dell'interazione e del bersaglio;
- le azioni selezionabili e le relative risposte;
- le condizioni richieste per rendere disponibile un'azione;
- gli effetti che aggiornano lo stato narrativo della singola partita.

Il motore valuta le condizioni ed esegue gli effetti senza conoscere il significato narrativo di terminali, porte, pannelli, personaggi o missioni. I moduli di scenario forniscono definizioni e testi propri. Lo stato modificato appartiene alla singola Run e può essere salvato insieme allo stato del mondo.

La prima API supporta condizioni di uguaglianza e presenza di una chiave, oltre agli effetti di impostazione e rimozione di valori. Non introduce ancora un editor visuale, un linguaggio di scripting, un sistema completo di quest o effetti arbitrari. Queste estensioni richiederanno specifiche e test separati.

La stazione Helix-9 resta un caso di prova: l'analisi del terminale può impostare uno stato e un'interazione successiva può leggerlo per produrre una risposta diversa. La stessa API è utilizzabile da contenuti di altri generi e ambientazioni.


## Integrazione del motore di interazione nella demo

La demo Helix-9 utilizza ora l'API comune del motore per le due interazioni già presenti:

- le scelte del terminale sono azioni dichiarate in una InteractionDefinition e registrano la scelta nello stato della Run;
- la porta est valuta le condizioni sullo stato e seleziona la risposta disponibile, senza contenere una propria catena di if legata alla scelta del terminale;
- lo stato delle interazioni viene incluso nei salvataggi e nei quicksave;
- i salvataggi precedenti, che non contengono il nuovo oggetto worldState, vengono recuperati traducendo il vecchio campo terminalChoice nel corrispondente stato.

La porta resta sigillata in ogni caso. La modifica dimostra il collegamento tra contenuto, motore e stato persistente, senza aggiungere una riparazione o nuove regole di gioco.

## Ispezione del rack tecnico

Il rack tecnico già presente nella sala inferiore della mappa è il secondo bersaglio dell'API modulare delle interazioni:
- il giocatore può interagirvi quando si trova su una casella adiacente;
- alla prima ispezione riceve informazioni sui moduli di distribuzione danneggiati e sul collegamento al quadro di alimentazione;
- le ispezioni successive restituiscono una risposta coerente con lo stato già registrato;
- lo stato `rack-inspected` viene conservato nei salvataggi e nei quicksave attraverso `worldState`.

L'ispezione non ripara il rack, non fornisce oggetti e non modifica l'accessibilità della porta est. Il rack resta un ostacolo solido.


## Stati delle porte e comando del terminale

Le porte distinguono lo stato logico dallo sprite mostrato. La porta est della demo parte chiusa e blocca il movimento. Il giocatore deve raggiungere il terminale, selezionare «Analizza il blocco della porta est» e poi «Invia comando di apertura alla porta est». Il motore registra `east-door-open` nello stato persistente della Run; la mappa mostra lo sprite aperto, la minimappa segnala il passaggio disponibile e il personaggio può attraversare la casella della porta. Il flag viene incluso in `worldState`, quindi resta valido dopo salvataggio e caricamento.

La prima implementazione usa due stati visivi per questa porta: chiusa e aperta. Il tileset `app/public/assets/helix-doors.svg` contiene quattro celle: chiusa, apertura intermedia, aperta e chiusa con blocco di sicurezza. La demo usa al momento la cella chiusa e quella aperta. Le porte automatiche e le porte con chiave/congegno saranno collegate allo stesso modello di stato in estensioni successive; non sono ancora implementate come categorie generiche.
