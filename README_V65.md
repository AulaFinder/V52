# AulaFinder V65 — Guida di rilascio

Edizione: **NOMI REALI**

Base obbligatoria: AulaFinder V64. La V65 si limita a marchio storico V50, presentazione testuale Admin, archivio Versioni e tutorial. I dati scolastici, la logica del Navigatore e le immagini originali non vengono modificati.

## Modifiche

- Orbita AulaFinder: stessa geometria SVG e comportamento della V50, con regole CSS specifiche che annullano le modifiche successive conflittuali.
- Admin: migliore contrasto tipografico, mantenendo sicurezza e gestione locali esistenti.
- Versioni: aggiunte V64 e V65 al motore che genera l’elenco, risolvendo il disallineamento con il JSON; stati V65 attuale e V64 precedente.
- Tutorial: rimosso il vecchio controller e introdotto `v65-tutorial.js`, che usa l’interfaccia originale incorporata e navigazione strutturata in otto tappe.
- Service Worker: identificativo cache e riferimenti ricontrollati.

## Pubblicazione

1. Estrarre lo ZIP.
2. Copiare direttamente il contenuto della cartella AulaFinderV65 nel repository collegato a GitHub Desktop, preservando la cartella nascosta `.git`.
3. Pubblicare con Commit e Push.
4. Verificare su GitHub Pages Home, Versioni, Tutorial, Admin e corretta lettura delle immagini.

**Nota:** non caricare contemporaneamente la versione standard e quella con nomi completi nello stesso repository. L'area Admin non costituisce un backend condiviso.
