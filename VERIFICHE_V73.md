# Verifiche V73 · 29 novembre 2026

## Risultati
- V72 preservata come base. Marchio SVG, CSS del marchio V72, dati orari, geometrie delle mappe e algoritmo del navigatore non modificati.
- Tutorial senza iframe: 8 tappe / 44 controlli nativi. Percorso manuale completo in Chromium a 1366×900 e 390×844: tutti i 44 target trovati, zero eccezioni JS. Ricerca e ritorno al tutorial verificati. Collaudo delle azioni effettive a 1366×900: ricerca, ritorno Home, selezione orari, disponibilità, navigatore, Finder, selezione/zoom/chiusura piantine, anteprima V68, Giorno/Ora, tema, marchio, logo e creatori: PASS, nessuna eccezione JS.
- Per il collaudo sono stati caricati il codice reale e gli asset locali in memoria. L'ambiente blocca la navigazione URL (`ERR_BLOCKED_BY_ADMINISTRATOR`), quindi non è stato eseguito un collaudo HTTPS/GitHub Pages o PWA né su dispositivi fisici. Il controllo completo delle azioni su mobile con animazioni attive non è stato completato; navigazione manuale e ricerca mobile sono state verificate.
- V68 e V69: nuove catture autentiche delle rispettive Home, ottenute renderizzando i rispettivi ZIP originali (edizione nomi reali, tema scuro, 1366×900); V73: cattura della Home del nuovo rilascio. Non sono state usate immagini inventate.
- 73 record univoci e consecutivi, 73 riferimenti ad anteprime esistenti, 75 immagini comprese le due varianti storiche V8a/V8b; tutte decodificabili.
- Le anteprime storiche precedenti sono state conservate, salvo aggiunta V68/V69/V73. Per le versioni di cui non sono disponibili i pacchetti sorgenti non è possibile verificare indipendentemente la fedeltà storica di ciascuna immagine. Gruppi di file con contenuto identico (può dipendere da Home rimasta invariata, oppure da duplicazione storica):
- V54.webp, V55.webp
- V21.webp, V22.webp
- V29.webp, V30.webp, V31.webp, V32.webp, V33.webp
- V25.webp, V26.webp
- V10.webp, V11.webp, V12.webp, V13.webp, V14.webp
- V34.webp, V35.webp, V36.webp, V37.webp, V38.webp, V39.webp
- V41.webp, V42.webp, V43.webp, V44.webp
- V7.webp, V8.webp, V8a.webp, V8b.webp
- V16.webp, V17.webp, V18.webp, V19.webp, V20.webp
- V65.png, V66.png

Le tre immagini V8, V8a e V8b sono identiche; la scheda ora lo dichiara senza mostrare una falsa seconda anteprima distinta.

I test interattivi descritti sopra sono stati eseguiti sull’edizione standard. Entrambe le edizioni condividono il controller, i fogli di stile e la struttura delle funzioni; non si assume un collaudo end-to-end separato dell’edizione nomi reali.

Controllo finale archivio nel DOM di Chromium, entrambe le edizioni: 73 schede in ordine decrescente, badge attuale/precedente corretti, ricerca esatta da V1 a V73, apertura di tutti i pannelli di anteprima e corrispondenza dei percorsi con JSON: PASS. Sincronizzati i titoli V59, V62 e V64. Verificate sintassi JS e integrità degli 85 asset originali per edizione; dati, navigatore, piantine, Finder e Admin core invariati.
