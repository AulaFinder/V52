/* AulaFinder V61 — postura di Finder e stato della versione, nessun accesso ai dati. */
(()=>{'use strict';
 const orb=document.getElementById('finderLaunch');
 if(!orb||orb.closest('.home-finder-dock'))return;
 const isNested=new URLSearchParams(location.search).has('af52guide')||window.frameElement?.id==='af51LiveFrame';
 if(isNested){
  // Preferiti e Cronologia nella tappa finale: gli stessi blocchi del sito.
  const sync=()=>{
   const show=document.documentElement.dataset.af52DemoStep==='7';
   document.querySelectorAll('.favorites-block,.history-block').forEach(el=>{el.hidden=!show;});
  };
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-af52-demo-step']});
  sync();return;
 }
 // Il pulsante rimane sulla destra. Evita collisioni con il tasto Torna su e
 // con i controlli contestuali più vicini alla stessa zona dello schermo.
 // V61: il pulsante resta nella colonna destra, senza coprire interazioni.
 // La posizione viene ricalcolata soltanto su eventi reali, in un singolo frame.
 // V66: posizione statica nel footer. Il vecchio watcher scroll causava scatti e salti.
 const latest=document.getElementById('af58LatestVersion');
 if(latest){latest.dataset.currentVersion='61';latest.setAttribute('aria-label','Apri i dettagli della versione V61');}
})();
