/* AulaFinder V52 rifatta · offline di supporto, aggiornamenti network-first. */
const VERSION='v78-1';
const PREFIX='aulafinder-pwa-';
const CACHE=PREFIX+VERSION;
const CORE=['./','./index.html','./style.css','./piantina.css','./v48.css','./v49.css','./v50.css','./v51.css','./v52.css','./v53.css','./v54.css','./v55.css','./v56.css','./v57.css','./v58.css','./v59.css','./v60.css','./v61.css','./v62.css','./v63.css','./v64.css','./v65.css','./v66.css','./v67.css','./data.js','./admin-data.js','./config-docenti.js','./script.js','./map-orientation.js','./piantina.js','./navigator.js','./footer.js','./pwa.js','./loading.js','./finder.js','./versioni.js','./v48-ui.js','./v49-ui.js','./v50-ui.js','./v51-ui.js','./admin-ui.js','./v52-ui.js','./v53-ui.js','./v57-ui.js','./v58-ui.js','./v59-ui.js','./v60-ui.js','./v61-ui.js','./v62-ui.js','./v63-ui.js','./v64-ui.js','./v66-ui.js','./v67-ui.js','./v73-tutorial.js','./v68.css','./v69.css','./v70.css','./v72.css','./v73.css','./v78.css','./assets/logo-aulafinder.png','./assets/liceo-grassi-carboncino.png'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Un singolo file non ancora pubblicato non può bloccare l'aggiornamento.
  await Promise.allSettled([...CORE,...CORE.filter(u=>/\.(?:js|css)$/.test(u)).map(u=>u+'?v=v78-1')].map(async url=>{
   const response=await fetch(url,{cache:'reload'});
   if(response.ok)await cache.put(url,response);
  }));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 // I video e le richieste parziali devono andare direttamente al browser.
 if(req.headers.has('range') || /\.(mp4|webm)$/i.test(url.pathname))return;
 event.respondWith((async()=>{
  try{
   // HTML/CSS/JS sempre rivalidati; immagini originali e icone usano la cache HTTP normale.
   const code=/\.(?:html|css|js)$/i.test(url.pathname);
   const res=await fetch(req,(req.mode==='navigate'||code)?{cache:'no-cache'}:undefined);
   if(res.ok){
    const copy=res.clone();
    event.waitUntil((async()=>{try{const cache=await caches.open(CACHE);await cache.put(req,copy);}catch(_){}})());
   }
   return res;
  }catch(_){
   const cache=await caches.open(CACHE);
   return await cache.match(req) || (req.mode==='navigate'?await cache.match('./index.html'):undefined) || Response.error();
  }
 })());
});
