# Competenze, specializzazioni e azioni

> Documento di progettazione del sistema di competenze. Registra le decisioni confermate dal Game Designer e separa da esse le proposte e i parametri ancora da definire.
>
> Stato: modello concettuale approvato nei principi. Catalogo, progressione numerica e formule non ancora definiti. Nessuna regola numerica contenuta negli esempi è da considerare approvata.

## 1. Obiettivo

Il motore deve offrire un sistema standard di competenze, condiviso tra i generi e le ambientazioni del progetto. Il giocatore non deve creare liberamente competenze scrivendo nomi arbitrari nella scheda.

Il sistema deve mantenere una struttura riconoscibile e stabile, consentendo ai singoli capitoli di adattare specializzazioni, strumenti e applicazioni al proprio mondo narrativo.

## 2. Architettura del catalogo

La direzione scelta è **nucleo universale con specializzazioni per ambientazione**.

La struttura concettuale è:

1. **Area di competenza:** raggruppamento ampio e universale, per esempio combattimento, esplorazione, conoscenza o interazione.
2. **Competenza:** capacità universale identificata dal motore, per esempio combattimento a distanza, percezione, furtività o medicina.
3. **Specializzazione:** declinazione della competenza nel contesto di un genere o di un'ambientazione, per esempio archi, armi da fuoco o armi energetiche.
4. **Applicazione/azione:** operazione concreta prevista dalle regole del capitolo, con eventuali requisiti e risultati.

Le aree e le competenze costituiscono il nucleo comune. Le specializzazioni sono definite in relazione all'ambientazione. Le applicazioni sono contenuti/regole del capitolo e non devono richiedere eccezioni ad hoc nel codice centrale.

### Esempio illustrativo: combattimento a distanza

| Livello | Fantasy | Western | Fantascienza |
|---|---|---|---|
| Area | Combattimento | Combattimento | Combattimento |
| Competenza universale | Combattimento a distanza | Combattimento a distanza | Combattimento a distanza |
| Specializzazione | Archi | Armi da fuoco | Armi energetiche |
| Applicazioni | Tiro mirato, tiro rapido | Tiro mirato, tiro dalla copertura | Tiro mirato, fuoco controllato |

L'esempio descrive la struttura, non un catalogo approvato né regole di combattimento definitive.

## 3. Competenze native e acquisite

Una competenza può essere ottenuta in due modi:

- **Nativa:** deriva dalla creazione del personaggio. A parità di condizioni deve essere più potente della corrispondente competenza acquisita.
- **Acquisita:** viene ottenuta durante il gioco, per esempio tramite esperienza o addestramento. Deve rimanere meno potente della corrispondente competenza nativa.

L'origine della competenza è quindi un dato persistente del personaggio e non una semplice etichetta descrittiva.

### Decisione confermata

La competenza nativa deve avere un vantaggio effettivo rispetto a quella acquisita, anche quando il livello numerico visualizzato è uguale.

### Da definire

Non è ancora deciso come rappresentare tecnicamente tale vantaggio. Restano aperte le alternative tra progressioni differenti, bonus di efficacia o altro modello. Non sono approvati moltiplicatori, bonus fissi, tetti o formule.

## 4. Livello numerico e fascia descrittiva

Ogni competenza possiede un **livello numerico**, utilizzato dalle regole per verificare requisiti e determinare gli effetti.

Può inoltre avere una **fascia descrittiva** (per esempio principiante, praticante, esperto, specialista, maestro).

La fascia descrittiva è esclusivamente scenica e comunicativa: non produce autonomamente bonus, malus, modificatori o requisiti. Il suo rapporto con gli intervalli numerici resta da definire.

Non è ancora approvato un livello minimo, massimo, un valore iniziale o una curva di progressione.

## 5. Requisiti delle azioni

Un'azione può richiedere:

- il possesso di una specifica competenza;
- un livello minimo della competenza;
- eventualmente una specializzazione;
- eventuali ulteriori condizioni stabilite dal capitolo.

Il motore deve poter verificare i requisiti prima di consentire l'azione.

Esempi forniti dal Game Designer, puramente illustrativi:

- **Scassinare livello 5:** consente di aprire serrature fino al livello di difficoltà 5.
- **Colpo preciso livello 5:** può attribuire un effetto aggiuntivo, nell'esempio +5 punti danno.

Questi esempi chiariscono che livello della competenza, soglia dell'azione ed effetto prodotto sono dati distinti. I numeri e gli effetti citati non sono regole approvate.

Non tutte le azioni richiedono necessariamente una specializzazione. Alcune azioni possono pretendere una competenza e un determinato grado/livello. Il requisito è definito per singola azione.

## 6. Attributi

Le competenze restano collegate al modello dei sei attributi universali già approvati:

- Forza
- Destrezza
- Costituzione
- Intelligenza
- Saggezza
- Carisma

Ogni competenza potrà indicare un attributo principale di riferimento. Le associazioni proposte in precedenza sono esempi e non un elenco definitivo.

È ancora da definire se e come una singola azione possa usare un attributo differente da quello normalmente associato alla competenza, nonché le formule di risoluzione delle prove.

## 7. Separazione tra competenza, specializzazione, azione ed equipaggiamento

- La **competenza** rappresenta una capacità del personaggio.
- La **specializzazione** precisa un ambito della competenza nel mondo di gioco.
- L'**azione** è ciò che il personaggio tenta di fare e dichiara requisiti ed effetti.
- L'**equipaggiamento** è costituito dagli strumenti posseduti o utilizzati.

Possedere un oggetto o un'arma non attribuisce automaticamente la competenza necessaria a utilizzarlo efficacemente.

## 8. Continuità tra ambientazioni

Le competenze e i relativi progressi restano nella scheda permanente quando il personaggio cambia ambientazione.

