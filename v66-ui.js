/* AulaFinder V66 — collocazione Finder stabile, nessun ascoltatore sullo scroll. */
(()=>{'use strict';
 const nested=new URLSearchParams(location.search).has('af66guide') || window.frameElement?.id==='af51LiveFrame';
 const orb=document.getElementById('finderLaunch');
 if(!orb||nested||orb.closest('.home-finder-dock'))return;
 const footer=document.querySelector('#siteFooter .footer-bottom');
 if(!footer)return;
 const dock=document.createElement('div');dock.className='af66-finder-dock';
 dock.setAttribute('aria-label','Finder, assistente scolastico');
 const admin=footer.querySelector('.footer-admin-button');
 if(admin)footer.insertBefore(dock,admin);else footer.append(dock);
 dock.append(orb);
 // Elimina qualsiasi stile inline persistente sul lanciatore.
 for(const name of ['top','bottom','left','right','transform','translate'])orb.style.removeProperty(name);
 orb.style.removeProperty('--af61-orb-bottom');orb.style.removeProperty('--af62-orb-bottom');
 document.documentElement.classList.remove('af52-orb-pinned');
})();

/* La versione corrente è coerente con la scheda e l'anteprima dell'archivio. */
(()=>{'use strict';const box=document.getElementById('af58LatestVersion');if(!box)return;
 box.dataset.currentVersion='66';box.querySelector('strong').textContent='V66';
 box.querySelector('small').textContent='Tutorial guidato e Finder stabile';
 box.setAttribute('aria-label','Apri i dettagli della versione V66');})();
