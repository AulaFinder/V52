/* AulaFinder V66 — una sola guida interattiva sulle vere sezioni AulaFinder.
 * Nessuna finta pagina; tutte le tappe richiedono un'azione esplicita, oppure
 * la lettura del contenuto indicato. Tutti i controlli esterni alla tappa
 * sono temporaneamente non attivabili nella copia dimostrativa.
 */
(()=>{'use strict';
 const P=(selector,hint,kind='click')=>({selector,hint,kind});
 const STEPS=[
 {name:'Ricerca',page:'home',intro:'Esegui una ricerca reale, leggi il risultato e torna alla Home.',phases:[
   P('#searchInput','Scrivi almeno tre caratteri di una classe, aula o docente.','input'),
   P('#searchForm .search-submit','Premi Cerca per aprire il risultato.','submit-search'),
   P('#searchResults .result-card, #searchResults .result-choices, #resultsPage .page-topline','Osserva l’intero risultato della ricerca.','observe'),
   P('#resultsPage .back-link[data-page="home"],#mobileHomeButton','Premi Home per tornare alla schermata iniziale.')
 ]},
 {name:'Orari',page:'orari',intro:'Prova gli orari delle Classi, delle Aule e dei Professori.',phases:[
   P('#orariPage .orari-category-tabs [data-schedule="classes"]','Seleziona Classi.'),
   P('#scheduleQuickSearch','Scrivi almeno due caratteri della classe.','input'),
   P('#scheduleQuickResults [data-schedule-search-id],#scheduleEntity','Seleziona la classe nei risultati o nel menu.','choice'),
   P('#scheduleContents .result-card,#scheduleContents','Consulta il suo orario completo.','observe'),
   P('#orariPage .orari-category-tabs [data-schedule="rooms"]','Passa ad Aule.'),
   P('#scheduleQuickSearch','Scrivi almeno due caratteri del codice di un’aula.','input'),
   P('#scheduleQuickResults [data-schedule-search-id],#scheduleEntity','Seleziona l’aula da consultare.','choice'),
   P('#scheduleContents .result-card,#scheduleContents','Osserva l’orario completo dell’aula.','observe'),
   P('#orariPage .orari-category-tabs [data-schedule="teachers"]','Passa a Professori.'),
   P('#scheduleQuickSearch','Scrivi almeno due caratteri della sigla o del nome di un docente.','input'),
   P('#scheduleQuickResults [data-schedule-search-id],#scheduleEntity','Seleziona il docente trovato.','choice'),
   P('#scheduleContents .result-card,#scheduleContents','Osserva il calendario settimanale del docente.','observe')
 ]},
 {name:'Disponibilità',page:'orari',intro:'Consulta le disponibilità ricavate dagli orari pubblicati.',phases:[
   P('#orariPage .orari-category-tabs [data-schedule="freeRooms"]','Apri Aule libere.'),
   P('#scheduleContents','Osserva le aule senza lezione prevista.','observe'),
   P('#orariPage .orari-category-tabs [data-schedule="freeTeachers"]','Apri Professori liberi.'),
   P('#scheduleContents','Osserva i docenti senza lezione prevista.','observe')
 ]},
 {name:'Navigatore',page:'navigator',intro:'Imposta due aule e visualizza il percorso nei corridoi.',phases:[
   P('#navFrom','Inserisci un punto di partenza, per esempio P.03.','input'),
   P('#navTo','Inserisci la destinazione, per esempio Palestra.','input'),
   P('#navigatorForm .navigator-go','Premi Mostra percorso.','submit-route'),
   P('#navRouteResult:not([hidden])','Osserva la linea e i marcatori del percorso.','observe')
 ]},
 {name:'Finder',page:'home',intro:'Apri Finder dalla Home e prova una vera conversazione.',phases:[
   P('#finderLaunch','Apri Finder premendo l’orb luminoso.'),
   P('#finderQuestion','Scrivi una domanda, per esempio «Cosa c’è domani?».','input'),
   P('#finderForm .finder-send','Invia la domanda a Finder.','submit-finder'),
   P('#finderConversation .finder-message-assistant:last-child','Leggi la risposta di Finder.','observe'),
   P('#finderClearChat','Prova il comando Svuota chat.')
 ]},
 {name:'Piantine',page:'piantina',intro:'Esplora una piantina, seleziona un’aula e prova lo schermo intero.',phases:[
   P('#piantinaPage .floor-option','Scegli il piano da visualizzare.'),
   P('#piantinaPage .plan-card:not([hidden]) svg g.room','Seleziona un’aula dalla piantina.'),
   P('#piantinaPage .plan-card:not([hidden]) .af49-plan-expand','Apri la piantina a schermo intero.'),
   P('#af49ZoomIn','Premi + per ingrandire la piantina.'),
   P('#af49ZoomOut','Premi − per rimpicciolirla.'),
   P('#af49ViewerClose','Chiudi lo schermo intero.')
 ]},
 {name:'Versioni',page:'versioni',intro:'Cerca una versione e apri la relativa scheda.',phases:[
   P('#versioniSearch','Scrivi V50 oppure una funzione da cercare.','input'),
   P('#versioniList summary','Apri una scheda con le informazioni del rilascio.')
 ]},
 {name:'Altre funzioni',page:'home',intro:'Scopri menu, preferiti, cronologia, temi, logo e creatori.',phases:[
   P('#menuButton','Apri il Menu laterale.'),
   P('#sidebar .favorites-block,#sidebar #favoritesHeading','Individua la sezione Preferiti.','observe'),
   P('#sidebar .history-block,#sidebar #historyHeading','Individua la Cronologia.','observe'),
   P('#themeToggle','Prova il cambio tra tema chiaro e scuro.'),
   P('#logoButton','Ingrandisci il logo originale AulaFinder.'),
   P('#siteFooter .team-member','Scorri al footer e seleziona uno dei creatori.')
 ]}
 ];
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const nested=new URLSearchParams(location.search).has('af66guide');
 const sameOrigin=location.origin!=='null'?location.origin:'*';
 if(nested){
   const root=document.documentElement;root.classList.add('af66-demo');
   const ring=document.createElement('div');ring.className='af66-ring';ring.hidden=true;
   const veils=Array.from({length:4},()=>{const v=document.createElement('div');v.className='af66-veil';v.hidden=true;document.body.append(v);return v;});
   document.body.append(ring);
   let step=0,phase=0,target=null,done=false,token=0,frameScheduled=false;
   const current=()=>STEPS[step].phases[phase];
   const isVisible=el=>{if(!el||!el.isConnected||el.closest('[hidden]'))return false;
     const r=el.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(el).visibility!=='hidden';};
   function locate(){
     for(const el of document.querySelectorAll(current().selector))if(isVisible(el))return el;
     return null;
   }
   function signal(message=''){try{parent.postMessage({type:'af66-state',step,phase,done,found:!!target,message},sameOrigin);}catch(_){}}
   function navigate(page){
     if(window.AulaFinderBridge?.navigate?.(page))return;
     document.querySelector(`.side-link[data-page="${page}"]`)?.click();
   }
   function switchView(){
     const page=STEPS[step].page;
     if(step===0&&phase>=2)return; // Il risultato ricerca non va sostituito automaticamente.
     if(step===7&&phase>=1&&phase<=2){if(!document.getElementById('sidebar')?.classList.contains('is-open'))document.getElementById('menuButton')?.click();}
     else if(step===7&&phase>2){if(document.getElementById('sidebar')?.classList.contains('is-open'))document.getElementById('menuButton')?.click();}
     const visible=document.getElementById(page+'Page');
     if(visible?.hidden)navigate(page);
     if(step!==4&&!document.getElementById('finderPanel')?.hidden)document.getElementById('finderClose')?.click();
     if(step!==5&&!document.getElementById('af49MapViewer')?.hidden)document.getElementById('af49ViewerClose')?.click();
     root.dataset.af66Step=String(step);root.dataset.af52DemoStep=String(step);
   }
   function reveal(el){
     if(!el)return;
     const r=el.getBoundingClientRect();
     if(r.top<20||r.bottom>innerHeight-35){
       el.scrollIntoView({block:'center',inline:'nearest',behavior:'smooth'});
     }
   }
   function draw(){
     frameScheduled=false;
     if(!target||!isVisible(target)){ring.hidden=true;veils.forEach(v=>v.hidden=true);return;}
     const r=target.getBoundingClientRect();
     if(r.bottom<0||r.top>innerHeight){ring.hidden=true;veils.forEach(v=>v.hidden=true);return;}
     const p=5,l=clamp(r.left-p,0,innerWidth),t=clamp(r.top-p,0,innerHeight),right=clamp(r.right+p,0,innerWidth),bottom=clamp(r.bottom+p,0,innerHeight);
     const rects=[[0,0,innerWidth,t],[0,bottom,innerWidth,Math.max(0,innerHeight-bottom)],[0,t,l,Math.max(0,bottom-t)],[right,t,Math.max(0,innerWidth-right),Math.max(0,bottom-t)]];
     veils.forEach((v,i)=>{const a=rects[i];v.hidden=false;v.style.left=a[0]+'px';v.style.top=a[1]+'px';v.style.width=a[2]+'px';v.style.height=a[3]+'px';});
     ring.hidden=false;ring.style.left=l+'px';ring.style.top=t+'px';ring.style.width=Math.max(2,right-l)+'px';ring.style.height=Math.max(2,bottom-t)+'px';
   }
   const paint=()=>{if(!frameScheduled){frameScheduled=true;requestAnimationFrame(draw);}};
   function markDone(){if(done)return;done=true;signal('Passaggio completato. Premi la freccia avanti per continuare.');}
   function activate(){
     const id=++token;done=false;target=null;ring.hidden=true;veils.forEach(v=>v.hidden=true);
     switchView();
     setTimeout(()=>{
       if(id!==token)return;
       target=locate();if(target)reveal(target);
       const recheck=(attempt=0)=>{
         if(id!==token)return;
         target=locate();paint();
         if(target){if(current().kind==='observe')markDone();else signal();}
         else if(attempt<15)setTimeout(()=>recheck(attempt+1),170);
         else signal('Non trovo il controllo in questa schermata. Usa Indietro per ripristinare il passaggio.');
       };
       setTimeout(()=>recheck(),170);
     },150);
   }
   function setGuide(s,p){step=clamp(Number(s)||0,0,STEPS.length-1);phase=clamp(Number(p)||0,0,STEPS[step].phases.length-1);activate();}
   function within(el,rootEl){return !!rootEl && (el===rootEl||rootEl.contains(el)||el.contains(rootEl));}
   function isAllowed(el){
     if(!target)return false;
     if(current().kind==='observe')return false;
     // Le opzioni di suggerimento e i menu collegati al campo corrente sono ammesse.
     if(current().kind==='input'){
       if(within(el,target))return true;
       if(target.id==='navFrom'||target.id==='navTo')return !!el.closest('.nav-input-suggestions');
       if(target.id==='scheduleQuickSearch')return !!el.closest('#scheduleQuickResults');
       if(target.id==='searchInput')return !!el.closest('#searchSuggestions');
       return false;
     }
     if(current().kind==='choice')return !!el.closest('#scheduleQuickResults [data-schedule-search-id],#scheduleEntity');
     return within(el,target);
   }
   document.addEventListener('click',e=>{
     if(!e.isTrusted)return;
     const clicked=e.target;
     if(!isAllowed(clicked)){
       e.preventDefault();e.stopImmediatePropagation();
       if(target)reveal(target);
       return;
     }
     const kind=current().kind;
     if(kind==='click'||kind==='choice'){
       setTimeout(()=>{if(kind==='choice'&&clicked.closest('#scheduleEntity'))return;markDone();},180);
     }
   },true);
   document.addEventListener('input',e=>{
     if(!e.isTrusted)return;
     if(current().kind==='input'&&within(e.target,target)){
       // Non avanziamo appena si scrivono due lettere: il visitatore decide quando continuare.
       const required=e.target.id==='searchInput'?3:2;
       if(String(e.target.value||'').trim().length>=required)markDone();
     }
   },true);
   document.addEventListener('change',e=>{
     if(!e.isTrusted)return;
     if(current().kind==='choice'&&e.target.id==='scheduleEntity')markDone();
   },true);
   document.addEventListener('submit',e=>{
     if(!e.isTrusted)return;
     const expected={'submit-search':'searchForm','submit-route':'navigatorForm','submit-finder':'finderForm'}[current().kind];
     if(expected!==e.target.id){e.preventDefault();e.stopImmediatePropagation();return;}
     if(expected==='searchForm'&&!document.getElementById('searchInput')?.value.trim()){
       e.preventDefault();e.stopImmediatePropagation();return;
     }
     setTimeout(markDone,240);
   },true);
   document.addEventListener('keydown',e=>{
     if(!e.isTrusted||e.key==='Tab'||e.key==='Escape')return;
     if((e.key==='Enter'||e.key===' ')&&!isAllowed(e.target)&&e.target.closest('button,a,[role="button"],summary')){
       e.preventDefault();e.stopImmediatePropagation();
     }
   },true);
   window.addEventListener('message',e=>{
     if(location.origin!=='null'&&e.origin!==location.origin)return;
     if(e.source!==parent||e.data?.type!=='af66-command')return;
     setGuide(e.data.step,e.data.phase);
   });
   addEventListener('resize',paint,{passive:true});addEventListener('scroll',paint,{passive:true,capture:true});
   document.addEventListener('transitionend',paint,true);
   window.addEventListener('load',()=>setGuide(0,0));
   return;
 }
 const page=document.getElementById('tutorialPage'),frame=document.getElementById('af51LiveFrame');
 if(!page||!frame)return;
 const holder=frame.closest('.af51-live-frame');holder?.classList.add('af65-native-frame');
 page.querySelectorAll('.af55-guide-toolbar,.af56-guide-toolbar,.af54-guide-controls,.af65-guide-toolbar').forEach(el=>el.remove());
 const toolbar=document.createElement('div');toolbar.className='af66-guide-toolbar';
 toolbar.innerHTML='<div class="af66-instruction" role="status" aria-live="polite"><small>PROVA TU · PASSO OBBLIGATORIO</small><span id="af66Hint"></span></div><div class="af66-subcontrols"><button type="button" id="af66Prev" aria-label="Sottopassaggio precedente">‹</button><output id="af66Count"></output><button type="button" id="af66Next" aria-label="Sottopassaggio successivo">›</button></div>';
 holder?.before(toolbar);
 const hint=toolbar.querySelector('#af66Hint'),prevPhase=toolbar.querySelector('#af66Prev'),nextPhase=toolbar.querySelector('#af66Next'),counter=toolbar.querySelector('#af66Count');
 const tabs=[...page.querySelectorAll('[data-tutorial-select]')];
 const mainPrev=document.getElementById('tutorialPrev'),mainNext=document.getElementById('tutorialNext');
 const title=document.getElementById('af51LiveGuideTitle'),desc=document.getElementById('af52GuideDescription');
 const bar=document.getElementById('tutorialProgressBar'),fill=document.getElementById('tutorialProgressFill'),countEl=document.getElementById('tutorialProgressCount'),no=document.getElementById('af52GuideStepNumber');
 let step=0,phase=0,loaded=false,maxOpen=0;
 const completed=STEPS.map(s=>s.phases.map(()=>false));
 const send=()=>{if(loaded)frame.contentWindow?.postMessage({type:'af66-command',step,phase},sameOrigin);};
 function paintParent(){
   const list=STEPS[step].phases,pass=completed[step][phase];
   tabs.forEach((b,i)=>{const selected=i===step;b.classList.toggle('is-active',selected);b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;b.disabled=i>maxOpen;});
   title&&(title.textContent=STEPS[step].name);desc&&(desc.textContent=STEPS[step].intro);
   if(no)no.textContent=String(step+1).padStart(2,'0')+' / '+String(STEPS.length).padStart(2,'0');
   if(countEl)countEl.textContent=(step+1)+' / '+STEPS.length;
   bar?.setAttribute('aria-valuenow',String(step+1));if(fill)fill.style.width=((step+1)/STEPS.length*100)+'%';
   if(mainPrev)mainPrev.disabled=step===0;
   if(mainNext){mainNext.disabled=!completed[step].every(Boolean);mainNext.textContent=step===STEPS.length-1?'Ricomincia ↻':'Avanti →';}
   prevPhase.disabled=phase===0;nextPhase.disabled=!pass;
   nextPhase.setAttribute('aria-label',phase===list.length-1?'Funzione completata, passa alla successiva':'Sottopassaggio successivo');
   counter.textContent=(phase+1)+' / '+list.length;
   hint.textContent=list[phase].hint+(pass?' ✓ Ora premi la freccia avanti.':'');
   hint.classList.toggle('af66-ok',pass);
 }
 function show(s,p=0){
   step=clamp(s,0,STEPS.length-1);phase=clamp(p,0,STEPS[step].phases.length-1);
   paintParent();send();
   if(!page.hidden)requestAnimationFrame(()=>{const r=toolbar.getBoundingClientRect();if(r.top<0||r.top>innerHeight-100)toolbar.scrollIntoView({block:'start',behavior:'smooth'});});
 }
 prevPhase.addEventListener('click',()=>show(step,phase-1));
 nextPhase.addEventListener('click',()=>{
   if(!completed[step][phase])return;
   if(phase<STEPS[step].phases.length-1)show(step,phase+1);
   else if(step<STEPS.length-1){maxOpen=Math.max(maxOpen,step+1);show(step+1,0);}
   else show(0,0);
 });
 mainPrev?.addEventListener('click',e=>{e.stopImmediatePropagation();if(step>0)show(step-1,0);},true);
 mainNext?.addEventListener('click',e=>{e.stopImmediatePropagation();if(!completed[step].every(Boolean))return;if(step<STEPS.length-1){maxOpen=Math.max(maxOpen,step+1);show(step+1,0);}else show(0,0);},true);
 tabs.forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();const n=Number(b.dataset.tutorialSelect);if(n<=maxOpen)show(n,0);},true));
 frame.addEventListener('load',()=>{loaded=true;send();});
 window.addEventListener('message',e=>{
   if(location.origin!=='null'&&e.origin!==location.origin)return;
   if(e.source!==frame.contentWindow||e.data?.type!=='af66-state')return;
   if(e.data.step!==step||e.data.phase!==phase)return;
   if(e.data.done)completed[step][phase]=true;
   paintParent();
   if(e.data.message&&!e.data.found)hint.textContent=e.data.message;
 });
 new MutationObserver(()=>{if(!page.hidden)send();}).observe(page,{attributes:true,attributeFilter:['hidden']});
 paintParent();
})();
