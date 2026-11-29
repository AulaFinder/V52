# Verifiche V70

Base: archivio originale V69_COMPLETA, non il primo tentativo V70.

## Browser Chromium in memoria
- Navigazione attraverso tutti i 45 sottopassaggi a 1366 e 390 px, con selettori autentici visibili e nessuna eccezione JavaScript dopo la correzione del vecchio listener `fitSuggestions`.
- Collaudo interattivo con animazioni attive: ricerca e ritorno Home (test precedente a entrambe le larghezze), selezione classe, disponibilità, percorso, apertura Finder, selezione classe, invio domanda, svuotamento, ingrandimento, chiusura, fullscreen mappe senza selezione iniziale, zoom ± e chiusura, giorno e ora, tema, marchio, logo, menu.
- Giorno/Ora: outline e bordo ciano RGB(86,217,223), ombra assente; nella guida outline RGB(255,189,36).
- Orbita: una sola istanza dell’elettrone in ciascuno dei tre marchi, binari di 2,9 px, movimento e arresto verificati.
- Anteprima V70 ottenuta dal rendering effettivo della Home con le immagini originali integrate nel documento.

## Limiti
Il browser dell’ambiente impedisce la navigazione a URL HTTP e file locali. Il test usa HTML/CSS/JS reali caricati in memoria, risorse multimediali non eseguite e iframe srcdoc al posto della navigazione HTTP, con emulazione dello storage quando necessario. La PWA, il riconoscimento vocale e il comportamento dopo la pubblicazione su GitHub Pages non sono stati collaudati end-to-end; nessun dispositivo fisico utilizzato. L’anteprima è una cattura del rendering in memoria, non una fotografia di un sito pubblicato.
