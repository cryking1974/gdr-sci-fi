# Creazione del personaggio

Versione progettuale: 0.2  
Interfaccia di riferimento: OBSIDIAN / SIGNAL.

## Flusso

La creazione è divisa in quattro fasi:

1. **Identità:** nome, sesso, genere, background e ricompensa iniziale.
2. **Abilità:** distribuzione dei punti tra i sei attributi.
3. **Disciplina:** scelta di una competenza iniziale.
4. **Conferma:** riepilogo e salvataggio del personaggio nell'archivio.

La creazione del personaggio non avvia automaticamente una partita.

## Identità

### Nome
Campo di testo obbligatorio.

### Sesso e genere
Le opzioni e le regole sono descritte in [SESSO_GENERE.md](SESSO_GENERE.md). Entrambi i dati vengono salvati nella scheda. Se il sesso è Asessuato, il campo Genere è disabilitato e non applicabile.

### Background e ricompensa
Sono disponibili 20 background, suddivisi in quattro categorie:

- Nobiltà e ricchezza (1-5)
- Origini umili e marginali (6-10)
- Traumi, stigma ed emarginazione (11-16)
- Mestieri e passati irregolari (17-20)

Ogni background presenta una descrizione, un vantaggio fisso, tre ricompense alternative e una conseguenza narrativa. Il giocatore seleziona un solo background e una sola delle tre ricompense associate.

Il catalogo completo e i pacchetti iniziali sono descritti in [BACKGROUND_ORIGINI.md](BACKGROUND_ORIGINI.md).

I vantaggi fissi sono inizialmente narrativi e contestuali. Le ricompense sono registrate come scelta del personaggio, ma i relativi valori economici, oggetti effettivi, contatti e bonus di competenza saranno implementati quando i rispettivi sistemi saranno definiti. Non inventare valori o effetti provvisori.

## Abilità

Gli attributi sono sei:

- Forza
- Destrezza
- Costituzione
- Intelligenza
- Saggezza
- Carisma

Regole confermate per la creazione:

- Budget totale: 64 punti.
- Valore iniziale di riferimento: 7 per attributo.
- Minimo: 1.
- Massimo in creazione: 18.
- Per proseguire, il totale distribuito deve essere esattamente 64.

Modificatori mostrati dall'interfaccia:

- 1-6: valore dell'attributo meno 7 (da -6 a -1).
- 7-12: 0.
- 13-18: valore dell'attributo meno 12 (da +1 a +6).

## Disciplina

Il giocatore sceglie una competenza dal catalogo completo. La scelta alternativa iniziale è registrata al livello 1 con bonus 0. La generazione automatica delle competenze native resta sospesa finché non sarà definita la formula basata su attributi e background.

## Conferma e persistenza

Il riepilogo mostra identità, sesso, genere, background, ricompensa scelta, attributi e competenza iniziale.

Il personaggio viene salvato nell'archivio locale. I campi aggiuntivi devono restare opzionali nel modello dati per non invalidare i salvataggi precedenti.
