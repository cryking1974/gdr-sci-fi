# Motore RPG — primo incremento

Primo nucleo TypeScript indipendente dall'interfaccia utente.

## Contenuto

- Modello del personaggio con i sei attributi base concordati.
- Elenco di abilità/competenze collegate a un attributo principale.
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
il personaggio. Le associazioni tra abilità e attributi sono dati descrittivi:
non applicano ancora calcoli.

Il JSON versionato permette di esportare e ripristinare il modello, ma in questo
incremento non è ancora implementata la persistenza automatica su dispositivo
né la sincronizzazione cloud.
