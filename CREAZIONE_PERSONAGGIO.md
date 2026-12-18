# Creazione del personaggio

Versione progettuale: 0.3  
Interfaccia di riferimento: OBSIDIAN / SIGNAL.

## Flusso

La creazione è divisa in quattro fasi:

1. **Identità:** nome, sesso, genere (se applicabile), background e ricompensa iniziale.
2. **Abilità:** distribuzione dei punti tra i sei attributi.
3. **Disciplina:** scelta di una competenza iniziale.
4. **Conferma:** riepilogo e salvataggio del personaggio nell'archivio.

La creazione del personaggio non avvia automaticamente una partita.

## Identità

### Nome
Campo di testo obbligatorio.

### Sesso e genere
Il sesso è obbligatorio e viene scelto da un menu: Maschio, Femmina, Ermafrodito o Asessuato. Per Maschio, Femmina ed Ermafrodito viene mostrato sotto il campo Sesso un menu Genere con le opzioni definite in [SESSO_GENERE.md](SESSO_GENERE.md). Per Asessuato il campo Genere non viene mostrato e non è applicabile. I vecchi personaggi privi di sesso restano validi e vengono visualizzati come non specificati.

### Background e ricompensa
Sono disponibili 20 background, suddivisi in quattro categorie:

- Nobiltà e ricchezza (1-5)
- Origini umili e marginali (6-10)
- Traumi, stigma ed emarginazione (11-16)
- Mestieri e passati irregolari (17-20)

Ogni background presenta una descrizione, un vantaggio fisso, una ricompensa fissa assegnata automaticamente e una conseguenza narrativa. Il giocatore seleziona il background; non deve scegliere la ricompensa. La ricompensa viene assegnata una sola volta durante la creazione.

Il catalogo completo è descritto in [BACKGROUND_ORIGINI.md](BACKGROUND_ORIGINI.md).

I vantaggi fissi sono inizialmente narrativi e contestuali. Le ricompense vengono registrate come dati descrittivi; crediti, oggetti effettivi, contatti, compagni, impianti e bonus meccanici saranno collegati ai rispettivi sistemi quando saranno definiti. Non vengono inventati valori o effetti provvisori.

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

Il giocatore sceglie esattamente una competenza dal catalogo completo. La competenza iniziale è registrata al livello 1 con bonus 0. La scelta resta libera e non viene filtrata o ordinata in base agli attributi. Il tree mostra due competenze suggerite per ciascun background. I collegamenti sono una proposta editoriale modificabile e derivano dal background e dalla sua ricompensa fissa; non dipendono dagli attributi. I suggerimenti non limitano la scelta: il giocatore può selezionare qualsiasi competenza dal catalogo.

## Conferma e persistenza

Il riepilogo mostra nome, sesso, genere (se applicabile), background, ricompensa assegnata, attributi e competenza iniziale.

Il personaggio viene salvato nell'archivio locale. I campi Sesso e Genere restano opzionali nel modello dati per non invalidare i salvataggi precedenti.


## Tree dei suggerimenti

Per ogni background il prototipo mostra due competenze suggerite, con una breve motivazione del collegamento. I suggerimenti sono ricavati dal background e dalla relativa ricompensa fissa. Non sono requisiti, non assegnano competenze automaticamente e non impediscono di scegliere una qualsiasi delle 23 competenze del catalogo.

La prima mappatura è approvata per la versione corrente, ma resta modificabile durante la revisione del gioco. Gli attributi sono esclusi da suggerimenti, filtri e ordinamento.
