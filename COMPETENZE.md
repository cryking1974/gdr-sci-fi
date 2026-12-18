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

## 3. Competenze iniziali e competenze acquisite

La competenza scelta durante la creazione è **iniziale, ma non nativa**. "Iniziale" indica soltanto che il personaggio la possiede dall'inizio della partita. Non implica talento innato, superiorità o bonus speciale.

Le competenze potranno essere acquisite anche durante il gioco, attraverso meccanismi di progressione ancora da progettare.

### Decisione aggiornata

La precedente ipotesi secondo cui le competenze native dovessero essere più potenti di quelle acquisite è sospesa e non va implementata. Non consideriamo la competenza iniziale come una categoria nativa.

### Da definire

- Come si acquisiscono nuove competenze durante il gioco.
- Se esistano differenze meccaniche tra competenze possedute dall'inizio e competenze apprese successivamente.
- Come vengono gestiti livelli, addestramento e progressione.

Nessun bonus o vantaggio è attualmente associato alla provenienza iniziale.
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

## 6. Indipendenza dagli attributi

Le competenze sono **indipendenti dai sei attributi** del personaggio.

- Nessuna competenza possiede un attributo guida obbligatorio.
- I valori di Forza, Destrezza, Costituzione, Intelligenza, Saggezza e Carisma non determinano quali competenze vengono proposte.
- Gli attributi non assegnano bonus automatici alle competenze.
- Le competenze non vengono ordinate o filtrate in base ai valori degli attributi.

Nelle prove, la singola azione dichiara l'attributo pertinente; quando applicabile, la competenza contribuisce con il proprio bonus. La struttura concettuale approvata è d20 + modificatore dell'attributo pertinente + bonus della competenza pertinente, contro una difficoltà. Questo non crea un legame permanente tra competenza e attributo. Le formule numeriche e i valori restano da definire.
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

Un adattamento non deve cancellare o sovrascrivere la definizione originale, la provenienza iniziale/acquisita o i progressi permanenti. Una specializzazione appresa in un mondo non conferisce automaticamente una specializzazione diversa in un altro.

## 9. Catalogo controllato e strumenti editoriali

Il giocatore seleziona competenze e specializzazioni da cataloghi controllati; non crea liberamente voci arbitrarie nella scheda.

Gli autori possono configurare specializzazioni e applicazioni per le proprie ambientazioni entro la struttura supportata dal motore. La possibilità di introdurre nuove competenze universali deve restare governata dal catalogo centrale e dal processo editoriale, non da input libero durante il gioco.

## 10. Dati da prevedere nel modello tecnico

Il futuro modello dovrà poter rappresentare almeno:

- identificativo stabile della competenza;
- identificativo e definizione della competenza;
- provenienza: iniziale o acquisita;
- livello numerico;
- fascia descrittiva derivata o memorizzata secondo la futura scelta tecnica;
- specializzazioni possedute e relativa ambientazione;
- identificativi delle azioni;
- requisiti di competenza/livello/specializzazione delle azioni;
- eventuali parametri richiesti da una singola azione, senza associare stabilmente la competenza a un attributo;
- progressi persistenti e versione dello schema.

Gli identificativi tecnici non devono dipendere dalle etichette tradotte. Le traduzioni possono cambiare il testo mostrato senza modificare l'identità della competenza.

## 11. Migrazione dal prototipo esistente

L'interfaccia attuale consente di inserire abilità e competenze con testo libero. Tale funzione è esclusivamente uno strumento provvisorio di prototipazione e non rappresenta il sistema standard definitivo.

Le voci già presenti nei salvataggi non devono essere cancellate automaticamente. In una futura migrazione dovranno essere conservate come voci legacy da verificare o associare al catalogo, senza inventare equivalenze automatiche non giustificate.

## 12. Decisioni confermate e punti aperti

### Confermato

