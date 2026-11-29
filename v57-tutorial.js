/* AulaFinder V57 · Unica guida interattiva, otto tappe, demo del sito reale. */
(()=>{
 'use strict';
 const nested=new URLSearchParams(location.search).has('af52guide')||window.frameElement?.id==='af51LiveFrame';
 const HINT='aulafinder-v57-guide-state';
 const STEPS=[
  [{selector:'#searchInput',text:'Scrivi il nome di una classe, di un’aula o la sigla di un docente.'},
   {selector:'#searchForm .search-submit',text:'Premi Cerca per visualizzare i risultati.'},
   {selector:'#searchResults .result-card, #searchResults .result-choices, #searchResults',text:'Osserva l’intero risultato della ricerca. Se compaiono più risultati, scegli quello che ti interessa.'},
   {selector:'#resultsPage .back-link[data-page="home"], #mobileHomeButton, #sidebar .side-link[data-page="home"]',text:'Premi il pulsante Home per tornare alla schermata iniziale.'}],
  [{selector:'#orariPage .orari-category-tabs [data-schedule="classes"]',text:'Apri gli orari delle Classi.'},
   {selector:'#scheduleQuickSearch',text:'Cerca una classe e selezionala nei suggerimenti.'},
   {selector:'#scheduleContents',text:'Qui trovi l’orario completo della classe selezionata: materie, docenti e aule.'},
   {selector:'#orariPage .orari-category-tabs [data-schedule="rooms"]',text:'Passa agli orari delle Aule.'},
   {selector:'#scheduleQuickSearch',text:'Cerca un’aula e selezionala per consultarla.'},
   {selector:'#scheduleContents',text:'Questo è l’orario completo dell’aula, con le lezioni previste nei diversi giorni.'},
   {selector:'#orariPage .orari-category-tabs [data-schedule="teachers"]',text:'Passa agli orari dei Professori.'},
   {selector:'#scheduleQuickSearch',text:'Cerca un docente tramite la sigla, per esempio RO MA.'},
   {selector:'#scheduleContents',text:'Qui consulti l’orario settimanale del docente selezionato.'}],
  [{selector:'#orariPage .orari-category-tabs [data-schedule="freeRooms"]',text:'Apri Aule libere: visualizzi le aule senza lezioni previste.'},
   {selector:'#orariPage .orari-category-tabs [data-schedule="freeTeachers"]',text:'Apri Professori liberi: i docenti senza lezioni previste nell’ora scelta.'}],
  [{selector:'#navFrom',text:'Scrivi o seleziona l’aula di partenza.'},
   {selector:'#navTo',text:'Scrivi o seleziona l’aula di arrivo.'},
   {selector:'#navigatorForm .navigator-go',text:'Premi Mostra percorso e segui la linea lungo i corridoi.'}],
  [{selector:'#finderLaunch',text:'Premi l’orb di Finder, sulla destra, per aprire l’assistente.'},
   {selector:'#finderQuestion',text:'Scrivi una domanda, anche con parole tue, oppure usa il microfono.'},
   {selector:'#finderForm .finder-send',text:'Invia la domanda e consulta la risposta.'},
   {selector:'#finderClearChat',text:'Prova Svuota chat per cancellare i messaggi.'}],
  [{selector:'#piantinaPage .floor-options input[value="terra"]',text:'Seleziona un piano da esplorare.'},
   {selector:'#piantinaPage .plan-card:not([hidden]) svg g.room',text:'Tocca un’aula per evidenziarla e vedere le informazioni.'},
   {selector:'#piantinaPage .plan-card:not([hidden]) .af49-plan-expand',text:'Premi il pulsante Schermo intero della piantina.'},
   {selector:'#af49ZoomIn',text:'In schermo intero premi + per ingrandire; puoi usare anche due dita.'},
   {selector:'#af49ZoomOut',text:'Premi − per rimpicciolire. Poi puoi chiudere la vista ingrandita.'}],
  [{selector:'#versioniSearch',text:'Cerca una versione, per esempio V40, o una funzione come Finder.'},
   {selector:'#versioniList summary',text:'Apri una versione per leggere i cambiamenti e visualizzarne l’anteprima.'}],
  [{selector:'#menuButton',text:'Premi Menu per aprire il pannello laterale del sito.'},
   {selector:'#favoritesHeading',text:'Questa sezione contiene i Preferiti salvati.'},
   {selector:'#historyHeading',text:'Qui trovi la Cronologia delle ricerche.'},
   {selector:'.site-header .brand-title',text:'Osserva l’animazione della scritta AulaFinder.'},
   {selector:'#themeToggle',text:'Premi sole/luna per cambiare tema.'},
   {selector:'#siteFooter .team-member',text:'Infine, seleziona un ritratto per conoscere i creatori di AulaFinder.'}]
 ];
 const max=STEPS.length;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(nested){
  document.documentElement.classList.add('af57-demo','af55-inside-tour','af58-tour-slice');
  let step=0,phase=0,active=null,paintPending=false,footerTimer,footerFrame,internalScroll=false;
  const veils=Array.from({length:4},()=>{const v=document.createElement('div');v.className='af56-tour-veil';v.setAttribute('aria-hidden','true');document.body.append(v);return v;});
  const ring=document.createElement('div');ring.className='af56-tour-ring';ring.setAttribute('aria-hidden','true');document.body.append(ring);
  const secondRing=document.createElement('div');secondRing.className='af56-tour-ring af63-second-home-ring';secondRing.setAttribute('aria-hidden','true');secondRing.style.visibility='hidden';document.body.append(secondRing);
  function post(message,completed=false){try{parent.postMessage({type:HINT,step,phase,total:STEPS[step].length,message,completed},location.origin==='null'?'*':location.origin);}catch(_){}}
  function paint(){paintPending=false;
   if(!active?.isConnected||active?.closest('[hidden]')){veils.forEach(v=>v.style.visibility='hidden');ring.style.visibility='hidden';return;}
   const r=active.getBoundingClientRect(),w=innerWidth,h=innerHeight;
   if(!r.width||!r.height||r.bottom<0||r.top>h){veils.forEach(v=>v.style.visibility='hidden');ring.style.visibility='hidden';return;}
   const pad=4,l=Math.max(0,r.left-pad),t=Math.max(0,r.top-pad),right=Math.min(w,r.right+pad),bottom=Math.min(h,r.bottom+pad);
   [[0,0,w,t],[0,bottom,w,Math.max(0,h-bottom)],[0,t,l,Math.max(0,bottom-t)],[right,t,Math.max(0,w-right),Math.max(0,bottom-t)]].forEach((a,i)=>{const v=veils[i];v.style.cssText=`left:${a[0]}px;top:${a[1]}px;width:${a[2]}px;height:${a[3]}px;visibility:visible`});
   ring.style.cssText=`left:${l}px;top:${t}px;width:${Math.max(1,right-l)}px;height:${Math.max(1,bottom-t)}px;visibility:visible`;
   // Ultimo sottopassaggio della Ricerca: evidenzia sia Home del menu sia la freccia Home nei risultati.
   secondRing.style.visibility='hidden';
   if(step===0&&phase===3){
    const others=[...document.querySelectorAll('#resultsPage .back-link[data-page="home"],#mobileHomeButton,#sidebar .side-link[data-page="home"]')]
      .filter(el=>el!==active&&!el.closest('[hidden]')&&el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0);
    const other=others.find(el=>el.getBoundingClientRect().top>=0&&el.getBoundingClientRect().top<innerHeight);
    if(other){const a=other.getBoundingClientRect();secondRing.style.cssText=`left:${Math.max(0,a.left-4)}px;top:${Math.max(0,a.top-4)}px;width:${a.width+8}px;height:${a.height+8}px;visibility:visible`;}
   }

  }
  function requestPaint(){if(!paintPending){paintPending=true;requestAnimationFrame(paint);}}
  addEventListener('scroll',requestPaint,{passive:true});addEventListener('resize',requestPaint,{passive:true});
  document.addEventListener('transitionend',requestPaint,true);
  function clear(){if(active){active.classList.remove('af55-guide-target');active.removeAttribute('data-af55-hint');}secondRing.style.visibility='hidden';active=null;requestPaint();}
  function selectTarget(){const current=STEPS[step][phase];let el=[...document.querySelectorAll(current.selector)].find(node=>{const r=node.getBoundingClientRect();return !node.closest('[hidden]')&&r.width>0&&r.height>0;})||null;
   if(el?.closest('[hidden]'))el=null;
   if(!el && step===0&&phase===2)el=document.querySelector('#searchResults,#resultsPage');
   return el;
  }
  function reveal(el){if(!el)return;
   if(el.closest('#sidebar')){el.scrollIntoView({block:'center',behavior:'instant'});return;}
   if(el.id==='finderLaunch'||el.closest('#finderPanel')||el.closest('#af49MapViewer'))return;
   const r=el.getBoundingClientRect();const top=scrollY+r.top-Math.min(95,innerHeight*.19);
   window.scrollTo({top:Math.max(0,top),behavior:'instant'});
  }
  function activate(){clear();
   const current=STEPS[step][phase];
   if(step===1){const category=phase<3?'classes':phase<6?'rooms':'teachers';
    const chosen=document.querySelector('#orariPage .orari-category-tabs [aria-pressed="true"]');
    if(chosen?.dataset.schedule!==category)document.querySelector(`#orariPage [data-schedule="${category}"]`)?.click();
   }
   if(step===7&&phase>=1&&phase<=2&&!document.getElementById('sidebar')?.classList.contains('is-open'))document.getElementById('menuButton')?.click();
   if(step===7&&phase===3&&document.getElementById('sidebar')?.classList.contains('is-open'))document.getElementById('menuButton')?.click();
   active=selectTarget();if(active){active.classList.add('af55-guide-target');active.dataset.af55Hint=current.text;if(step!==7)reveal(active);}
   if(step===7){reveal(active);}
   requestPaint();setTimeout(requestPaint,100);post(current.text);
  }
  function advance(){
   if(phase<STEPS[step].length-1){phase++;setTimeout(activate,150);}
   else{clear();post('Passaggio completato! Proseguiamo alla funzione seguente.',true);}
  }
  function changePhase(n){phase=Math.max(0,Math.min(STEPS[step].length-1,Number(n)||0));
   if(step===4){const finder=document.getElementById('finderPanel');if(phase>0&&finder?.hidden)document.getElementById('finderLaunch')?.click();}
   requestAnimationFrame(()=>setTimeout(activate,105));
  }
  function footerBottom(){return Math.max(0,document.documentElement.scrollHeight-innerHeight);}
  function scheduleFooterReturn(){if(step!==7)return;clearTimeout(footerTimer);footerTimer=setTimeout(()=>{
   if(step!==7||phase<3||internalScroll)return;cancelAnimationFrame(footerFrame);
   const start=scrollY,dest=footerBottom();if(Math.abs(start-dest)<2)return;
   if(reduced()){window.scrollTo(0,dest);return;}
   const begin=performance.now();internalScroll=true;const tick=now=>{const t=Math.min(1,(now-begin)/1100),ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    window.scrollTo(0,start+(dest-start)*ease);if(t<1&&step===7)footerFrame=requestAnimationFrame(tick);else internalScroll=false;};footerFrame=requestAnimationFrame(tick);
  },1250);}
  addEventListener('scroll',()=>{if(!internalScroll)scheduleFooterReturn();},{passive:true});
  document.addEventListener('click',e=>{
   if(!e.isTrusted)return;
   // La guida è una demo: niente favoriti, cronologia, uscite da navigazione o Admin.
   const unsafe=e.target.closest('.favorite-toggle,[data-fav-open],[data-fav-remove],#clearHistoryButton,#clearFavoritesButton,.room-actions [data-map-action],#af54MapNavigate,#af54MapSchedule,[data-page="admin"]');
   if(unsafe){e.preventDefault();e.stopImmediatePropagation();return;}
   // Piantine: la stanza può essere selezionata, ma i link a Orari/Navigatore sono bloccati.
   if(step===5&&e.target.closest('[data-map-action],#af54MapNavigate,#af54MapSchedule')){e.preventDefault();e.stopImmediatePropagation();return;}
   const clicked=e.target.closest('button,input,select,summary,svg g.room');
   if(!clicked||!active)return;
   // La ricerca nelle categorie degli Orari deve concludersi con la scelta di un risultato.
   if(step===1&&[1,4,7].includes(phase)&&clicked.closest('[data-schedule-search-id]')){
     setTimeout(advance,100);return;
   }
   if(step===0&&phase===2&&clicked.closest('#searchResults [data-choice], #searchResults button')){
     setTimeout(advance,110);return;
   }
   if(step===0&&phase===3&&clicked.closest('#resultsPage .back-link[data-page="home"],#mobileHomeButton,#sidebar .side-link[data-page="home"]')){setTimeout(advance,120);return;}
   if(step===7&&phase===0&&clicked.closest('#menuButton')){setTimeout(advance,120);return;}
   if(step===7&&phase>0&&phase<3)return; // preferiti/cronologia: guida visiva, non uscire dalla demo
   const match=clicked===active||active.contains(clicked)||clicked.contains(active);
   if(!match)return;
   if(['#searchInput','#scheduleQuickSearch','#navFrom','#navTo','#finderQuestion','#versioniSearch'].includes(STEPS[step][phase].selector))return;
   if(clicked.matches('input,select'))return; // il cambio è gestito da change; nessun doppio avanzamento
   if(step===0&&phase===0&&clicked.closest('#searchForm .search-submit'))return;
   if(step===4&&phase===0)setTimeout(()=>{if(!document.getElementById('finderPanel')?.hidden)advance();},80);
   else if(step===0&&phase===1)setTimeout(()=>advance(),120);
   else advance();
  },true);
  // Durante la digitazione non passare mai alla tappa seguente automaticamente.
  // La lezione è completata solo dopo submit/selezione; la freccia resta disponibile.
  document.addEventListener('focusout',e=>{
    if(!e.isTrusted||e.target!==active)return;
    const sel=STEPS[step][phase].selector;
    if(sel==='#searchInput'&&step===0&&phase===0&&e.target.value.trim().length>=2){
      setTimeout(()=>{if(step===0&&phase===0)advance();},160);
    }
    if(['#navFrom','#navTo','#finderQuestion','#versioniSearch'].includes(sel)&&e.target.value.trim().length>=2){
      setTimeout(()=>{if(e.target.value.trim())advance();},190);
    }
  },true);
  document.addEventListener('submit',e=>{
    if(!e.isTrusted)return;
    if(step===0&&e.target.id==='searchForm'&&document.getElementById('searchInput')?.value.trim()){
      setTimeout(()=>{if(step===0){phase=2;activate();}},160);
    }
    if(step===3&&e.target.id==='navigatorForm'&&phase===2)setTimeout(advance,170);
    if(step===4&&e.target.id==='finderForm'&&phase===2)setTimeout(advance,160);
  },true);
  document.addEventListener('change',e=>{
    if(!e.isTrusted)return;
    if(step===1&&[1,4,7].includes(phase)&&e.target.id==='scheduleEntity')setTimeout(advance,110);
    else if(e.target===active&&e.target.matches('select,input[type="checkbox"]'))setTimeout(advance,100);
  },true);
  addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent)return;
   if(e.data?.type==='aulafinder-v57-guide-step'){
    step=Math.max(0,Math.min(max-1,Number(e.data.step)||0));phase=0;clearTimeout(footerTimer);cancelAnimationFrame(footerFrame);
    if(step!==5&&!document.getElementById('af49MapViewer')?.hidden)document.getElementById('af49ViewerClose')?.click();
    if(step!==4&&!document.getElementById('finderPanel')?.hidden)document.getElementById('finderClose')?.click();
    setTimeout(activate,145);
   }
   if(e.data?.type==='aulafinder-v57-set-phase')changePhase(e.data.phase);
  });
  requestAnimationFrame(()=>activate());
  return;
 }
 const page=document.getElementById('tutorialPage'),frame=document.getElementById('af51LiveFrame');
 if(!page||!frame)return;
 const tabs=[...page.querySelectorAll('[data-tutorial-select]')],prev=document.getElementById('tutorialPrev'),next=document.getElementById('tutorialNext');
 const head=document.getElementById('af51LiveGuideTitle'),desc=document.getElementById('af52GuideDescription'),progress=document.getElementById('tutorialProgressBar'),fill=document.getElementById('tutorialProgressFill');
 const counter=document.getElementById('tutorialProgressCount'),no=document.getElementById('af52GuideStepNumber');
 const names=['Ricerca','Orari','Disponibilità','Navigatore','Finder','Piantine','Versioni','Altre funzioni'];
 const descriptions=[
  'Cerca una classe, un’aula o un docente tramite la sua sigla. Per esempio RO MA indica Rossi Mario (cognome, poi nome). Apri il risultato e prova a tornare alla Home.',
  'Scopri gli orari delle Classi, delle Aule e dei Professori. Per ogni categoria usa la ricerca senza perdere il contesto.',
  'Confronta Aule libere e Professori liberi senza cambiare per forza giorno o ora.',
  'Indica la partenza e la destinazione: il navigatore mostra il percorso schematico.',
  'Apri Finder dall’orb ancorato nella parte bassa dello schermo, fai una domanda e prova a cancellare la conversazione.',
  'Scegli il piano, seleziona un’aula e prova l’ingrandimento. Non puoi uscire dalla guida andando ad altre sezioni.',
  'Cerca una versione, aprila ed esplora la sua anteprima storica.',
  'Apri il Menu e scopri Preferiti e Cronologia. Osserva il marchio, prova il cambio tema e conosci i creatori nel footer.'
 ];
 const guide=document.getElementById('af52LiveGuide'),holder=frame.closest('.af51-live-frame');
 holder?.classList.add('af55-natural-crop');
 const toolbar=document.createElement('div');toolbar.className='af55-guide-toolbar af56-guide-toolbar';toolbar.setAttribute('aria-label','Istruzioni del sottopassaggio');
 toolbar.innerHTML='<div class="af56-guide-copy"><strong class="af56-guide-label">ORA TOCCA A TE</strong><span id="af55GuideHint" role="status" aria-live="polite">Usa il controllo evidenziato nella demo.</span></div><nav class="af56-substep-nav" aria-label="Sottopassaggi"><button id="af56PhasePrev" type="button" aria-label="Indietro di un sottopassaggio">‹</button><output id="af56PhaseCount">1 / 3</output><button id="af56PhaseNext" type="button" aria-label="Avanti di un sottopassaggio">›</button></nav>';
 holder?.before(toolbar);
 const hint=toolbar.querySelector('#af55GuideHint'),pp=toolbar.querySelector('#af56PhasePrev'),pn=toolbar.querySelector('#af56PhaseNext'),pnCount=toolbar.querySelector('#af56PhaseCount');
 let step=0,phase=0;
 function paintParent(){tabs.forEach((b,i)=>{b.classList.toggle('is-active',i===step);b.setAttribute('aria-selected',String(i===step));b.tabIndex=i===step?0:-1;});
  head.textContent=names[step];desc.textContent=descriptions[step];no.textContent=String(step+1).padStart(2,'0')+' / 08';counter.textContent=(step+1)+' / 8';
  progress?.setAttribute('aria-valuenow',String(step+1));if(fill)fill.style.width=((step+1)/max*100)+'%';
  prev.disabled=step===0;next.textContent=step===max-1?'Ricomincia ↻':'Avanti →';
  pp.disabled=phase===0;pn.disabled=false;pn.classList.toggle('af61-to-next',phase===STEPS[step].length-1);pn.setAttribute('aria-label',phase===STEPS[step].length-1?'Continua alla funzione successiva':'Avanti di un sottopassaggio');
  pnCount.textContent=(phase+1)+' / '+STEPS[step].length;
 }
 const send=()=>frame.contentWindow?.postMessage({type:'aulafinder-v57-guide-step',step},location.origin==='null'?'*':location.origin);
 function place(){
  if(page.hidden)return;
  const rect=guide?.getBoundingClientRect();if(!rect)return;
  // Il tutorial deve rimanere visibile dopo Avanti/Indietro anche su mobile.
  const y=Math.max(0,scrollY+rect.top-10);
  if(rect.top<0||rect.top>innerHeight*.55)window.scrollTo({top:y,behavior:reduced()?'instant':'smooth'});
 }
 function show(n){step=Math.max(0,Math.min(max-1,n));phase=0;paintParent();send();requestAnimationFrame(place);}
 tabs.forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.tutorialSelect))));
 prev.addEventListener('click',()=>show(step-1));next.addEventListener('click',()=>show(step===max-1?0:step+1));
 function setPhase(n){phase=Math.max(0,Math.min(STEPS[step].length-1,n));paintParent();frame.contentWindow?.postMessage({type:'aulafinder-v57-set-phase',phase},location.origin==='null'?'*':location.origin);place();}
 pp.addEventListener('click',()=>setPhase(phase-1));pn.addEventListener('click',()=>{if(phase>=STEPS[step].length-1)show(step===max-1?0:step+1);else setPhase(phase+1);});
 addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.type!==HINT||e.data.step!==step)return;
  phase=Math.max(0,Math.min(STEPS[step].length-1,Number(e.data.phase)||0));hint.textContent=e.data.message;paintParent();
  if(e.data.completed){hint.textContent='Passaggio concluso. Premi ancora la freccia dei sottopassaggi per continuare.';}
 });
 frame.addEventListener('load',send);
 new MutationObserver(()=>{if(!page.hidden){send();place();}}).observe(page,{attributes:true,attributeFilter:['hidden']});
 paintParent();
})();
