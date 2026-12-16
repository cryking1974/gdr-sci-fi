# Direzione UI — Creazione personaggio

> Specifica di art direction e UX per il nuovo flusso di creazione personaggio.
>
> Stato: proposta visiva da approvare. Questo documento non modifica il motore, i dati di gioco o le regole già definite.

## 1. Obiettivo

Sostituire l'aspetto attuale della creazione personaggio con un'interfaccia originale, dark, seria e contemporanea, coerente con un GDR sci-fi. Il risultato deve sembrare un sistema di bordo sofisticato o un terminale di identificazione militare/civile, non una pagina amministrativa e non una copia di un'interfaccia esistente.

La UI deve avere presenza scenica, ma restare leggibile e funzionale. L'atmosfera non deve ostacolare la comprensione delle regole o delle scelte.

## 2. Ricerca e riferimenti

La direzione prende spunto da principi osservati in progetti e interfacce di settore:

- **Baldur's Gate 3:** dare peso alla scelta del personaggio, usare gerarchie chiare e una presentazione centrale che faccia percepire la creazione come un momento importante.
- **Sancticide:** palette scura, materiali visivi ruvidi, accenti metallici e forte coerenza tra schermate.
- **Ascendant Link:** linguaggio sci-fi/fantasy con accenti luminosi freddi, geometrie angolari e titoli eleganti.
- **Valdûm:** progettazione desktop-first, componenti riutilizzabili e sistema visivo coerente tra schermate.

Riferimenti consultati:
- https://kjamiolkowski.com/work/sancticide
- https://evokecreativecreations.com/case-study-ascendant-link
- https://canisius-ui.com/project-dark-fantasy-bazaar
- https://designbycurio.com/learn/baldurs-gate-3-larian-2023

I riferimenti servono a studiare principi di composizione, gerarchia e atmosfera. Non si copiano schermate, loghi, illustrazioni, icone proprietarie o asset dei giochi citati.

## 3. Identità visiva proposta

Nome interno della direzione: **OBSIDIAN / SIGNAL**.

### 3.1 Palette

- Sfondo principale: nero grafite, quasi carbone.
- Superfici: antracite e grigio-blu molto scuro, con differenze di profondità nette.
- Testo primario: avorio freddo, non bianco abbagliante.
- Testo secondario: grigio acciaio.
- Accento primario: ciano glaciale / azzurro elettrico, usato per selezione, focus, progressione e dati attivi.
- Accento secondario: ambra contenuta, riservata ad avvisi, punti disponibili o dettagli narrativi.
- Stati negativi: rosso spento, mai usato come decorazione.

Evitare grandi superfici neon, gradienti vistosi, glow permanente e contrasti che affaticano la lettura. La luce deve indicare interazione o importanza, non decorare ogni elemento.

### 3.2 Tipografia

- Titoli: sans-serif condensata o geometrica, autorevole e leggibile.
- Testi e descrizioni: sans-serif neutra ad alta leggibilità.
- Numeri delle abilità e modificatori: caratteri tabulari, allineati e facilmente confrontabili.
- Maiuscole e tracking ampio solo per etichette brevi, codici e intestazioni secondarie.

### 3.3 Forme e materiali

- Pannelli rettangolari con angoli poco arrotondati.
- Bordi sottili e separatori tecnici.
- Griglie precise, spaziatura generosa e allineamenti rigorosi.
- Texture quasi impercettibili, come metallo satinato o vetro fumé, solo dove non riducono la leggibilità.
- Iconografia lineare, coerente e funzionale.
- Animazioni brevi e controllate: transizioni tra fasi, feedback di selezione e aggiornamento dei valori.

## 4. Struttura comune delle schermate

Ogni fase mantiene una struttura riconoscibile:

1. **Barra superiore:** nome del progetto/gioco, titolo "CREAZIONE PERSONAGGIO" e indicatore della fase.
2. **Progressione:** quattro fasi numerate, con fase attiva evidente e fasi completate distinguibili.
3. **Area di lavoro:** contenuto principale della fase, senza comprimere i controlli.
4. **Pannello di stato:** riepilogo contestuale dei dati già scelti e dei valori rilevanti.
5. **Barra inferiore:** pulsante indietro, indicazione di validazione e pulsante continua/conferma.

La navigazione tra le fasi conserva i dati già inseriti. Il giocatore può tornare indietro e modificare le scelte.

## 5. Schermata 1 — Identità e background

Composizione proposta:

- Titolo grande: **IDENTITÀ**.
- Campo nome ampio, con stile da terminale di registrazione.
- Scelta del sesso in controlli espliciti e ben visibili, non in un menu a tendina.
- Background presentati come cinque schede selezionabili.
- Ogni scheda mostra nome, breve descrizione e un segno grafico distintivo.
- Gli effetti meccanici non ancora definiti non vengono inventati né mostrati come bonus.
- Pannello laterale con riepilogo dell'identità in costruzione.

La selezione attiva usa bordo e indicatore ciano, non soltanto un cambio di colore.

## 6. Schermata 2 — Distribuzione delle abilità

Composizione proposta:

- Sei moduli grandi, uno per ciascuna abilità: Forza, Destrezza, Costituzione, Intelligenza, Saggezza e Carisma.
- Ogni modulo mostra valore corrente, modificatore e controlli + / −.
- Il totale e i punti residui sono sempre visibili in una zona prominente.
- Una barra o indicatore sintetico rappresenta la distribuzione, senza sostituire i numeri.
- Il modificatore si aggiorna immediatamente quando cambia il valore.
- Il feedback segnala in modo chiaro il raggiungimento del minimo o massimo.

Regole già confermate da rispettare:
- valore di riferimento iniziale 7 per ogni abilità;
- 22 punti aggiuntivi, totale complessivo 64;
- minimo 1 e massimo 18 per abilità;
- il giocatore può abbassare valori sotto 7 e riallocare i punti;
- modificatori: 13–18 da +1 a +6; 7–12 pari a 0; 6–1 da -1 a -6; 0 non consentito;
- si prosegue solo con totale esattamente pari a 64.

Il pannello laterale può mostrare una lettura sintetica del profilo (ad esempio "profilo equilibrato" o "forte specializzazione") solo se la classificazione viene definita con regole trasparenti. In assenza di tali regole, mostra soltanto i valori effettivi.

## 7. Schermata 3 — Scelta della competenza

Composizione proposta:

- Titolo: **DISCIPLINA INIZIALE**.
- Una zona evidenzia le competenze native suggerite dalle abilità e dal background.
- Le competenze suggerite sono presentate come possibilità, non come assegnazioni automatiche.
- Un accesso ben visibile permette di esplorare l'intero catalogo per area.
- Le aree sono selezionate con pulsanti o schede, mai con menu a tendina.
- La selezione alternativa può provenire da qualsiasi area, senza restrizioni di abilità o background.
- Il giocatore sceglie esattamente una competenza iniziale.

Valori iniziali confermati:
- competenza nativa suggerita: livello 3, bonus +2;
- competenza alternativa scelta liberamente: livello 1, bonus 0.

La UI deve spiegare in modo esplicito la differenza di addestramento iniziale. Non deve nascondere il malus né far sembrare bloccata la scelta alternativa.

Finché la formula di generazione dei suggerimenti non è definita, la schermata usa dati dimostrativi chiaramente marcati come provvisori oppure un set temporaneo configurato, senza presentarli come regole definitive.

## 8. Schermata 4 — Riepilogo

Composizione proposta:

- Presentazione complessiva del personaggio creato.
- Identità e background in un pannello.
- Sei abilità con valori e modificatori in una griglia comparabile.
- Competenza iniziale con indicazione "NATIVA" o "ALTERNATIVA", livello e bonus.
- Azioni per tornare alla fase pertinente e modificare i dati.
- Conferma finale della creazione.

Non avviare automaticamente una partita. Il flusso termina mostrando la scheda appena creata, secondo le regole funzionali già documentate.

## 9. Comportamento e accessibilità

- Desktop-first, con adattamento a finestre più strette.
- La gerarchia deve rimanere leggibile anche senza effetti luminosi.
- Contrasto sufficiente tra testo, superfici e stati selezionati.
- Focus da tastiera sempre visibile.
- Controlli utilizzabili con mouse e tastiera.
- Pulsanti con etichette testuali chiare; non affidare funzioni importanti alle sole icone.
- Nessuna animazione deve ritardare o impedire un'azione.
- Gli stati disabilitati devono spiegare perché non è possibile proseguire.
- Evitare scroll annidati quando possibile.

## 10. Componenti riutilizzabili

La UI deve essere costruita con componenti condivisi, non con quattro schermate indipendenti:

- CreationShell: struttura comune, barra superiore e navigazione.
- CreationProgress: indicatore delle quattro fasi.
- SelectionCard: scheda selezionabile per background e competenze.
- AttributePanel: modulo di un'abilità con valore e modificatore.
- PointBudget: totale, punti residui e validazione.
- SectionPanel: pannello standard per contenuti.
- SummaryRow: riga coerente per il riepilogo.
- PrimaryAction e SecondaryAction: pulsanti con stati coerenti.

I nomi sono identificativi concettuali: l'implementazione può adottare convenzioni diverse in base all'architettura esistente.

## 11. Fuori ambito

Questa specifica non definisce:
- nuove regole di gioco;
- effetti numerici dei background;
- algoritmo definitivo per generare le competenze native;
- nuove competenze o modifiche al catalogo;
- formula di progressione delle competenze;
- revisione completa della scheda personaggio oltre ai dati del riepilogo;
- schermate di inventario, equipaggiamento, Atlante o combattimento.

## 12. Criteri di approvazione

La direzione grafica è pronta per essere implementata quando il Game Designer approva:
- identità visiva OBSIDIAN / SIGNAL;
- palette e tipografia;
- struttura comune delle quattro fasi;
- composizione delle quattro schermate;
- comportamento desktop-first e adattamento alle finestre più strette.

Dopo l'approvazione, l'implementazione avverrà in un branch e in una PR separati, riutilizzando i componenti esistenti dove sensato e senza modificare le regole di gioco non ancora definite.