- Catalogo con nucleo universale e specializzazioni per ambientazione (opzione B).
- Competenze ottenibili sia alla creazione sia durante il gioco.
- La competenza scelta alla creazione è iniziale, ma non nativa; non le è attribuito alcun vantaggio speciale.
- Ogni competenza ha un livello numerico.
- Le fasce descrittive sono soltanto sceniche e non modificano le regole.
- Alcune azioni richiedono una competenza specifica e un livello minimo.
- Il catalogo selezionabile dal giocatore è controllato; niente inserimento libero di nuove competenze nella scheda.
- Le competenze e i progressi persistono tra ambientazioni secondo le regole di compatibilità già approvate.

### Da definire

- Elenco definitivo delle aree e delle competenze universali.
- Formula esatta del modificatore attributo e del bonus competenza nelle singole prove, senza legame strutturale competenza-attributo.
- Eventuali differenze tra competenze iniziali e acquisite, se necessarie.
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


## 14. Catalogo universale: stato della proposta

Il documento **`CATALOGO_COMPETENZE.md`** contiene una proposta editoriale v0.1 di 8 aree e 23 competenze universali, con identificativi tecnici proposti e specializzazioni esemplificative. Il catalogo è una base di lavoro per la revisione del Game Designer, non un elenco congelato.

La regola di indipendenza dagli attributi è invece confermata: nessuna competenza ha un attributo guida strutturale. Le associazioni agli attributi presenti in vecchie bozze o nei dati legacy non hanno valore meccanico e non devono essere reintrodotte. Le singole voci del catalogo e le specializzazioni restano modificabili fino all'approvazione editoriale.



## 15. Regole superate

Le precedenti ipotesi che collegavano le competenze agli attributi e consentivano la scelta di una o due competenze sono superate dalle decisioni più recenti riportate nella sezione 17. Non devono essere utilizzate per nuove implementazioni.

## 17. Scelta iniziale e presentazione nel prototipo

- Alla creazione il giocatore sceglie **esattamente una competenza**.
- Il catalogo non viene mostrato tutto insieme: le alternative restano nascoste finché il giocatore non seleziona un'area dal filtro.
- Se non è selezionata un'area, la sezione delle competenze resta vuota e invita a usare il filtro.
- Le voci mostrate dopo il filtro sono indicate esplicitamente come **alternative non native**. Non rappresentano talenti innati e non concedono bonus automatici.
- La scelta di una di queste alternative la rende la competenza posseduta dall'inizio della partita; nel modello viene registrata con provenienza "starting". "Non nativa" esclude un'origine innata, "iniziale" indica da quando il personaggio la possiede.
- Le competenze non sono collegate agli attributi. Il vecchio attributo guida eventualmente presente nei salvataggi è un dato legacy, conservato solo per compatibilità e ignorato dalle nuove regole.


## 18. Ruolo meccanico delle competenze nelle prove — decisione confermata

Le competenze hanno un ruolo misto:

- Una competenza può essere un requisito per accedere a un'azione o per tentarla a un determinato livello.
- Quando pertinente all'azione, il livello della competenza contribuisce anche a un bonus numerico alla prova.
- La competenza non possiede un attributo guida fisso e non è strutturalmente collegata a un attributo.
- È la singola azione a dichiarare l'attributo pertinente. La medesima competenza può quindi concorrere a prove basate su attributi diversi, in funzione dell'azione.
- La struttura concettuale è: d20 + modificatore dell'attributo dichiarato dalla singola azione + bonus della competenza pertinente, contro la difficoltà.

Restano da definire i livelli, la progressione, la formula del bonus competenza, il modificatore degli attributi e la scala delle difficoltà. Nessun valore numerico è approvato da questa decisione.


## Suggerimenti durante la creazione del personaggio

- Gli eventuali suggerimenti del tree competenze derivano esclusivamente dal background selezionato e dalla relativa ricompensa iniziale.
- Gli attributi non devono influenzare suggerimenti, filtri o ordinamento delle competenze.
- I suggerimenti non limitano la scelta: il giocatore può selezionare liberamente una competenza dal catalogo.
- L'associazione puntuale tra background, ricompense e competenze suggerite deve essere definita nel catalogo prima di essere presentata come funzionalità completa.
