/* AulaFinder V67 — tutorial guidato sulle schermate REALI del sito.
 * Non duplica interfacce: un iframe mostra un ritaglio della sezione corrente.
 * Le azioni e le transizioni sono controllate in un unico punto; niente script
 * concorrenti o avanzamento automatico fra sottotappe.
 */
(()=>{'use strict';
 const select=(selector,tip,kind='click',detail='')=>({selector,tip,kind,detail});
 const STEPS=[
 {name:'Ricerca',page:'home',description:'Dalla Home al risultato: prova come trovare persone, classi o aule.',parts:[
   select('#searchInput','Scrivi il nome di una classe, un’aula o un professore. Puoi provare «4AS».','input','Inserisci una ricerca vera, senza un numero minimo artificiale di lettere.'),
   select('#searchForm .search-submit','Premi Cerca: AulaFinder usa il giorno e l’ora selezionati.','submit-search','Il microfono accanto al campo permette la dettatura sui browser compatibili.'),
   select('#resultsPage .result-detail,#resultsPage .result-card,#searchResults .result-card,#searchResults .result-detail,#resultsPage .page-topline','Questo è il risultato: trovi le informazioni e puoi raggiungere l’orario completo o la piantina.','observe','Leggi le informazioni della scheda; non occorre premere nuovamente Cerca.'),
   select('#resultsPage .back-link[data-page="home"],#mobileHomeButton,.side-link[data-page="home"]','Torna alla Home usando il comando Home o la freccia «← Home».','click','I comandi Home visibili sono evidenziati: entrambi riportano all’inizio.')
 ]},
 {name:'Orari',page:'orari',description:'Consulta i calendari di una classe, di un’aula e di un docente.',parts:[
   select('#orariPage [data-schedule="classes"]','Seleziona Classi per cercare l’orario di un gruppo.','click','Nel menu Orari trovi anche Aule, Professori e Disponibilità.'),
   select('#scheduleEntity','Apri l’elenco e scegli una classe, per esempio 4AS.','change','In alternativa puoi usare il campo di ricerca sopra il menu.'),
   select('#scheduleContents','Osserva l’orario della classe: materie, docenti e aule assegnate.','observe'),
   select('#orariPage [data-schedule="rooms"]','Adesso passa ad Aule.','click'),
   select('#scheduleEntity','Scegli un’aula nell’elenco.','change'),
   select('#scheduleContents','Qui puoi controllare quali classi utilizzano l’aula durante la settimana.','observe'),
   select('#orariPage [data-schedule="teachers"]','Passa a Professori.','click'),
   select('#scheduleEntity','Scegli un docente, tramite sigla o nome quando disponibile.','change'),
   select('#scheduleContents','Osserva il calendario settimanale del professore.','observe')
 ]},
 {name:'Disponibilità',page:'orari',description:'Verifica le aule e i professori senza lezione prevista, secondo gli orari caricati.',parts:[
   select('#orariPage [data-schedule="freeRooms"]','Apri Aule libere.','click','Le disponibilità dipendono da Giorno e Ora, ma non sono aggiornate in tempo reale.'),
   select('#scheduleContents','Questa lista mostra le aule senza lezione prevista.','observe'),
   select('#orariPage [data-schedule="freeTeachers"]','Apri Professori liberi.','click'),
   select('#scheduleContents','Questa lista mostra i docenti senza lezione prevista. Non indica la presenza fisica.','observe')
 ]},
 {name:'Navigatore',page:'navigator',description:'Calcola un percorso indicativo da un’aula a un’altra.',parts:[
   select('#navFrom','Scrivi il punto di partenza, per esempio P.03.','input','Puoi anche scegliere un’aula dalla piantina interattiva.'),
   select('#navTo','Scrivi la destinazione, per esempio Palestra.','input'),
   select('#navigatorForm .navigator-go','#Premi Mostra percorso.','submit-route','Il percorso segue i corridoi disegnati e non sostituisce le indicazioni di sicurezza.'),
   select('#navRouteResult:not([hidden])','Osserva partenza, arrivo e linea del percorso sulla mappa.','observe'),
   select('#navPickerMap,#navigatorPage .navigator-map','#Nella mappa puoi individuare visivamente gli ambienti e le scale.','observe','Per emergenze ed evacuazioni segui sempre la segnaletica reale.')
 ]},
 {name:'Finder',page:'home',description:'Prova una conversazione con l’assistente scolastico.',parts:[
   select('#finderLaunch','Apri Finder premendo il suo orb luminoso.','click','L’assistente usa gli orari presenti nel sito e non dati in diretta.'),
   select('#finderClass','Scegli la tua classe per ricevere risposte personalizzate.','change'),
   select('#finderQuestion','Scrivi una domanda, per esempio «Cosa c’è domani?».','input','Puoi usare anche il microfono, se il browser lo supporta.'),
   select('#finderForm .finder-send','Invia la domanda.','submit-finder'),
   select('#finderConversation .finder-message-assistant:last-child','Leggi la risposta. Finder può aiutarti con orari, aule, disponibilità e funzioni del sito.','observe'),
   select('#finderClearChat','Prova Svuota chat per ripartire da una conversazione pulita.','click'),
   select('#finderExpand','Prova a ingrandire o ridurre la finestra Finder.','click','Puoi spostare la finestra trascinando la sua intestazione; l’orb resta al suo posto.'),
   select('#finderClose','Chiudi Finder: la finestra ritorna al suo orb.','click')
 ]},
 {name:'Piantine',page:'piantina',description:'Scegli un piano, un’aula e usa la visualizzazione ingrandita.',parts:[
   select('#piantinaPage .floor-option','Attiva un piano della scuola usando la relativa casella.','floor','Se un piano è già attivo, puoi sceglierne un altro. Deve rimanerne almeno uno selezionato.'),
   select('#piantinaPage .plan-card:not([hidden]) svg g.room','Seleziona un’aula direttamente sulla piantina.','click','Le aule sono riconoscibili dal codice e dal colore della selezione.'),
   select('#piantinaPage .plan-card:not([hidden]) .af49-plan-expand','Apri la piantina a schermo intero.','click','La selezione dell’aula resta disponibile anche nella vista ingrandita.'),
   select('#af49ZoomIn','Premi + per ingrandire.','click','Su smartphone è disponibile anche il gesto a due dita.'),
   select('#af49ZoomOut','Premi − per rimpicciolire.','click'),
   select('#af49ViewerClose','Chiudi lo schermo intero.','click','Puoi anche usare Portami qui e Vedi orario sull’aula scelta.')
 ]},
 {name:'Versioni',page:'versioni',description:'Scopri come è cambiata AulaFinder durante lo sviluppo.',parts:[
   select('#versioniSearch','Cerca una versione, per esempio «V50».','input'),
   select('#versioniList summary','Apri una scheda per leggere le modifiche della versione.','click'),
   select('#versioniList details[open]','Leggi le informazioni e usa l’anteprima della Home storica, quando disponibile.','observe')
 ]},
 {name:'Altre funzioni',page:'home',description:'Tema, marchio, Preferiti, Cronologia e informazioni sugli autori.',parts:[
   select('#themeToggle','Prova il passaggio fra tema chiaro e tema scuro.','click','Al primo accesso il tema segue normalmente le impostazioni del dispositivo.'),
   select('.site-header .brand-title','Clicca la scritta AulaFinder: avvii o interrompi l’orbita luminosa.','click','L’animazione rimane attiva anche quando togli il mouse.'),
   select('#logoButton','Clicca il logo per ingrandirlo.','click'),
   select('#logoDialog','Osserva il logo ingrandito. Premi Esc o tocca fuori per chiuderlo.','observe'),
   select('#menuButton','Apri il Menu.','click'),
   select('#sidebar .favorites-block,#favoritesList','Qui trovi i Preferiti: puoi salvare una scheda con la stella.','observe','Le scelte salvate restano su questo dispositivo.'),
   select('#sidebar .history-block,#historyList','Qui trovi la Cronologia delle ricerche recenti.','observe','Puoi riaprire una ricerca effettuata in precedenza.'),
   select('#siteFooter .team-member','In fondo alla pagina sono presenti i creatori di AulaFinder. Prova a selezionarne uno.','click','Il pulsante Admin è riservato ai responsabili e non fa parte del tutorial.')
 ]}
 ];
 // Fix typo display names only; the tutorial keeps all original site labels.
 for(const s of STEPS)for(const p of s.parts)if(p.tip.startsWith('#'))p.tip=p.tip.slice(1);
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const nested=new URLSearchParams(location.search).has('af67guide');
 const origin=location.origin!=='null'?location.origin:'*';
 if(nested){
   const root=document.documentElement;root.classList.add('af67-demo');
   const veils=[0,1,2,3].map(()=>{const v=document.createElement('div');v.className='af67-veil';v.hidden=true;document.body.append(v);return v;});
   const ring=document.createElement('div');ring.className='af67-ring';ring.hidden=true;document.body.append(ring);
   let step=0,part=0,done=false,targets=[],token=0,pending=false;
   const phase=()=>STEPS[step].parts[part];
   function visible(el){
     if(!el||!el.isConnected||el.closest('[hidden]'))return false;
     const r=el.getBoundingClientRect();const cs=getComputedStyle(el);
     return r.width>3&&r.height>3&&cs.display!=='none'&&cs.visibility!=='hidden';
   }
   function findTargets(){
     const found=[];for(const selector of phase().selector.split(',')){
       let all=[];try{all=[...document.querySelectorAll(selector.trim())];}catch(_){}
       for(const el of all){if(visible(el)&&!found.includes(el))found.push(el);}
     }
     return found;
   }
   function signal(message='',missing=false){
     try{parent.postMessage({type:'af67-state',step,part,done,found:targets.length>0,missing,message},origin);}catch(_){}
   }
   function hideRing(){ring.hidden=true;veils.forEach(v=>v.hidden=true);document.querySelectorAll('.af67-target').forEach(el=>el.classList.remove('af67-target'));}
   function paint(){
     pending=false;const el=targets.find(visible);
     if(!el){hideRing();return;}
     targets.forEach(x=>{if(visible(x))x.classList.add('af67-target');});
     const r=el.getBoundingClientRect();
     if(r.bottom<0||r.top>innerHeight){ring.hidden=true;veils.forEach(v=>v.hidden=true);return;}
     const pad=7,l=clamp(r.left-pad,0,innerWidth),t=clamp(r.top-pad,0,innerHeight),rr=clamp(r.right+pad,0,innerWidth),bb=clamp(r.bottom+pad,0,innerHeight);
     ring.hidden=false;ring.style.left=l+'px';ring.style.top=t+'px';ring.style.width=Math.max(2,rr-l)+'px';ring.style.height=Math.max(2,bb-t)+'px';
     const a=[[0,0,innerWidth,t],[0,bb,innerWidth,Math.max(0,innerHeight-bb)],[0,t,l,Math.max(0,bb-t)],[rr,t,Math.max(0,innerWidth-rr),Math.max(0,bb-t)]];
     veils.forEach((v,i)=>{v.hidden=false;v.style.left=a[i][0]+'px';v.style.top=a[i][1]+'px';v.style.width=a[i][2]+'px';v.style.height=a[i][3]+'px';});
   }
   const schedulePaint=()=>{if(!pending){pending=true;requestAnimationFrame(paint);}};
   function reveal(el){
     if(!el)return;
     const r=el.getBoundingClientRect();
     // Centratura intelligente: inquadra il controllo e il suo contesto immediato.
     if(r.top<innerHeight*.21||r.bottom>innerHeight*.79){
       const targetY=window.scrollY+r.top-innerHeight*.37;
       window.scrollTo({top:Math.max(0,targetY),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
     }
     schedulePaint();setTimeout(schedulePaint,260);setTimeout(schedulePaint,650);
   }
   function finish(){if(done)return;done=true;signal('Passaggio completato: usa la freccia avanti.');}
   function go(page){window.AulaFinderBridge?.navigate?.(page);}
   function arrange(){
     root.dataset.af67Step=String(step);root.dataset.af66Step=String(step);root.dataset.af52DemoStep=String(step);
     const page=STEPS[step].page;
     if(step===0&&part>=2){} // risultati: non tornare alla Home mentre li stai leggendo
     else if(step===4&&part>0){} // Finder deve restare aperto e con la chat visibile
     else if(step===5&&part>0){} // conservare la selezione delle piantine
     else if(step===7&&part>0){} // azioni collegate a tema, logo e menu
     else if(document.getElementById(page+'Page')?.hidden)go(page);
     if(step===2&&part===0)window.AulaFinderBridge?.schedule?.('freeRooms');
     if(step===1&&part===0)window.AulaFinderBridge?.schedule?.('classes');
     if(step!==4&&!document.getElementById('finderPanel')?.hidden)document.getElementById('finderClose')?.click();
     if(step!==5&&!document.getElementById('af49MapViewer')?.hidden)document.getElementById('af49ViewerClose')?.click();
     if(step===7&&part>=4&&document.getElementById('logoDialog')?.open)document.getElementById('logoDialog').close();
     if(step===7&&part>=5){
       const side=document.getElementById('sidebar');
       if(side&&!side.classList.contains('is-open'))document.getElementById('menuButton')?.click();
     }
     if(step===7&&part>=7){
       const sidebar=document.getElementById('sidebar');if(sidebar?.classList.contains('is-open'))document.getElementById('menuButton')?.click();
       document.querySelector('#siteFooter')?.scrollIntoView({block:'end'});
     }
   }
   function activate(){
     const id=++token;hideRing();done=false;targets=[];
     arrange();
     const retry=n=>{
       if(id!==token)return;
       targets=findTargets();
       if(targets.length){
         reveal(targets[0]);
         // Lettura = informazione visibile. Anche qui si passa solo premendo Avanti.
         if(phase().kind==='observe')finish();else signal();
       }else if(n<21)setTimeout(()=>retry(n+1),140);
       else signal('Questa funzione non è disponibile nella schermata attuale. Puoi saltare soltanto questo sottopassaggio.',true);
     };
     setTimeout(()=>retry(0),170);
   }
   function setGuide(s,p){step=clamp(Number(s)||0,0,STEPS.length-1);part=clamp(Number(p)||0,0,STEPS[step].parts.length-1);activate();}
   function included(clicked,el){return !!el&&(el===clicked||el.contains(clicked)||clicked.contains(el));}
   function allowed(clicked){
     if(!targets.length)return false;
     if(phase().kind==='observe')return false;
     if(targets.some(t=>included(clicked,t)))return true;
     if(phase().kind==='input'){
       const el=targets[0];
       if(el?.id==='navFrom'||el?.id==='navTo')return !!clicked.closest('.nav-input-suggestions');
       if(el?.id==='searchInput')return !!clicked.closest('#searchSuggestions');
       if(el?.id==='finderQuestion')return !!clicked.closest('#finderPrompts');
     }
     if(phase().kind==='change'&&targets[0]?.id==='scheduleEntity')return !!clicked.closest('#scheduleQuickResults');
     return false;
   }
   window.addEventListener('click',e=>{
     if(!e.isTrusted)return;
     if(!allowed(e.target)){
       e.preventDefault();e.stopImmediatePropagation();
       if(targets[0])reveal(targets[0]);
       return;
     }
     if(phase().kind==='click')setTimeout(finish,130);
     if(phase().kind==='floor')setTimeout(()=>{if(document.querySelector('#piantinaPage .floor-option input:checked'))finish();},140);
     if(phase().kind==='submit-search'||phase().kind==='submit-route'||phase().kind==='submit-finder'){
       // I form reali decidono se la richiesta è valida; non basta un click vuoto.
       setTimeout(()=>{
         if(phase().kind==='submit-search'&&document.getElementById('searchInput')?.value.trim())finish();
         else if(phase().kind==='submit-route'&&!document.getElementById('navRouteResult')?.hidden)finish();
         else if(phase().kind==='submit-finder'&&document.querySelectorAll('#finderConversation .finder-message-user').length)finish();
       },350);
     }
   },true);
   document.addEventListener('input',e=>{
     if(!e.isTrusted||phase().kind!=='input'||!targets.some(t=>included(e.target,t)))return;
     if(String(e.target.value||'').trim().length>0)finish();
   },true);
   document.addEventListener('change',e=>{
     if(!e.isTrusted)return;
     if(phase().kind==='change'&&targets.some(t=>included(e.target,t))&&e.target.value)finish();
     if(phase().kind==='floor'&&e.target.closest?.('#piantinaPage .floor-option')&&document.querySelector('#piantinaPage .floor-option input:checked'))finish();
   },true);
   document.addEventListener('submit',e=>{
     if(!e.isTrusted)return;
     const expected={'submit-search':'searchForm','submit-route':'navigatorForm','submit-finder':'finderForm'}[phase().kind];
     if(expected!==e.target.id){e.preventDefault();e.stopImmediatePropagation();return;}
     if(expected==='searchForm'&&!document.getElementById('searchInput')?.value.trim()){e.preventDefault();e.stopImmediatePropagation();return;}
     setTimeout(()=>{
       if(expected==='searchForm'&&!document.getElementById('resultsPage')?.hidden)finish();
       if(expected==='navigatorForm'&&!document.getElementById('navRouteResult')?.hidden)finish();
       if(expected==='finderForm')finish();
     },300);
   },true);
   document.addEventListener('keydown',e=>{
     if(!e.isTrusted||['Tab','Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
     if((e.key==='Enter'||e.key===' ')&&!allowed(e.target)&&e.target.closest('button,a,[role="button"],summary')){
       e.preventDefault();e.stopImmediatePropagation();
     }
   },true);
   window.addEventListener('message',e=>{
     if(location.origin!=='null'&&e.origin!==location.origin)return;
     if(e.source!==parent||e.data?.type!=='af67-command')return;
     setGuide(e.data.step,e.data.part);
   });
   addEventListener('scroll',schedulePaint,{passive:true,capture:true});
   addEventListener('resize',schedulePaint,{passive:true});
   document.addEventListener('transitionend',schedulePaint,true);
   document.addEventListener('pointermove',()=>{if(targets.length)schedulePaint();},{passive:true});
   window.addEventListener('load',()=>setGuide(0,0));
   return;
 }
 // Interfaccia del tutorial principale: consegna, controllo visivo e stato.
 const page=document.getElementById('tutorialPage'),frame=document.getElementById('af51LiveFrame');
 if(!page||!frame)return;
 const stage=frame.closest('.af51-live-frame');stage?.classList.add('af67-crop-window');
 page.querySelectorAll('.af55-guide-toolbar,.af56-guide-toolbar,.af54-guide-controls,.af65-guide-toolbar,.af66-guide-toolbar').forEach(el=>el.remove());
 const toolbar=document.createElement('div');toolbar.className='af66-guide-toolbar';
 toolbar.innerHTML='<div class="af66-instruction" role="status" aria-live="polite"><small>TI GUIDO IO · FAI IL PASSO E POI PROSEGUI</small><span id="af67Hint"></span><span class="af67-help-text" id="af67Detail"></span><p class="af67-status" id="af67Status"></p><button type="button" id="af67Skip" hidden>Salta il controllo non disponibile</button></div><div class="af66-subcontrols"><button type="button" id="af67Prev" aria-label="Sottopassaggio precedente">←</button><output id="af67Count" aria-live="polite"></output><button type="button" id="af67Next" aria-label="Sottopassaggio successivo">→</button></div>';
 stage?.before(toolbar);
 const caption=document.createElement('div');caption.className='af67-crop-caption';caption.textContent='Area del sito dedicata alla funzione corrente · Il resto è temporaneamente disattivato';stage?.after(caption);
 const hint=toolbar.querySelector('#af67Hint'),detail=toolbar.querySelector('#af67Detail'),status=toolbar.querySelector('#af67Status');
 const prev=toolbar.querySelector('#af67Prev'),next=toolbar.querySelector('#af67Next'),counter=toolbar.querySelector('#af67Count'),skip=toolbar.querySelector('#af67Skip');
 const tabs=[...page.querySelectorAll('[data-tutorial-select]')];
 const mainPrev=document.getElementById('tutorialPrev'),mainNext=document.getElementById('tutorialNext');
 const title=document.getElementById('af51LiveGuideTitle'),desc=document.getElementById('af52GuideDescription');
 const bar=document.getElementById('tutorialProgressBar'),fill=document.getElementById('tutorialProgressFill'),count=document.getElementById('tutorialProgressCount'),no=document.getElementById('af52GuideStepNumber');
 let step=0,part=0,loaded=false,maxOpen=0;
 const completed=STEPS.map(s=>s.parts.map(()=>false));
 const send=()=>{if(loaded)frame.contentWindow?.postMessage({type:'af67-command',step,part},origin);};
 function paintParent(){
   const phase=STEPS[step].parts[part],ready=completed[step][part];
   tabs.forEach((b,i)=>{b.classList.toggle('is-active',i===step);b.setAttribute('aria-selected',String(i===step));b.tabIndex=i===step?0:-1;b.disabled=i>maxOpen;});
   if(title)title.textContent=STEPS[step].name;
   if(desc)desc.textContent=STEPS[step].description;
   if(no)no.textContent=String(step+1).padStart(2,'0')+' / '+String(STEPS.length).padStart(2,'0');
   if(count)count.textContent=(step+1)+' / '+STEPS.length;
   bar?.setAttribute('aria-valuenow',String(step+1));if(fill)fill.style.width=((step+1)/STEPS.length*100)+'%';
   hint.textContent=phase.tip;detail.textContent=phase.detail||'Completa l’azione evidenziata direttamente nella finestra qui sotto.';
   status.textContent=ready?'✓ Completato. Premi la freccia avanti quando vuoi.':'Interagisci con il controllo evidenziato.';
   prev.disabled=step===0&&part===0;
   next.disabled=!ready;
   next.setAttribute('aria-label',part===STEPS[step].parts.length-1?'Passa alla funzione successiva':'Passa al sottopassaggio successivo');
   counter.textContent=(part+1)+' / '+STEPS[step].parts.length;
   if(mainPrev)mainPrev.disabled=step===0;
   if(mainNext)mainNext.disabled=!completed[step].every(Boolean);
 }
 function show(s,p=0){step=clamp(s,0,STEPS.length-1);part=clamp(p,0,STEPS[step].parts.length-1);skip.hidden=true;paintParent();send();
   if(!page.hidden)requestAnimationFrame(()=>{const r=toolbar.getBoundingClientRect();if(r.top<10||r.top>innerHeight*.65)toolbar.scrollIntoView({block:'start',behavior:'smooth'});});
 }
 function forward(){if(!completed[step][part])return;
   if(part<STEPS[step].parts.length-1)show(step,part+1);
   else if(step<STEPS.length-1){maxOpen=Math.max(maxOpen,step+1);show(step+1,0);}
   else{status.textContent='Tutorial completato! Ora conosci tutte le funzioni principali di AulaFinder.';next.disabled=true;}
 }
 function back(){if(part>0)show(step,part-1);else if(step>0)show(step-1,STEPS[step-1].parts.length-1);}
 prev.addEventListener('click',back);next.addEventListener('click',forward);
 skip.addEventListener('click',()=>{completed[step][part]=true;skip.hidden=true;status.textContent='Controllo non disponibile: puoi proseguire.';paintParent();});
 mainPrev?.addEventListener('click',e=>{e.stopImmediatePropagation();back();},true);
 mainNext?.addEventListener('click',e=>{e.stopImmediatePropagation();forward();},true);
 tabs.forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();const n=Number(b.dataset.tutorialSelect);if(n<=maxOpen)show(n,0);},true));
 frame.addEventListener('load',()=>{loaded=true;send();});
 window.addEventListener('message',e=>{
   if(location.origin!=='null'&&e.origin!==location.origin)return;
   if(e.source!==frame.contentWindow||e.data?.type!=='af67-state'||e.data.step!==step||e.data.part!==part)return;
   if(e.data.done)completed[step][part]=true;
   paintParent();
   if(e.data.message)status.textContent=e.data.message;
   skip.hidden=!e.data.missing;
 });
 new MutationObserver(()=>{if(!page.hidden)send();}).observe(page,{attributes:true,attributeFilter:['hidden']});
 paintParent();
})();
