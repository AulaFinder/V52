# AulaFinder V61 — rapporto di verifica

## Verifiche svolte
- Sintassi JavaScript: tutti gli script `.js` in radice controllati con `node --check`.
- Riferimenti statici HTML: script, fogli di stile, immagini e poster verificati nell'archivio.
- File multimediali: tutti gli asset della V60 conservati byte per byte; aggiunta soltanto l'anteprima V61 ricavata da una schermata di Home renderizzata.
- Chromium in memoria: Home a 1280/390/320 px, risposta di Finder a «Cosa c'è domani?» con classe 4AS, posizionamento a destra e verifica dell'avanzamento delle sottotappe del tutorial. Sulla prima schermata desktop, un'interferenza con il bordo della ricerca è stata individuata e corretta.
- Voce in Chromium in memoria: test del flusso di riconoscimento con API SpeechRecognition **simulata**, controllo delle trascrizioni nella Home e nell'input Finder sui viewport 1280/390/320 px. Non equivale a prova con microfono fisico o servizio vocale reale.
- Tutorial: controllata la sequenza di 9 sottopassaggi Orari; sull'ultimo il tutorial rimane in Orari e passa a Disponibilità solo dopo un altro clic. Nuovi target Ricerca/Home e Piantine/fullscreen verificati nel codice; è ancora da completare il collaudo con interazioni reali di tutte le tappe su dispositivo fisico.

## Limiti
- L'apertura file:// e localhost è stata bloccata dal browser dell'ambiente; i test usano una copia HTML con script e CSS caricati in memoria.
- Non è stato eseguito il collaudo in HTTPS su GitHub Pages.
- Il riconoscimento vocale effettivo dipende dall'API Web Speech, dall'autorizzazione del microfono e dalla disponibilità del servizio per il browser in uso.
- Sono rimasti invariati i dati scolastici, la geometria di Navigatore e Piantine e il controllo Admin.
