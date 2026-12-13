/* AulaFinder V67: animazione del marchio attivabile, Finder trascinabile soltanto da aperto. */
(()=>{'use strict';
 const nested=new URLSearchParams(location.search).has('af67guide')||window.frameElement?.id==='af51LiveFrame';
 // Una traiettoria SVG chiusa per ogni marchio: lo stesso elettrone si muove e si ferma.
 const motions=new WeakMap();
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.querySelectorAll('.brand-title').forEach(title=>{
   const path=title.querySelector('.af69-orbit-path'),electron=title.querySelector('.orbit-electron-traveler');
   if(!path||!electron)return;
   const length=path.getTotalLength();
   // Start at the closest point of the original closed rail to the original stationary electron (29,42).
   let best=Infinity,position=0;
   for(let i=0;i<720;i++){const p=path.getPointAtLength(length*i/720),dist=(p.x-29)**2+(p.y-42)**2;if(dist<best){best=dist;position=i/720;}}
   const point=path.getPointAtLength(length*position);electron.setAttribute('transform',`translate(${point.x} ${point.y})`);
   const motion={path,electron,length,position,frame:0,last:0,running:false};motions.set(title,motion);
   title.dataset.af67OrbitReady='1';
   title.setAttribute('aria-description','Un clic avvia o ferma l’orbita luminosa del nome AulaFinder.');
 });
 function tick(motion,t){
   if(!motion.running||reduced()){motion.frame=0;motion.last=0;return;}
   if(motion.last)motion.position=(motion.position+Math.min(t-motion.last,64)/2600)%1;
   motion.last=t;
   const distance=motion.length*motion.position;
   const point=motion.path.getPointAtLength(distance);
   motion.electron.setAttribute('transform',`translate(${point.x} ${point.y})`);
   motion.frame=requestAnimationFrame(time=>tick(motion,time));
 }
 // Capture su window precede il gestore del marchio V50, che blocca la navigazione.
 window.addEventListener('click',e=>{
   const title=e.target.closest?.('.brand-title');const motion=title&&motions.get(title);if(!motion)return;
   motion.running=!motion.running;title.classList.toggle('af67-orbit-on',motion.running);title.classList.toggle('af67-orbit-paused',!motion.running);title.dataset.orbitRunning=String(motion.running);
   cancelAnimationFrame(motion.frame);motion.frame=0;motion.last=0;
   if(motion.running&&!reduced())motion.frame=requestAnimationFrame(time=>tick(motion,time));
 },true);
 const footer=document.querySelector('#siteFooter .footer-bottom');
 const dock=document.querySelector('#siteFooter .af66-finder-dock');
 const admin=footer?.querySelector('.footer-admin-button');
 if(!nested&&footer&&dock){
   if(admin)footer.append(admin);
   footer.append(dock); // dopo Admin, completamente a destra
   dock.classList.add('af67-finder-dock');
 }
 const panel=document.getElementById('finderPanel');
 const head=panel?.querySelector('.finder-panel-head');
 const expand=document.getElementById('finderExpand');
 const launch=document.getElementById('finderLaunch');
 if(!panel||!head||!launch)return;
 const clamp=(n,lo,hi)=>Math.min(Math.max(n,lo),hi);
 let drag=null,normalRect=null,maxAnimation=null;
 function pos(x,y){
   if(panel.classList.contains('is-maximized'))return;
   const maxX=Math.max(8,innerWidth-panel.offsetWidth-8),maxY=Math.max(8,innerHeight-panel.offsetHeight-8);
   panel.style.left=clamp(x,8,maxX)+'px';panel.style.top=clamp(y,8,maxY)+'px';
   panel.style.right='auto';panel.style.bottom='auto';
 }
 // Si trascina soltanto la testata della finestra, non il suo orb nel footer.
 head.addEventListener('pointerdown',e=>{
   if(panel.hidden||panel.classList.contains('is-maximized')||e.button!==0||
       e.target.closest('button,a,input,select,textarea,[role="button"]'))return;
   const r=panel.getBoundingClientRect();
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};
   head.setPointerCapture?.(e.pointerId);
   panel.classList.add('af67-dragging');e.preventDefault();
 });
 head.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   pos(drag.left+e.clientX-drag.x,drag.top+e.clientY-drag.y);
 });
 function stopDrag(e){if(!drag||e.pointerId!==drag.id)return;drag=null;panel.classList.remove('af67-dragging');}
 head.addEventListener('pointerup',stopDrag);head.addEventListener('pointercancel',stopDrag);
 // Espansione FLIP morbida, senza nascondere la finestra per alcun fotogramma.
 // Il vecchio gestore viene intercettato prima dell'esecuzione, per evitare due animazioni concorrenti.
 expand?.addEventListener('click',e=>{
   if(panel.hidden)return;
   e.preventDefault();e.stopImmediatePropagation();
   const before=panel.getBoundingClientRect();
   maxAnimation?.cancel();
   for(const a of panel.getAnimations())a.cancel();
   panel.querySelectorAll('.finder-panel-head,.finder-panel-content').forEach(el=>el.getAnimations().filter(a=>a.id==='af69-resize-content').forEach(a=>a.cancel()));
   const maximizing=!panel.classList.contains('is-maximized');
   if(maximizing)normalRect={x:panel.offsetLeft,y:panel.offsetTop,w:panel.offsetWidth,h:panel.offsetHeight};
   panel.classList.toggle('is-maximized',maximizing);
   expand.setAttribute('aria-pressed',String(maximizing));
   expand.setAttribute('aria-label',maximizing?'Riduci la finestra Finder':'Ingrandisci la finestra Finder');
   expand.innerHTML=maximizing?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 9h6V3M21 9h-6V3M3 15h6v6m12-6h-6v6"/></svg>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 3H3v6M15 3h6v6M3 15v6h6m12-6v6h-6"/></svg>';
   if(!maximizing&&normalRect){
     panel.style.width=normalRect.w+'px';panel.style.height=normalRect.h+'px';pos(normalRect.x,normalRect.y);
   }
   // FLIP: la geometria visibile parte esattamente dal rettangolo precedente.
   // Il contenuto si ricompone una sola volta e riappare senza mostrare il testo stirato.
   const after=panel.getBoundingClientRect();
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&before.width&&before.height&&after.width&&after.height){
     const dx=before.left-after.left,dy=before.top-after.top,sx=before.width/after.width,sy=before.height/after.height;
     maxAnimation=panel.animate([
       {transformOrigin:'0 0',transform:`translate3d(${dx}px,${dy}px,0) scale(${sx},${sy})`},
       {transformOrigin:'0 0',transform:'translate3d(0,0,0) scale(1,1)'}
     ],{duration:maximizing?270:235,easing:'cubic-bezier(.22,.85,.23,1)',fill:'none'});
     const duration=maximizing?270:235;
     panel.querySelectorAll('.finder-panel-head,.finder-panel-content').forEach(el=>{
       const a=el.animate([{opacity:0,offset:0},{opacity:0,offset:.46},{opacity:1,offset:1}],{duration,easing:'ease-out'});a.id='af69-resize-content';
     });
     const animation=maxAnimation;animation.finished.catch(()=>{}).finally(()=>{if(maxAnimation===animation)maxAnimation=null;});
   }
 },true);
 // Alla chiusura il pannello torna all'orb. Alla nuova apertura il vecchio
 // controller lo colloca nuovamente vicino al launcher, mai nella vecchia posizione trascinata.
 launch.addEventListener('click',()=>{drag=null;panel.classList.remove('af67-dragging');});
})();
/* La scheda superiore Versioni deve seguire l'ultima versione effettivamente pubblicata. */
(()=>{'use strict';
 const box=document.getElementById('af58LatestVersion');if(!box)return;
 box.dataset.currentVersion='78';
 const label=box.querySelector('strong'),sub=box.querySelector('small');
 if(label)label.textContent='V78';
 if(sub)sub.textContent='FAQ, Finder e Navigatore rifiniti';
 box.setAttribute('aria-label','Apri i dettagli della versione V78');
})();
