# Verifiche V64

Test eseguiti localmente su copia HTML/CSS/JavaScript caricata in Chromium.

- Aula P.03 selezionata in fullscreen con pointerup e click mouse: azioni e colori presenti in entrambe le edizioni.
- Navigazione Orari → Navigatore: il sottomenu si chiude e il tasto Orari perde `is-active`, conservando la scelta precedentemente attiva.
- Percorsi campione: Palestra ↔ P.03, T.01 → T.08, 1.01 → 1.07, 2.01 → 2.14. Linea sopra alle stanze, con pin sovrapposti.
- Palestra → P.03: campionamento geometrico a ~0,8 unità SVG, nessun punto interno al rettangolo P.05.
- JS: sintassi esaminata con `node --check`; collegamenti relativi e ZIP controllati.
- Risorse e dati degli orari confrontati con V63: nessun cambiamento.

**Limiti:** non è stato collaudato il sito V64 pubblicato su GitHub Pages; non è garantita la corrispondenza fisica di porte, passaggi e ostacoli per ogni destinazione. Gli itinerari hanno valore schematico, non sono percorsi di emergenza. La selezione touch è stata simulata e necessita di prova su dispositivo reale.
