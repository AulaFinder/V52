/* AulaFinder V65: allinea il riquadro versioni ai dati renderizzati, senza hardcode V63/V64. */
(()=>{'use strict';
 const current=65;
 const box=document.getElementById('af58LatestVersion');
 if(!box)return;
 const label=box.querySelector('strong'),description=box.querySelector('small');
 if(label)label.textContent='V'+current;
 if(description)description.textContent='Marchio V50, tutorial e archivio';
 box.dataset.currentVersion=String(current);
 box.setAttribute('aria-label','Apri i dettagli della versione V'+current);
})();
