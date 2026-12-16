# Creazione guidata del personaggio — release 0.9.1

> Specifica funzionale per la revisione della schermata iniziale e del flusso di creazione personaggio.
>
> Stato: struttura a passaggi e campi richiesti confermati dal Game Designer. La distribuzione delle abilità è definita nei suoi parametri base. Effetti numerici dei background e regole definitive delle competenze native restano da progettare.

## 1. Obiettivo

La gestione dell'archivio personaggi esistente resta il punto di ingresso. La revisione riguarda soprattutto il flusso di creazione: deve essere guidato, leggibile e suddiviso in passaggi visivamente distinti.

Ogni passaggio deve usare pannelli o riquadri grandi, con titoli e istruzioni evidenti. Il giocatore deve capire subito cosa sta compilando e cosa gli manca per proseguire.

La versione mostrata nell'intestazione della pagina viene aggiornata da **0.8** a **0.9.1**.

## 2. Struttura del flusso

La creazione è suddivisa nei seguenti passaggi:

1. Identità e background.
2. Abilità.
3. Competenze.
4. Riepilogo della scheda personaggio.

Non si avvia ancora una partita: il flusso termina mostrando la scheda appena creata, che sarà oggetto di una revisione successiva.

Tutti i campi obbligatori di ciascun passaggio devono essere compilati prima di poter proseguire. Il giocatore può tornare ai passaggi precedenti senza perdere i dati già inseriti.

## 3. Passaggio 1 — Identità e background

Il primo passaggio raccoglie:

- **Nome:** campo di testo obbligatorio.
- **Sesso:** campo obbligatorio. Il sesso non applica modifiche alle abilità o alle altre statistiche.
- **Background:** scelta obbligatoria tra le seguenti opzioni:
  - Famiglia ricca
  - Istruzione clericale
  - Vagabondo
  - Studioso
  - Orfano

Il background deve poter influire sul personaggio. Gli effetti concreti non sono ancora definiti e saranno progettati successivamente, anche in relazione all'Atlante. In questa fase si registra la scelta, senza inventare bonus o penalità.

Il pulsante per passare alla fase successiva resta disabilitato finché nome, sesso e background non sono stati compilati.

## 4. Passaggio 2 — Abilità

I sei valori numerici di base vengono chiamati definitivamente **Abilità**:

- Forza
- Destrezza
- Costituzione
- Intelligenza
- Saggezza
- Carisma

La schermata presenta le sei abilità in riquadri grandi e uniformi, con controlli chiari per assegnare i punti.

Tutti i punti disponibili devono essere distribuiti prima di proseguire. Non è possibile lasciare punti inutilizzati o superare il budget.

### Budget e distribuzione delle abilità

Ogni abilità parte da un valore di riferimento pari a **7**. Il giocatore dispone di **22 punti aggiuntivi**, per un totale di **64 punti** da distribuire sulle sei abilità (6 × 7 punti di base, più 22).

La distribuzione è libera entro questi limiti:
- valore minimo: **1**;
- valore massimo: **18**;
- totale dei sei valori: **64**.

Il sistema deve consentire di abbassare un'abilità sotto il valore iniziale di 7: i punti liberati rientrano nel budget e possono essere assegnati ad altre abilità. In questo modo sono possibili sia personaggi equilibrati sia personaggi specializzati, senza impedire valori bassi quando il giocatore desidera concentrare le risorse altrove.

Esempio equilibrato e versatile: **12, 12, 12, 12, 8, 8**. La somma è 64 e consente di avere quattro abilità a 12.

### Modificatori delle abilità

| Valore | Modificatore |
|---:|---:|
| 18 | +6 |
| 17 | +5 |
| 16 | +4 |
| 15 | +3 |
| 14 | +2 |
| 13 | +1 |
| 12–7 | 0 |
| 6 | -1 |
| 5 | -2 |
| 4 | -3 |
| 3 | -4 |
| 2 | -5 |
| 1 | -6 |
| 0 | Non consentito |

Ogni punto sopra 12 aumenta il modificatore di +1. Ogni punto sotto 7 applica una penalità aggiuntiva di -1. Tra 7 e 12 compresi non si applicano modificatori.

La schermata deve mostrare chiaramente:
- punti ancora disponibili e punti già assegnati;
- valore corrente di ogni abilità;
- modificatore aggiornato in tempo reale;
- minimo 1 e massimo 18 per ogni abilità.

Il passaggio successivo è disponibile solo quando il totale dei sei valori è esattamente 64.

## 5. Passaggio 3 — Competenze

Il giocatore sceglie **una sola competenza iniziale**. Le abilità più sviluppate generano un insieme di competenze suggerite come native; il background può aggiungere o modificare queste proposte. Abilità e background orientano i suggerimenti, ma non impongono la scelta: la decisione finale appartiene sempre al giocatore.

### 5.1 Competenze consigliate e native

Le competenze suggerite dal profilo vengono presentate come **native** e mostrate in riquadri selezionabili. I suggerimenti derivano dalle abilità più sviluppate e possono essere aggiunti o modificati dal background.

Il giocatore può scegliere liberamente una delle competenze native suggerite. La scelta non è automatica e non viene imposta né dalle abilità né dal background.

Le competenze native partono con livello e valore/bonus iniziali superiori rispetto alle competenze non suggerite. I valori numerici esatti restano da definire.

### 5.2 Altre competenze per area

Il giocatore può ignorare completamente i suggerimenti e scegliere una competenza alternativa da **qualsiasi area dell'intero catalogo**, senza limitazioni imposte dalle abilità o dal background.

