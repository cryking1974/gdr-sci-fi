# Progressione del personaggio — proposta semplificata

> Documento di progettazione. Questa versione riduce la complessità della proposta precedente. I numeri sono ancora da verificare in gioco e non sono regole definitive.

## 1. Principi

- Il personaggio conserva livello, esperienza, attributi e competenze tra avventure.
- Non esiste un livello massimo teorico.
- La crescita deve offrire scelte, senza richiedere al giocatore di gestire troppe valute e tabelle.
- Il sistema non introduce una meccanica magica universale: le capacità dipendono dalle competenze e dalle regole della singola ambientazione.
- Nessuna competenza è legata per sempre a un attributo. È la singola azione a indicare l'attributo pertinente e l'eventuale competenza utilizzata.

## 2. Avanzamento

L'esperienza è cumulativa e il livello è persistente.

Curva XP provvisoria:

`XP per il livello successivo = 100 + 20 × (livello corrente - 1)`

La curva non pone un limite al livello. Le ricompense XP saranno definite dalle avventure in base a durata e difficoltà. Le azioni ripetibili non devono produrre XP illimitati.

## 3. Punti crescita

Per evitare sistemi paralleli troppo articolati, si propone un solo tipo di punto crescita:

- 1 punto crescita a ogni level-up;
- i punti non spesi si conservano;
- il giocatore sceglie come spenderli.

Costi provvisori:

| Scelta | Costo |
|---|---:|
| Aumentare un attributo di 1 | 2 punti |
| Acquisire una nuova competenza al grado 1 | 2 punti |
| Aumentare di 1 il grado di una competenza | 1 punto |
| Acquisire una specializzazione | 2 punti |

Un attributo non può essere aumentato oltre il limite previsto dalla fascia di progressione. Il limite cresce gradualmente con il livello, senza un tetto finale. I valori esatti dei limiti e dei costi saranno verificati con simulazioni e prove di gioco.

Le competenze hanno gradi da 1 a 10. Una specializzazione richiede almeno grado 5 nella competenza madre. Le specializzazioni disponibili e i loro effetti sono definiti dal catalogo dell'ambientazione. Non esistono bonus automatici generici: ogni effetto deve essere descritto.

Questa struttura permette di scegliere tra migliorare le caratteristiche, imparare qualcosa di nuovo o approfondire ciò che il personaggio già sa fare. Non assegna automaticamente capacità o poteri al salire di livello.

## 4. Avventure modulari e personaggi di livello diverso

La scheda permanente non viene mai abbassata o riscritta per entrare in un'avventura.

Ogni avventura dichiara un livello consigliato, ma può essere giocata anche da personaggi più deboli o più esperti. Per impostazione predefinita, gli incontri vengono adattati al livello e alla composizione del gruppo. L'autore può indicare singoli incontri fissi quando la storia richiede una minaccia specifica o una disparità intenzionale.

La scalatura riguarda tutti gli incontri, non soltanto quelli casuali: incontri progettati, narrativi, élite e boss inclusi. Il sistema deve mantenere il ruolo e la pericolosità relativa dei nemici. Un boss resta un boss.

## 5. Bestiario e scalatura

Ogni creatura parte da un profilo base nel bestiario, con:
- lignaggio e identità;
- rango, per esempio comune, élite o boss;
- salute e danno base;
- comportamento e capacità distintive.

Il sistema calcola i valori effettivi in base al gruppo. In una prima fase si adattano salute e danno; difesa e resistenze potranno essere aggiunte quando saranno definite le relative regole.

La formula di scalatura deve essere deterministica e mantenere le differenze tra i ranghi. Non basta aumentare gli HP: gli incontri devono restare interessanti e non diventare semplicemente più lunghi.

Il criterio preciso per calcolare il livello di riferimento del gruppo e la formula di scalatura restano da simulare.

## 6. Cosa non va aggiunto

Per mantenere il sistema leggibile, questa proposta non introduce:
- livelli massimi o fasce rigide che interrompono la crescita;
- tre modalità diverse di ingresso nelle avventure;
- premi numerici automatici ogni dieci livelli;
- abilità universali slegate dalle competenze;
- associazioni permanenti tra competenze e attributi;
- formule di scalatura differenti per incontri casuali, narrativi e boss.

## 7. Verifiche prima dell'implementazione

Prima di collegare la progressione al motore, verificare:
- quante scelte di crescita sono disponibili ai livelli 10, 25, 50 e 100;
- se un personaggio può specializzarsi senza rendere inutili gli altri attributi;
- se competenze nuove e competenze sviluppate restano entrambe convenienti;
- se la progressione continua a essere gestibile oltre il livello 100;
- se un gruppo di livelli diversi affronta incontri equilibrati;
- se i boss mantengono una pericolosità distinta senza diventare spugne di punti ferita.

I costi indicati sono ipotesi iniziali. Non vanno implementati finché i test non dimostrano che producono una crescita equilibrata.

## 8. Decisioni già confermate

- progressione persistente tra avventure;
- nessun limite massimo teorico di livello;
- attributi e competenze sono elementi distinti;
- la competenza non è legata permanentemente a un attributo;
- le specializzazioni approfondiscono competenze esistenti;
- le capacità dipendono dalle competenze e dall'ambientazione, non da un sistema magico universale;
- gli incontri, compresi boss e incontri narrativi, devono poter essere adattati al gruppo;
- il profilo base del nemico conserva lignaggio, rango e identità.

Tutto ciò che riguarda costi, frequenza dei punti e formule numeriche resta da validare. Questo documento non modifica le regole già registrate in `COMPETENZE.md`.
