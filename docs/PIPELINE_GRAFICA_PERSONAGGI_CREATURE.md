# Pipeline grafica per personaggi, creature e asset

## Scopo

Questa procedura definisce un metodo ripetibile per produrre, preparare, verificare e integrare gli elementi grafici del gioco: protagonisti, PNG, creature, nemici, oggetti, ambienti, effetti e interfaccia.

La pipeline nasce da un esperimento riuscito con un protagonista fantasy in pixel art. Non significa che ogni tipo di asset sia già stato validato: le parti sperimentate e quelle ancora da sviluppare sono indicate separatamente.

## Principi

- **Coerenza visiva:** ogni asset deve appartenere a una direzione artistica definita per lo scenario.
- **Riutilizzabilità:** conservare prompt, immagini originali, file elaborati e metadati, non soltanto il PNG finale.
- **Separazione:** generazione artistica, preparazione tecnica e integrazione nel gioco sono fasi distinte.
- **Verifica prima dell'integrazione:** un'immagine generata non è automaticamente uno sprite sheet utilizzabile.
- **Nessuna modifica silenziosa al gioco:** gli asset si provano in un laboratorio isolato prima di inserirli nella demo o nel motore.
- **Accessibilità e prestazioni:** dimensioni, trasparenza, peso e resa su schermi diversi devono essere controllati.

## Pipeline sperimentata

### 1. Definire la scheda dell'asset

Prima di generare, descrivere:
- identificativo e nome;
- categoria: protagonista, PNG, creatura, nemico, oggetto, ambiente, effetto o elemento UI;
- scenario e direzione artistica;
- proporzioni e dimensione-obiettivo;
- viste necessarie;
- animazioni necessarie;
- palette e caratteristiche che devono restare riconoscibili;
- sfondo richiesto: trasparente per sprite e oggetti isolati, coerente con la scena per fondali e illustrazioni.

Per personaggi e creature, definire anche i tratti invarianti: silhouette, colori, equipaggiamento, anatomia, accessori e dettagli distintivi.

### 2. Generare il riferimento artistico

Usare ImageGen per creare:
- un concept singolo per definire l'aspetto;
- oppure una tavola con pose, direzioni e sequenze quando serve esplorare più stati.

Il prompt deve specificare soggetto, stile, inquadratura, direzione, numero di pose, coerenza tra fotogrammi, sfondo e assenza di elementi estranei.

La tavola illustrativa serve a valutare il design. Titoli, riquadri, didascalie, griglie decorative e fotogrammi irregolari la rendono inadatta all'uso diretto come atlas.

**Regola:** approvare prima l'identità visiva del soggetto; solo dopo produrre o rifinire le sequenze tecniche.

### 3. Produrre uno sprite sheet tecnico

Per un personaggio animato, chiedere una griglia regolare:
- righe assegnate alle direzioni;
- colonne assegnate ai fotogrammi;
- stesso ingombro per ogni cella;
- soggetto interamente dentro la cella;
- allineamento coerente del punto d'appoggio;
- nessun testo, bordo, numero o decorazione;
- sfondo trasparente, quando supportato.

La griglia 4 × 4 del primo esperimento rappresenta quattro direzioni e quattro pose per direzione. È un formato di prova, non una regola universale: numero di direzioni e fotogrammi dipende dal gioco e dall'animazione.

Non presumere che le pose generate formino un ciclo fluido. Controllare continuità, alternanza dei passi, orientamento, silhouette e stabilità dei dettagli.

### 4. Elaborare l'immagine

Quando il file generato è disponibile nel runtime:
1. aprire e ispezionare l'immagine originale;
2. verificare dimensioni, canali e sfondo;
3. individuare le celle della griglia;
4. ritagliare i singoli fotogrammi;
5. rimuovere lo sfondo solo se necessario, evitando di cancellare pixel del soggetto;
6. normalizzare dimensioni e allineamento;
7. esportare un atlas PNG RGBA e, se utile, i fotogrammi singoli;
8. produrre un'anteprima su sfondo chiaro e scuro.

Nel primo esperimento è stato possibile ottenere un atlas PNG RGBA da 768 × 1152 pixel con 16 celle, partendo da una tavola 4 × 4. Il risultato ha dimostrato la fattibilità dell'estrazione e della trasparenza, ma non una qualità definitiva dei cicli di camminata.

Se il file generato non è accessibile direttamente agli strumenti di elaborazione, non fingere di averlo ritagliato o ottimizzato: occorre trasferirlo in un percorso accessibile oppure usare un passaggio alternativo verificabile.

### 5. Verificare con un laboratorio isolato

Prima di integrare nel gioco, creare un visualizzatore temporaneo che consenta di:
- selezionare la direzione;
- riprodurre e mettere in pausa l'animazione;
- regolare la velocità;
- avanzare fotogramma per fotogramma;
- osservare ogni cella separatamente;
- controllare la trasparenza e l'allineamento.

Il primo Sprite Viewer autonomo ha dimostrato la possibilità di visualizzare l'atlas e controllare direzione, fotogramma e velocità. È un banco di prova, non ancora un sistema di animazione integrato nel gioco.

### 6. Integrare nel progetto

Dopo la verifica:
- collocare l'asset in una cartella coerente con categoria e scenario;
- mantenere un identificativo stabile;
- associare metadati che descrivano dimensioni, righe, colonne, direzioni, animazioni, velocità e punto d'appoggio;
- usare un componente riutilizzabile per il rendering;
- separare i dati dell'asset dalla logica del personaggio o della creatura;
- controllare build, test e resa responsive;
- mantenere un fallback se un asset manca o non viene caricato.

L'animazione non deve dipendere da un singolo personaggio codificato nell'interfaccia: protagonista, PNG e creature devono poter usare lo stesso sistema quando condividono il formato.

