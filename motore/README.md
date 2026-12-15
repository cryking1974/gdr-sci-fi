# Motore RPG — primo incremento

Primo nucleo TypeScript indipendente dall'interfaccia utente.

## Contenuto

- Modello del personaggio con i sei attributi base concordati.
- Struttura di competenze indipendenti dai sei attributi; l'attributo pertinente viene dichiarato dalla singola azione/prova.
- Creazione, aggiornamento immutabile e validazione del personaggio.
- Serializzazione e ripristino JSON con versione dello schema.
- Test automatici con Vitest.

## Avvio

Richiede Node.js.

```bash
npm install
npm test
npm run typecheck
```

## Nota di design

Questo incremento non definisce valori iniziali, intervalli, punteggi di abilità,
formule, bonus, costi o bilanciamento. I valori numerici sono forniti da chi crea
il personaggio. Le competenze non possiedono un attributo guida. Nelle prove, l'azione dichiara l'attributo pertinente e la competenza può fornire un bonus quando applicabile; formule e progressione restano da definire.

Il JSON versionato permette di esportare e ripristinare il modello, ma in questo
incremento non è ancora implementata la persistenza automatica su dispositivo
né la sincronizzazione cloud.
