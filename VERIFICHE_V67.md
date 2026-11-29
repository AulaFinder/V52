# VERIFICHE AULAFINDER V67 — NOMI REALI

## Modifiche mirate
- Orbita AulaFinder: avvio/arresto persistente con clic.
- Piantine: fullscreen tema scuro senza riquadro di selezione aggiuntivo.
- Footer: Finder in basso a destra, Admin alla sua sinistra.
- Finestra Finder: trascinamento dalla testata e transizioni massimizza/riduci, orb fermo.
- Tutorial: 8 tappe, interfacce native ritagliate, evidenziazione e avanzamento vincolato all'azione dell'utente; Admin escluso.

## Controlli statici
- 40 JavaScript: `node --check` superato.
- 65 riferimenti locali HTML: tutti presenti.
- 57 risorse della cache offline: tutti i file presenti.
- Integrità dei file dati `data.js`, `navigator.js` e `piantina.js`: identici alla V66.
- 81 file multimediali preesistenti: identici alla V66.
- Elenco Versioni JSON: ultima voce V67.

## Prove d'interfaccia
- Chromium in memoria: Ricerca guidata (input → Cerca → risultato), spotlight delle sezioni e comportamento del blocco Avanti, layout a 1280 e 390 px, animazione clic del marchio, Finder (apertura, trascinamento, massimizza e riduci), selezione fullscreen tema scuro.
- Il test end-to-end esteso di **tutti** i sottopassaggi non è terminato (timeout): non considerarlo superato.

## Limiti
- Le interazioni reali su GitHub Pages, la dettatura con microfono fisico e le prove su smartphone veri devono essere verificate dopo la pubblicazione.
- Non è possibile garantire l'assenza assoluta di bug.
