# VERIFICHE V66 — AulaFinder

## Interventi richiesti
1. Tema scuro del fullscreen Piantine: pannello e due pulsanti azzurri, testo leggibile, senza cambiare la modalità chiara.
2. Tutorial: sito autentico nell’iframe; otto sezioni, oscuramento periferico, spotlight sul controllo e frecce bloccate fino all'azione richiesta. Funzioni non pertinenti intercettate all’interno della demo; le fasi di semplice lettura sbloccano Avanti quando il contenuto è visibile.
3. Finder: collocato stabilmente nel footer per eliminare i ricalcoli della posizione sullo scroll. Durante il tutorial è mostrato soltanto nella propria tappa. Le funzioni e la chat esistenti non vengono sostituite.

## Collaudo eseguito
- Chromium in memoria, viewport 1280×800 e 390×844: controllo tasti fullscreen tema scuro, colore calcolato, selezione di una stanza navigabile, presenza delle azioni.
- Tutorial Ricerca: fase iniziale bloccata senza testo; attivazione dopo una ricerca; invio e comparsa del risultato con avanzamento controllato. Test dei target iniziali in tutte le otto sezioni, incluso Finder.
- Nessuna eccezione JavaScript osservata negli scenari sopra descritti.
- Controllo della sintassi di tutti i JS e dei percorsi HTML relativi; controllo dell'integrità dei due ZIP.

## Limitazioni dichiarate
- Il browser di collaudo ha impedito la navigazione a localhost e a URL fittizi; è stata usata una versione di prova con script e stili caricati in memoria.
- Non sono stati collaudati end-to-end tutti i sottopassaggi di tutte le otto tappe su dispositivi fisici o GitHub Pages. Il pinch-to-zoom con dita reali e i permessi vocali devono essere provati dopo la pubblicazione.
- Orari, geometria e algoritmi del navigatore non sono stati modificati; perciò non si dichiara un nuovo collaudo completo dei percorsi.
