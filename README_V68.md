# AulaFinder V68 — edizione con nomi reali

29 novembre 2026. Base: archivio V67_NOMI_REALI fornito dall’utente.

## Modifiche
- Admin: animazione del gancio del lucchetto, sollevamento e rotazione solo dopo esito positivo della verifica SHA-256; accesso alla console al termine. Tipografia del tasto Admin coerente con il sito. Password e logica dati invariate.
- Piantine: nel tema scuro i pulsanti del fullscreen riutilizzano i colori esatti della tendina normale (#205967, #7bc5c8, #f4fffe, hover #2b7080). Nessun riquadro attorno alla selezione.
- Marchio: rimosso l'elettrone statico duplicato da header, menu e footer. Un solo elettrone SVG per marchio; il clic avvia o ferma la stessa animazione.
- Finder: mantenuto il dock V67; cambio dimensioni con layout immediato e dissolvenza di 125 ms, senza scale del pannello o del testo. Rispettata la preferenza di movimento ridotto.
- Tutorial: controller V68 unico, ritaglio verticale dell'iframe del sito reale secondo il controllo attivo, senza scorrimento manuale della pagina interna; evidenziazione ambra, istruzioni, avanzamento automatico dopo azione riconosciuta e salto sempre accessibile. Le tappe di osservazione si avanzano manualmente. Dati di esempio usati quando si salta un prerequisito. Il controller storico V52 non interviene nella guida corrente.
- Versioni: V68 attuale e V67 precedente; eliminata una scheda V64 duplicata nel codice. Cache PWA v68-1.

## Verifiche e limiti
Consultare VERIFICHE_V68.md. Il test browser locale è stato bloccato dalla policy dell'ambiente; pertanto le verifiche di comportamento grafico e mobile restano da eseguire sul dispositivo. Nessuna nuova fotografia della Home è stata generata: la scheda V68 offre un collegamento alla Home reale, senza riutilizzare una fotografia della V67 presentandola come V68.

## Installazione
Estrarre V68. Per un test locale avviare `python -m http.server 8000` nella cartella V68, poi aprire `http://localhost:8000/`. Su GitHub Pages pubblicare tutto il contenuto della cartella conservando assets e icons. Evitare file:// per tutorial e microfono. L'area Admin resta locale e non è autenticazione server. Prima di pubblicare i nominativi verificare le autorizzazioni della scuola.
