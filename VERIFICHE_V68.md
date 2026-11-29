# Verifiche V68 — 29 novembre 2026

| Controllo | Esito |
| --- | --- |
| Sintassi JavaScript (node --check su tutti i file JS) | OK |
| Riferimenti locali HTML a script, CSS e immagini | OK, nessun mancante |
| Elettroni SVG | OK, 3 marchi, 3 gruppi animati, 0 elettroni statici duplicati |
| Tutorial | OK statico: un controller dedicato, un iframe, pulsante salto sempre disponibile; conflitto con V52 rimosso |
| Versioni | OK statico: 68 voci uniche, V68 corrente, 67 precedente, anteprime storiche presenti |
| Dati/orari/docenti e logica esistente | OK, data.js, config-docenti.js, navigator.js, piantina.js, finder.js, admin-data.js identici byte per byte alla V67 |
| Risorse grafiche e video | OK, tutti gli 82 file originali in assets/ identici byte per byte |
| Admin | Verifica statica dei rami esito positivo/negativo, blocco e movimento ridotto. Login reale non collaudato. |
| Desktop 1366×900 / mobile 390×844 | NON ESEGUITO: Chromium ha restituito ERR_BLOCKED_BY_ADMINISTRATOR al tentativo di apertura del server HTTP locale. |
| Screenshot V68 e collaudo visuale, touch e accessibilità | NON ESEGUITI per lo stesso blocco. |

Non dichiarare il tutorial, i colori effettivamente renderizzati o le animazioni come collaudati end-to-end. Controllare sul browser reale: ricerca e invio, salto e ritorno in tutte le otto sezioni, scelta orari, Finder, piantine, password corretta/errata, movimento ridotto, zoom e navigazione touch. Per le aree di grandi dimensioni il ritaglio è limitato al viewport dell'iframe: controllare che le tabelle e le mappe siano sufficientemente visibili sul dispositivo.
