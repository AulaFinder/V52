/* AulaFinder V63 · intestazione coerente con ultima versione presente. */
(()=>{'use strict';
 const info=document.getElementById('af58LatestVersion');
 if(!info)return;
 const releases=window.AulaFinderVersions||null;
 const title=info.querySelector('strong'),sub=info.querySelector('small');
 if(title)title.textContent='V63';
 if(sub)sub.textContent='Docenti verificati e percorsi rifiniti';
 info.dataset.currentVersion='63';
 info.setAttribute('aria-label','Apri i dettagli della versione V63');
})();
