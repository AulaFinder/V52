# Rapporto verifiche V69 — 29 novembre 2026

Edizione: standard con sigle.

## Verifiche effettivamente eseguite
- `node --check`: tutti i 42 file JavaScript superati.
- `node TEST_V69.cjs`: 8 tappe, 44 passaggi univoci; percorrenza avanti/indietro completa, salto, selezione tappa, protocollo di ritaglio con numero di sequenza, rifiuto dei messaggi obsoleti, avanzamento automatico e ricarica. Il test usa un DOM genitore simulato; non equivale a un browser.
- Tre marchi con un unico elettrone e una sola traiettoria ciascuno; identificativi delle risorse SVG distinti.
- Un solo controller del tutorial incluso nella pagina; riferimenti locali, asset precache PWA, anteprime storiche e 69 voci numerate verificati.
- I 82 file originali in assets/ identici byte per byte alla V68 della rispettiva edizione.
- Identici byte per byte: orari e dati, navigator.js, piantina.js, config-docenti.js, admin-data.js, admin-ui.js e CSS specifico dell'edizione v63.css.
- Esame del codice della mappa: reset della selezione, pulizia del clone SVG, regola hidden prioritaria nel tema scuro, azioni impostate dalla selezione reale.

## Collaudo non completato
Il tentativo di Chromium headless sul server HTTP locale è terminato per timeout senza DOM né screenshot utilizzabili. Nella verifica precedente V68 il browser gestito aveva restituito ERR_BLOCKED_BY_ADMINISTRATOR. Non dichiariamo superati i test visivi, touch, desktop/mobile o end-to-end di tutte le azioni interne del tutorial. Nessuna anteprima V69 inventata: il rilascio attuale offre un collegamento alla sua Home reale. Per V68 non si finge di aprire un'anteprima storica assente.

## Checklist manuale su GitHub Pages / HTTP locale
1. Aprire Finder, ingrandire/ridurre ripetutamente, trascinare, chiudere verso l'orb. Provare 1366 px, 390 px e 320 px, tema scuro/chiaro, movimento ridotto.
2. Cliccare la scritta AulaFinder, fermare l'orbita e riprenderla; controllare la leggibilità delle lettere nelle tre istanze.
3. Aprire qualsiasi piantina fullscreen senza selezione; controllare che nome e azioni non compaiano. Toccare un'aula, provare zoom, uscire e riaprire; verificare entrambi i temi.
4. Verificare che focus di logo, giorno, ora e input sia ciano mentre il tutorial mantenga la sua evidenziazione ambra.
5. Tutorial: provare ricerca e suggerimenti, Orari, Disponibilità, Navigatore, Finder, Piantine, Versioni, tema/logo/menu/autori. Verificare che i controlli reali siano visibili e azionabili nelle inquadrature, in particolare su mobile. Provare Avanti, Indietro, Salta e Ricarica a ogni tappa, anche saltando più passaggi.
6. Verificare che la V69 risulti corrente e la V68 precedente; aggiornare la cache della PWA.
