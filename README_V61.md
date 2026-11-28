# AulaFinder V61 — istruzioni e modifiche

Base: V60. Non sono stati modificati gli orari, il grafo del Navigatore, le piantine SVG, i ritratti, le immagini o i video originali.

## Richieste implementate
- Orb Finder sul lato destro, allineato sopra «Torna su», in desktop e mobile.
- Finder interpreta anche domande spontanee come «Cosa c’è domani?», usando giorno e classe scelti nel sito.
- Riconoscimento vocale per ricerca Home e Finder con una sola acquisizione: il vecchio WebAudio parallelo è stato rimosso; testo riconosciuto e messaggi visibili.
- Pittogramma Admin semplificato senza cambiare l’accesso.
- Tutorial: ritorno Home al quarto passaggio di Ricerca, tre percorsi per la lettura degli orari completi, controlli fullscreen/zoom delle Piantine, nessun passaggio automatico alla sezione successiva all’ultimo sottopassaggio. La tappa finale comprende l’ingrandimento del logo, il menu reale, Preferiti e Cronologia.

## Limiti tecnici importanti
Il riconoscimento vocale usa l’API Web Speech del browser: richiede HTTPS, permesso microfono e il supporto di riconoscimento da parte del browser (che può richiedere Internet). Un browser non supportato non può trascrivere senza un servizio alternativo; il sito indica quando non è disponibile. Finder resta un assistente locale basato sugli orari, non un modello generativo.

## Pubblicazione su GitHub Desktop
Estrarre lo ZIP; nel repository locale sostituire i file con quelli **contenuti** nella cartella `AulaFinderV61` senza toccare `.git`; poi Commit to main e Push origin. Assicurarsi che `index.html` sia direttamente nella radice e che GitHub Pages usi `main` / `/(root)`.

## Collaudo
Consultare `VERIFICHE_V61.md` per prove automatizzate, punti verificati e limiti. Provare anche il microfono su Chrome/Edge in HTTPS e i passi del tutorial su telefono reale.
