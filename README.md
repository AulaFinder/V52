# AulaFinder · Il tuo navigatore scolastico

**Versione attuale: V75 · Tutorial essenziale (29 novembre 2026).**

Web app/PWA del Liceo Scientifico G.B. Grassi di Saronno. Base V72: marchio storico approvato, un solo elettrone animato. La V75 semplifica la pagina del tutorial V74 e mantiene la guida sulle schermate autentiche.

## Funzioni principali

- Cerca aule, classi e docenti, con cronologia, preferiti, orari e collegamenti alle piantine.
- Consulta aule e professori senza lezione prevista, secondo gli orari caricati (non disponibilità in tempo reale).
- Esplora le piantine e il navigatore; i percorsi sono indicativi e non sostituiscono le vie di evacuazione.
- Usa Finder con orb originale, finestra ridimensionabile, senza autofocus. Microfono soggetto al supporto del browser.
- Apri Tutorial, seleziona un argomento o Inizia tutorial. Le 8 tappe e 44 passaggi agiscono sulle pagine reali, senza iframe. Comandi Indietro, Avanti, Salta, Esci. La guida evidenzia il controllo in ambra. Le azioni verificate possono far avanzare automaticamente; in ogni momento puoi proseguire manualmente. Durante la guida le piantine usano il visualizzatore a schermo intero interno per mantenere visibili i comandi della guida; fuori dal tutorial il comportamento originale è conservato.
- Consulta 73 versioni e relative anteprime, comprese le V68 e V69 recuperate dagli ZIP originali. Alcune anteprime storiche ereditate hanno byte identici: non è possibile certificare la corrispondenza alle versioni prive di sorgenti originali. Vedi VERIFICHE_V73.md.
- Admin: modifiche locali e import/export JSON. L’autenticazione client-side non è sicurezza server-side; non pubblicare dati riservati.

## Pubblicazione

Estrai lo ZIP e pubblica il contenuto della cartella del rilascio, non entrambe le edizioni nella stessa radice. Conserva assets, icons, HTML, CSS, JS, manifest e service worker. Cache: `aulafinder-pwa-v73-1`. Se hai una PWA installata, ricarica per ricevere l’aggiornamento. Per un test locale completo usa un server HTTP (`python -m http.server 8000`).

## Documentazione

- README_V73.md e VERIFICHE_V73.md: interventi e limiti del collaudo.
- CHANGELOG.md e STORICO_VERSIONI.md: cronologia cumulativa.
- PROMPT_AULAFINDER_V1-V73_FORMALI.docx: richieste formalizzate; le prime fasi sono una ricostruzione per temi.

La correzione didattica 4AS, mercoledì, quarta ora, Informatica nel laboratorio 1.07, e gli altri dati della V72 sono preservati.


## V78 – 13 dicembre 2026
- Finder nel body: rimossi i riposizionamenti storici e ripristinato Admin nel footer.
- FAQ e centratura delle tappe, materia non duplicata nei risultati.
- Aula 2.14 ruotata con etichette leggibili; palestra raggiunta dal sotterraneo in modalità ascensore.
- Cache PWA aggiornata e archivio sincronizzato.
