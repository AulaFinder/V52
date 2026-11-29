# AulaFinder V62 — istruzioni e modifiche

Base: V61. Sono rimasti invariati i dati scolastici (`data.js`), il Navigatore, le piantine e tutte le risorse originali.

## Aggiornamenti
- Finder collocato a destra con selezione automatica di una posizione libera fra elementi visibili; è un pulsante fissato alla finestra, non trascinabile.
- Riconoscimento dei nomi completi mediante dizionario verificato in `config-docenti.js`. Il nominativo confermato «Mauro Alessandro» richiama la sigla MA AL. Le domande scritte e la trascrizione vocale attraversano lo stesso motore di ricerca.
- Tutorial Ricerca: terzo sottopassaggio evidenzia il risultato intero, quarto l'azione Home.
- Tutorial Altre funzioni: inizio con il tasto Menu, quindi Preferiti e Cronologia, senza ripetere l'ingrandimento del logo.
- Archivio Versioni: riquadro superiore, scheda V62, anteprima e dettagli coerenti.
- Corretto il tag CSS incompleto per `v60.css` ereditato dalla base.

## Pubblicazione
Estrai l'archivio; copia i file **dentro** `AulaFinderV62` nella radice del repository GitHub Desktop, mantenendo la cartella `.git`. Esegui Commit e Push. GitHub Pages pubblica dalla branch `main` / `/(root)` se già configurato.

## Avvertenze
Il codice è statico e Finder consulta gli orari caricati, non dati in tempo reale. Per l'uso del microfono sono necessari supporto Web Speech, HTTPS e autorizzazione. Il file dei nomi docente contiene solo le corrispondenze verificate: non inferire altri nomi dalle iniziali.

Consulta `VERIFICHE_V62.md` per risultati dei controlli, limitazioni e prove finali sul sito pubblicato.