## Organizzazione degli asset

Struttura suggerita, da adottare gradualmente:

```text
app/public/assets/
  characters/
    hero/
      concept/
      atlas/
      frames/
      metadata/
    npcs/
    creatures/
    enemies/
  environments/
    <setting-id>/
      backgrounds/
      tiles/
      props/
  effects/
  items/
  ui/
```

Conservare, quando possibile:
- immagine originale generata;
- prompt e versione del prompt;
- atlas elaborato;
- fotogrammi separati, se utili;
- anteprima;
- metadati tecnici;
- note di verifica e versione.

Non sovrascrivere il concept originale con l'output ritagliato. I file sorgente permettono di rifare l'elaborazione senza perdere il riferimento artistico.

## Formati e tipi di asset

| Tipo | Formato di lavoro consigliato | Uso |
|---|---|---|
| Sprite sheet e personaggi con trasparenza | PNG RGBA | Atlas e fotogrammi |
| Illustrazioni e fondali statici | PNG o WebP | Ritratti, scene e sfondi |
| Icone e grafica vettoriale | SVG | UI e forme scalabili |
| Texture e superfici ripetibili | PNG o WebP | Pareti, pavimenti, materiali |
| Definizioni di animazione | JSON | Griglia, frame, direzioni, tempi e ancoraggi |
| Audio ed effetti sonori | WAV per sorgenti, formato compresso per distribuzione | Suoni e ambientazione |

Questa tabella è una convenzione tecnica proposta, non una lista di formati già tutti sperimentati nel progetto. La scelta finale dovrà considerare dimensioni, qualità, compatibilità e caricamento.

## Metadati di animazione

Ogni atlas dovrebbe avere una definizione esplicita, senza dedurre la struttura dal nome del file. Esempio concettuale:

```json
{
  "id": "hero-adventurer",
  "image": "hero-atlas.png",
  "frameWidth": 48,
  "frameHeight": 48,
  "columns": 4,
  "rows": 4,
  "directions": ["south", "west", "east", "north"],
  "animations": {
    "walk": {
      "frames": [0, 1, 2, 3],
      "fps": 5
    }
  },
  "anchor": "feet-center"
}
```

I valori sono illustrativi. Prima di adottare questo schema come contratto del motore occorre confermare dimensioni effettive, convenzione delle direzioni, ordinamento dei frame e gestione delle animazioni.

## Controlli di qualità

Un asset è pronto per l'integrazione solo quando:
- il soggetto è riconoscibile e coerente in tutte le pose;
- le celle hanno dimensioni uniformi;
- il punto d'appoggio non salta tra fotogrammi;
- la trasparenza non presenta aloni o pixel mancanti;
- i bordi non contengono elementi appartenenti alle celle vicine;
- l'animazione è leggibile alla velocità prevista;
- il file ha dimensioni e peso ragionevoli;
- il rendering è corretto su sfondi chiari e scuri;
- l'asset non causa scroll o overflow dell'interfaccia;
- build e test dell'applicazione sono superati.

Per creature con anatomia, numero di arti o silhouette differenti, non riutilizzare automaticamente la griglia del protagonista: definire una scheda e un set di animazioni adeguati alla creatura.

## Stato della procedura

**Sperimentato:**
- generazione di una tavola di concept e animazioni;
- generazione di una griglia 4 × 4 per un protagonista;
- estrazione dei 16 fotogrammi;
- produzione di un PNG RGBA;
- visualizzazione delle quattro direzioni;
- controllo di riproduzione, pausa, velocità e singoli fotogrammi in un viewer autonomo.

**Da validare o realizzare:**
- cicli di animazione realmente fluidi e uniformi;
- pipeline ripetibile in batch per molti soggetti;
- atlanti di creature e PNG con proporzioni diverse;
- animazioni di attacco, danno, morte, interazione e abilità come asset tecnici;
- schema JSON definitivo e loader condiviso;
- integrazione con il rendering del gioco;
- gestione di varianti, equipaggiamento, palette e animazioni modulari;
- ottimizzazione e caricamento degli asset su dispositivi mobili.

## Regola operativa

Per ogni nuovo personaggio o creatura: scheda del soggetto → concept approvato → tavola di pose → atlas tecnico → estrazione e pulizia → viewer → controllo Game Designer → integrazione → test.

Nessun atlas viene considerato definitivo o integrato automaticamente solo perché è stato generato.


## Prima integrazione del protagonista nella demo

**Integrato in `main` tramite la PR #2:**
- l'atlas allegato alla [Issue #1](https://github.com/cryking1974/gdr-sci-fi/issues/1) viene usato come sorgente grafica del protagonista;
- le righe sono selezionate come fronte, sinistra, destra e retro;
- il movimento aggiorna il fotogramma mostrato;
- il personaggio mantiene il rapporto nativo 2:3 delle celle, sia sulla mappa sia nella schermata di combattimento;
- la demo carica l'immagine dall'allegato GitHub della Issue. Il PNG non è ancora versionato nella cartella degli asset del repository: resta da copiarlo in `app/public/assets/` o in una posizione equivalente, così da eliminare la dipendenza dall'URL dell'allegato.
- il merge della PR #2 è stato pubblicato su GitHub Pages; il workflow di verifica dell'interfaccia e quello di pubblicazione sono terminati con esito positivo sul commit `e9582f10b374874581bb3f8961a7760352037382`.

**Da verificare nel browser:** caricamento dell'immagine pubblicata su GitHub Pages, allineamento sui diversi dispositivi e fluidità effettiva del ciclo di camminata. L'avanzamento attuale cambia fotogramma a ogni passo e non equivale ancora a un'animazione continua temporizzata.