Non utilizzare un menu a tendina. La navigazione del catalogo avviene tramite pulsanti/riquadri per le diverse aree di competenza.

- Inizialmente sono visibili i pulsanti delle aree.
- Selezionando un'area, vengono mostrate le competenze appartenenti a quell'area.
- Il giocatore può selezionare una competenza tra quelle mostrate.
- Deve essere possibile cambiare area senza perdere la selezione corrente.

La competenza alternativa scelta liberamente parte con livello e valore/bonus iniziali inferiori rispetto a una competenza nativa. La scelta resta comunque valida: il malus rappresenta il minore addestramento iniziale, non un divieto. I valori numerici esatti restano da definire.

### 5.3 Validazione

La creazione richiede esattamente **una competenza iniziale**. Il giocatore può selezionare una competenza nativa tra quelle suggerite oppure una competenza alternativa da qualsiasi area del catalogo. La validazione impedisce di proseguire senza una scelta o con più di una competenza selezionata.

## 6. Passaggio 4 — Scheda personaggio

Dopo aver completato i passaggi precedenti, viene creata e mostrata la scheda personaggio.

La scheda deve riportare almeno i dati raccolti durante la creazione:
- nome;
- sesso;
- background;
- sei abilità;
- l'unica competenza iniziale selezionata, indicando se è nativa o alternativa.

Questa fase mostra il risultato della creazione. La revisione più ampia della scheda e l'avvio della partita sono fuori dallo scopo di questa release.

## 7. Requisiti di interfaccia e comportamento

- Conservare la gestione dell'archivio personaggi esistente.
- Organizzare la creazione in passaggi numerati e chiaramente separati.
- Usare riquadri grandi e ben distinguibili per le scelte principali.
- Rendere evidente il progresso del flusso.
- Rendere visibili i motivi per cui non è ancora possibile proseguire.
- Non consentire di saltare campi obbligatori.
- Conservare i dati quando si torna a un passaggio precedente.
- Usare pulsanti per le aree del catalogo competenze, non un menu a tendina.
- Aggiornare l'etichetta della versione nell'intestazione a **0.9.1**.

## 8. Fuori ambito per questa fase

Non rientrano in questo incremento:
- definizione completa degli effetti meccanici dei background;
- integrazione degli effetti dei background con l'Atlante;
- bilanciamento ulteriore dei modificatori e playtest della distribuzione delle abilità;
- formula definitiva che associa valori delle abilità alle competenze suggerite;
- formule e valori definitivi di livello e bonus delle competenze native e non native;
- revisione completa della scheda personaggio dopo la creazione;
- avvio della partita dal termine della creazione.

## 9. Decisioni confermate e punti aperti

### Confermato

- L'archivio e la gestione dei personaggi esistenti restano.
- La creazione diventa un percorso a passaggi con riquadri grandi e ben leggibili.
- Il primo passaggio richiede nome, sesso e background.
- Il sesso non modifica le statistiche.
- I background iniziali sono Famiglia ricca, Istruzione clericale, Vagabondo, Studioso e Orfano.
- Il background avrà effetti, ma saranno definiti in seguito anche in relazione all'Atlante.
- I sei valori di base si chiamano definitivamente **Abilità**: Forza, Destrezza, Costituzione, Intelligenza, Saggezza e Carisma.
- Ogni abilità parte da 7; il totale da distribuire è 64 punti, con minimo 1 e massimo 18 per abilità.
- Il giocatore può abbassare un'abilità sotto 7 e riallocare i punti liberati.
- I modificatori sono progressivi: da 13 a 18 vanno da +1 a +6; da 6 a 1 vanno da -1 a -6; da 7 a 12 sono pari a 0.
- Tutti i punti delle abilità devono essere distribuiti per proseguire.
- Il giocatore sceglie una sola competenza iniziale.
- Le abilità più sviluppate generano i suggerimenti di competenze native; il background può aggiungere o modificare tali suggerimenti.
- Abilità e background suggeriscono, ma non impongono la competenza scelta.
- Il giocatore può scegliere una competenza alternativa da qualsiasi area del catalogo, senza restrizioni legate ad abilità o background.
- La competenza nativa ha valori iniziali superiori; quella alternativa parte con livello e bonus inferiori.
- Le aree del catalogo sono consultabili tramite pulsanti, non tramite menu a tendina.
- Completate le scelte, viene mostrata la scheda personaggio; la revisione della scheda si farà in seguito.
- La versione visualizzata viene aggiornata a 0.9.1.

### Da definire prima o durante l'implementazione

- Verificare tramite playtest il bilanciamento del budget di 64 punti e della scala dei modificatori.
- Formula precisa che genera le competenze native suggerite a partire dalle abilità e modalità con cui il background aggiunge o modifica i suggerimenti.
- Valori iniziali e differenze meccaniche esatte tra native e non native.
- Opzioni disponibili nel campo sesso, mantenendolo obbligatorio e privo di modificatori.
- Effetti concreti dei cinque background.

## 10. Regola di processo

Questa specifica documenta il flusso desiderato. I punti indicati come aperti non devono essere trasformati in regole definitive senza conferma del Game Designer.

Prima di intervenire sul codice, verificare che i parametri della creazione esistenti nel motore siano coerenti con le decisioni aggiornate. Le modifiche al codice dovranno essere realizzate dopo l'approvazione di questa specifica e in un incremento separato e verificabile.
