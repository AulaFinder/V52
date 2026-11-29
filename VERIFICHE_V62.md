# AulaFinder V62 — verifiche e limiti

## Verifiche automatizzate
- 32 JavaScript controllati con `node --check`: nessun errore.
- 61 riferimenti locali in HTML verificati: nessun percorso inesistente.
- 76 risorse multimediali originali confrontate con V61: hash SHA-256 invariati.
- Archivio ZIP (213 file) controllato con `ZipFile.testzip()`: integro.
- Test interattivi in Chromium con HTML/CSS/JS caricati in memoria: Home, ricerca per nome completo, scheda docente, risposta di Finder agli orari di MA AL, versione attuale V62, apertura della relativa scheda e anteprima. Nessuna eccezione JavaScript osservata nei casi provati.
- Controllo di collisione dell'orb nelle sezioni Home, Orari, Piantine, Versioni e Navigatore: 1280×900, 390×844, 320×700; nessuna sovrapposizione ai principali testi, immagini e controlli rilevata nei casi esaminati.
- Il riquadro di Versioni ora apre V62, anziché un numero hardcoded di rilascio precedente.

## Limiti dichiarati
- Il browser di collaudo ha bloccato l’accesso agli indirizzi locali; i test sono stati eseguiti con una copia inline delle risorse e non rappresentano una verifica completa su GitHub Pages.
- Per la dettatura con voce reale sono necessari HTTPS, permessi del microfono, supporto Web Speech e in alcuni browser una connessione; il riconoscimento parlato non è stato provato su dispositivo fisico.
- La mappatura dei nomi completi presente nel pacchetto base non conteneva associazioni verificabili: è stata inserita soltanto «Mauro Alessandro → MA AL», supportata dalle richieste. Ulteriori nomi vanno aggiunti a `config-docenti.js` solo dopo verifica.
- Le 8 tappe del tutorial richiedono un test finale manuale su sito pubblicato e su telefoni reali; i test statici non certificano la sincronizzazione completa dell'iframe in condizioni di hosting.
- La collocazione di Finder è adattiva; su contenuti non previsti o viewport molto particolari non si può garantire in assoluto che ogni elemento futuro sia libero da sovrapposizioni.

## Cose da testare dopo la pubblicazione
1. PC e mobile: orb sulla destra, senza coprire contenuti mentre scorri e passi fra sezioni.
2. Finder: dettare «E dimmi l'orario di Mauro Alessandro» e verificare la trascrizione e la scheda MA AL.
3. Tutorial Ricerca: terzo passaggio evidenzia tutta la scheda, quarto evidenzia Home.
4. Tutorial Altre funzioni: prima Menu, poi Preferiti e Cronologia.
5. Versioni: il riquadro superiore apre davvero V62 e l'anteprima corretta.