Si applica la decisione già registrata nel documento del motore sulla compatibilità contestuale delle capacità:

- disponibile;
- adattata;
- non disponibile.

Un adattamento non deve cancellare o sovrascrivere la definizione originale, l'origine nativa/acquisita o i progressi permanenti. Una specializzazione appresa in un mondo non conferisce automaticamente una specializzazione diversa in un altro.

## 9. Catalogo controllato e strumenti editoriali

Il giocatore seleziona competenze e specializzazioni da cataloghi controllati; non crea liberamente voci arbitrarie nella scheda.

Gli autori possono configurare specializzazioni e applicazioni per le proprie ambientazioni entro la struttura supportata dal motore. La possibilità di introdurre nuove competenze universali deve restare governata dal catalogo centrale e dal processo editoriale, non da input libero durante il gioco.

## 10. Dati da prevedere nel modello tecnico

Il futuro modello dovrà poter rappresentare almeno:

- identificativo stabile della competenza;
- identificativo e definizione della competenza;
- origine: nativa o acquisita;
- livello numerico;
- fascia descrittiva derivata o memorizzata secondo la futura scelta tecnica;
- specializzazioni possedute e relativa ambientazione;
- identificativi delle azioni;
- requisiti di competenza/livello/specializzazione delle azioni;
- attributo di riferimento;
- progressi persistenti e versione dello schema.

Gli identificativi tecnici non devono dipendere dalle etichette tradotte. Le traduzioni possono cambiare il testo mostrato senza modificare l'identità della competenza.

## 11. Migrazione dal prototipo esistente

L'interfaccia attuale consente di inserire abilità e competenze con testo libero. Tale funzione è esclusivamente uno strumento provvisorio di prototipazione e non rappresenta il sistema standard definitivo.

Le voci già presenti nei salvataggi non devono essere cancellate automaticamente. In una futura migrazione dovranno essere conservate come voci legacy da verificare o associare al catalogo, senza inventare equivalenze automatiche non giustificate.

## 12. Decisioni confermate e punti aperti

### Confermato

- Catalogo con nucleo universale e specializzazioni per ambientazione (opzione B).
- Competenze ottenibili sia alla creazione sia durante il gioco.
- Le competenze native sono più potenti delle competenze acquisite.
- Ogni competenza ha un livello numerico.
- Le fasce descrittive sono soltanto sceniche e non modificano le regole.
- Alcune azioni richiedono una competenza specifica e un livello minimo.
- Il catalogo selezionabile dal giocatore è controllato; niente inserimento libero di nuove competenze nella scheda.
- Le competenze e i progressi persistono tra ambientazioni secondo le regole di compatibilità già approvate.

### Da definire

- Elenco definitivo delle aree e delle competenze universali.
- Attributo di riferimento per ciascuna competenza.
- Metodo tecnico con cui le competenze native risultano più potenti.
- Livello iniziale, livelli minimi/massimi e progressione.
- Intervalli delle fasce descrittive.
- Metodo di acquisizione, costi, addestramento e avanzamento.
- Regole per acquisire e sviluppare specializzazioni.
- Requisiti e struttura delle azioni.
- Formule di prova, difficoltà, successo e fallimento.
- Interazione con equipaggiamento e condizioni.
- Strumenti editoriali e processo di revisione del catalogo.

Nessun valore numerico presente negli esempi è da considerare approvato.

## 13. Regola di processo

Le decisioni confermate dal Game Designer sono requisiti. Le proposte tecniche e gli esempi restano tali finché non vengono approvati. Prima di implementare il sistema, il modello dati e le regole di progressione devono essere coerenti con questo documento e con `MOTORE_RPG.md`.


## 14. Prima proposta di catalogo universale

È stato aggiunto il documento **`CATALOGO_COMPETENZE.md`**, che contiene una prima proposta editoriale di 8 aree e 23 competenze universali, con identificativi tecnici proposti, attributi di riferimento e specializzazioni esemplificative.

Questa proposta rende concreto il modello e costituisce la base per la revisione del Game Designer. **Le singole aree, competenze, associazioni agli attributi e specializzazioni non sono ancora approvate.** Non implementare il catalogo prima della revisione.



## 15. Suggerimenti in base agli attributi — decisione confermata

- Durante la creazione e nella scheda, il sistema mette in evidenza le competenze associate ai due attributi con il punteggio più alto.
- Durante la distribuzione dei punti, i suggerimenti si aggiornano dinamicamente.
- Il giocatore può selezionare le competenze iniziali prima di creare il personaggio.
- Ordina prima le competenze dell'attributo con valore maggiore.
- In caso di parità al secondo posto include tutti gli attributi a pari valore.
- Tutte le altre competenze restano consultabili e selezionabili.
- Il giocatore decide quali competenze acquisire; gli attributi non assegnano competenze automaticamente.
- L'attributo di riferimento viene compilato automaticamente dal catalogo.
- Le competenze già presenti non vengono proposte nuovamente.

La regola è approvata per il prototipo. Non introduce livelli, bonus o formule di prova. Il catalogo resta una base v0.1 aperta a revisioni e ampliamenti.


## 16. Limite delle competenze iniziali — decisione confermata

Alla creazione il personaggio sceglie **almeno una e al massimo due competenze** dal catalogo controllato. La selezione è volontaria: i suggerimenti basati sugli attributi non assegnano competenze automaticamente.

Le altre competenze non possono essere aggiunte liberamente dalla scheda dopo la creazione. Saranno sviluppate attraverso le regole di progressione e i passaggi di livello, ancora da progettare. Il motore applica il limite di 1-2 competenze nella funzione di creazione iniziale; le vecchie schede importate e i personaggi esistenti non vengono cancellati.
