/* V69: un solo controller della guida, controlli originali nel sito incorniciato.
   Il genitore non dipende dall'esito dell'azione per consentire la navigazione. */
(()=>{'use strict';
 const make=(id,selector,tip,action='click',context=selector,layout='content')=>({id,selector,tip,action,context,layout});
 const groups=[
 {name:'Ricerca',page:'home',description:'Cerca una classe, un docente o un’aula.',parts:[
 make('search','#searchForm','Scrivi una classe (es. 4AS), un’aula o un docente. Premi Cerca oppure scegli un suggerimento.','search','.home-search-area'),
 make('result','#resultsPage .result-card,#resultsPage #searchResults,#resultsPage .page-topline','Leggi il risultato: trovi le informazioni e le azioni disponibili.','observe'),
 make('home','#resultsPage .back-link[data-page="home"]','Premi ← Home per ritornare alla ricerca.','click','#resultsPage .page-topline')]},
 {name:'Orari',page:'orari',description:'Consulta gli orari settimanali.',parts:[
 ...[['classes','Classi','classe'],['rooms','Aule','aula'],['teachers','Professori','docente']].flatMap(([type,label,noun])=>[
 make('tab-'+type,`#orariPage [data-schedule="${type}"]`,`Premi ${label} per consultare gli orari.`,'click','.orari-category-tabs'),
 make('choose-'+type,'#scheduleEntity',`Scegli una diversa voce nell’elenco, oppure cerca ${noun==='aula'?'un’':'un '}${noun} nel campo di ricerca.`,'schedule','#orariFilterRow'),
 make('week-'+type,'#scheduleContents',`Osserva l’orario settimanale: controlla lezioni e informazioni del ${noun==='docente'?'docente':noun==='classe'?'gruppo':'locale'}.`,'observe','#scheduleContents')])]},
 {name:'Disponibilità',page:'orari',description:'Le disponibilità derivano dagli orari caricati.',parts:[
 make('freeRooms','#orariPage [data-schedule="freeRooms"]','Premi Aule libere.','click','.orari-category-tabs'),
 make('listRooms','#scheduleContents','Osserva l’elenco delle aule senza lezione prevista.','observe'),
 make('freeTeachers','#orariPage [data-schedule="freeTeachers"]','Premi Professori liberi.','click','.orari-category-tabs'),
 make('listTeachers','#scheduleContents','Consulta l’elenco: non indica la presenza fisica dei docenti.','observe')]},
 {name:'Navigatore',page:'navigator',description:'Calcola un percorso indicativo tra due ambienti.',parts:[
 make('route','#navigatorForm','Inserisci partenza e destinazione, ad esempio P.03 e Palestra. Premi Visualizza percorso.','route'),
 make('routeResult','#navRouteResult','Osserva il percorso reale e i punti di partenza e arrivo.','observe'),
 make('routeMap','#navPickerMap','La mappa interattiva permette anche di scegliere un’aula.','observe')]},
 {name:'Finder',page:'home',description:'Interroga l’assistente sugli orari e le funzioni del sito.',parts:[
 make('finderOpen','#finderLaunch','Tocca l’orb per aprire Finder.','click','#finderLaunch','finder'),
 make('finderClass','#finderClass','Scegli la tua classe nell’elenco.','change','#finderPanel','finder'),
 make('finderAsk','#finderForm','Scrivi una domanda, ad esempio «Che materie ho domani?», e inviala.','finder','#finderPanel','finder'),
 make('finderRead','#finderConversation','Leggi la risposta di Finder.','observe','#finderPanel','finder'),
 make('finderClear','#finderClearChat','Prova Svuota chat per ripulire la conversazione.','click','#finderPanel','finder'),
 make('finderExpand','#finderExpand','Ingrandisci o riduci Finder.','click','#finderPanel','finder'),
 make('finderClose','#finderClose','Chiudi Finder: la finestra ritorna al suo orb.','click','#finderPanel','finder')]},
 {name:'Piantine',page:'piantina',description:'Esplora i piani della scuola.',parts:[
 make('floor','.floor-options','Attiva o disattiva un piano usando le caselle.','floor','.floor-filter'),
 make('room','.plan-card:not([hidden]) svg.plan g.room','Tocca un’aula sulla piantina evidenziata.','room','.plan-card:not([hidden]) .plan-body'),
 make('mapOpen','.plan-card:not([hidden]) .af49-plan-expand','Premi il pulsante per aprire la piantina a schermo intero.','click','.plan-card:not([hidden]) .plan-banner'),
 make('mapRoom','#af49ViewerStage g.room','Seleziona un’aula in questa vista: compariranno le azioni disponibili.','room','#af49MapViewer'),
 make('mapPlus','#af49ZoomIn','Premi + per ingrandire la piantina.','click','#af49MapViewer'),
 make('mapMinus','#af49ZoomOut','Premi − per ridurre la piantina.','click','#af49MapViewer'),
 make('mapClose','#af49ViewerClose','Chiudi la vista a schermo intero.','click','#af49MapViewer')]},
 {name:'Versioni',page:'versioni',description:'Esplora la storia del progetto.',parts:[
 make('versionSearch','#versioniSearch','Cerca una versione, ad esempio V50.','input','#versioniPage .versioni-toolbar'),
 make('versionOpen','#versioniList summary','Apri una scheda per leggere le modifiche.','click','#versioniList'),
 make('versionRead','#versioniList details[open]','Leggi la scheda e scopri la Home storica, quando disponibile.','observe')]},
 {name:'Altre funzioni',page:'home',description:'Tema, marchio, logo, menu e autori.',parts:[
 make('theme','#themeToggle','Prova a cambiare il tema chiaro o scuro.','click','.site-header','header'),
 make('brand','.site-header .brand-title','Tocca AulaFinder per avviare o fermare l’orbita.','click','.site-header','header'),
 make('logo','#logoButton','Premi il logo per ingrandirlo.','click','.site-header','header'),
 make('logoRead','#logoDialog img','Questo è il logo ingrandito. Premi Avanti per continuare.','observe','#logoDialog img','header'),
 make('menu','#menuButton','Apri il menu con il pulsante evidenziato.','click','.site-header','sidebar'),
 make('favorites','#sidebar .favorites-block','Qui trovi i tuoi Preferiti, salvati sul dispositivo.','observe','#sidebar .favorites-block','sidebar'),
 make('history','#sidebar .history-block','Qui trovi la Cronologia delle ricerche.','observe','#sidebar .history-block','sidebar'),
 make('creators','#siteFooter .team-member','Tocca uno dei creatori di AulaFinder.','click','#siteFooter .team-list','footer')]}
 ];
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const position=(s,p)=>{s=clamp(Number(s)||0,0,groups.length-1);return {s,p:clamp(Number(p)||0,0,groups[s].parts.length-1)};};
 const advance=(s,p,dir)=>dir>0?(p+1<groups[s].parts.length?{s,p:p+1}:s+1<groups.length?{s:s+1,p:0}:null):(p>0?{s,p:p-1}:s>0?{s:s-1,p:groups[s-1].parts.length-1}:null);
 if(typeof window==='undefined'){module.exports={groups,position,advance};return;}
 const $=id=>document.getElementById(id), q=(selector)=>document.querySelector(selector);
 const nested=new URLSearchParams(location.search).has('af69guide')&&window.parent!==window;
 const origin=location.origin==='null'?'*':location.origin;
 const trusted=e=>origin==='*'||e.origin===origin;
 if(nested){
  const root=document.documentElement;root.classList.add('af67-demo','af69-guide','af57-demo');
  const ring=document.createElement('div');ring.className='af69-ring';ring.hidden=true;ring.setAttribute('aria-hidden','true');document.body.append(ring);
  let current=null,serial=-1,epoch=0,done=false,target=null,context=null,lastCrop='',pending=false,timer=null,scrollAttempts=0;
  const phase=()=>current&&groups[current.s].parts[current.p];
  function post(type,props={}){parent.postMessage({type,serial,...props},origin);}
  function visible(el){if(!el||!el.isConnected||el.closest('[hidden]'))return false;const r=el.getBoundingClientRect(),css=getComputedStyle(el);return r.width>2&&r.height>2&&css.visibility!=='hidden'&&css.display!=='none';}
  function candidates(sel){try{return [...new Set(sel.split(',').flatMap(part=>[...document.querySelectorAll(part.trim())]))].filter(visible);}catch(_){return [];}}
  function pick(sel){return candidates(sel)[0]||null;}
  function matches(el,selector){return el instanceof Element&&!!el.closest(selector);}
  function click(el){el?.click();}
  function go(page){if($(page+'Page')?.hidden)window.AulaFinderBridge?.navigate?.(page);}
  function schedule(type){if(!q(`#orariPage [data-schedule="${type}"][aria-pressed="true"]`)||$('orariPage')?.hidden||(!type.startsWith('free')&&!$('scheduleEntity')?.options.length))window.AulaFinderBridge?.schedule?.(type);}
  function searchExample(){go('home');$('searchInput').value='4AS';$('searchForm').requestSubmit();}
  function routeExample(){go('navigator');$('navFrom').value='P.03';$('navTo').value='Palestra';$('navigatorForm').requestSubmit();}
  function ensureFloor(){const checks=[...document.querySelectorAll('.floor-option input')];if(!checks.some(x=>x.checked))click(checks.find(x=>x.value==='terra')||checks[0]);}
  function openMap(){ensureFloor();if($('af49MapViewer')?.hidden)click(pick('.plan-card:not([hidden]) .af49-plan-expand'));}
  function closeMap(){if(!$('af49MapViewer')?.hidden)click($('af49ViewerClose'));}
  function openFinder(){if($('finderPanel')?.hidden)click($('finderLaunch'));}
  function closeFinder(){if(!$('finderPanel')?.hidden)click($('finderClose'));}
  function openSidebar(){if(!$('sidebar')?.classList.contains('is-open'))click($('menuButton'));}
  function closeSidebar(){if($('sidebar')?.classList.contains('is-open'))click($('menuButton'));}
  function prepare(){
   const f=phase(),id=f.id,g=groups[current.s];
   root.dataset.af67Step=String(current.s);root.dataset.af52DemoStep=String(current.s);root.dataset.af69Context=f.layout;
   if(f.layout!=='finder')closeFinder();if(!id.startsWith('map')||id==='mapOpen')closeMap();
   if(id!=='logoRead'&&$('logoDialog')?.open)$('logoDialog').close();
   if(f.layout!=='sidebar'||id==='menu')closeSidebar();
   if(current.s===0){if(id==='search')go('home');else if($('resultsPage')?.hidden)searchExample();}
   else if(current.s!==4)go(g.page);
   if(current.s===1){const type=id.split('-')[1];if(id.startsWith('choose-')||id.startsWith('week-'))schedule(type);else if(!q('#orariPage [data-schedule][aria-pressed="true"]'))schedule('classes');}
   if(id==='listRooms')schedule('freeRooms');if(id==='listTeachers')schedule('freeTeachers');
   if(id==='routeResult'&&$('navRouteResult')?.hidden)routeExample();
   if(current.s===4){
    if(id==='finderOpen'){closeFinder();}
    else{openFinder();if(id==='finderRead'&&!q('#finderConversation .finder-message-user')){const cls=$('finderClass');if(!cls.value&&cls.options.length>1){cls.selectedIndex=1;cls.dispatchEvent(new Event('change',{bubbles:true}));}$('finderQuestion').value='Che materie ho domani?';$('finderForm').requestSubmit();}}
   }
   if(current.s===5){if(id!=='floor')ensureFloor();if(['mapRoom','mapPlus','mapMinus','mapClose'].includes(id))openMap();}
   if(id==='versionOpen'||id==='versionRead'){if(!q('#versioniList summary')){$('versioniSearch').value='';$('versioniSearch').dispatchEvent(new Event('input',{bubbles:true}));}if(id==='versionRead'&&!q('#versioniList details[open]'))click(pick('#versioniList summary'));}
   if(id==='logoRead'&&!$('logoDialog')?.open)click($('logoButton'));
   if(id==='favorites'||id==='history'){openSidebar();document.querySelectorAll('#sidebar .favorites-block,#sidebar .history-block').forEach(el=>el.hidden=false);}
  }
  function find(){const f=phase();if(!f)return false;const all=candidates(f.selector);target=all[0]||null;
   if(f.action==='room')target=all.find(g=>{const name=(g.dataset.t||'').split('·')[0].trim();return window.AFPiantina?.getRoomActions?.(name)?.navigable;})||target;
   if(!target)return false;
   context=f.action==='room'&&f.id==='room'?target.closest('.plan-body'):pick(f.context)||target;
   if(f.id==='mapOpen')context=target.closest('.plan-banner')||target;
   if(f.id==='versionOpen')context=target.closest('details')||target;
   if(f.id==='result')context=target;
   return true;
  }
  function refresh(){pending=false;if(!current||done||!find())return;const r=target.getBoundingClientRect(),c=context.getBoundingClientRect(),pad=12;
   // Programmatic scroll only: target must remain visible even after opening a suggestion list.
   if((r.bottom<5||r.top>innerHeight-35)&&scrollAttempts++<3){target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});requestPaint();return;}
   const top=clamp(Math.floor(Math.min(c.top,r.top)-pad),0,Math.max(0,innerHeight-80));
   const bottom=clamp(Math.ceil(Math.max(c.bottom,r.bottom)+pad),top+1,innerHeight);
   const h=Math.min(innerHeight-top,Math.max(80,bottom-top));
   const key=top+':'+h;if(key!==lastCrop){lastCrop=key;post('af69-crop',{top,height:h});}
   document.querySelectorAll('.af69-target').forEach(el=>{if(el!==target)el.classList.remove('af69-target');});target.classList.add('af69-target');
   const l=clamp(r.left-5,0,innerWidth),t=clamp(r.top-5,0,innerHeight),rr=clamp(r.right+5,0,innerWidth),bb=clamp(r.bottom+5,0,innerHeight);
   ring.hidden=bb<=t||rr<=l||!!target.closest('dialog[open]');ring.style.left=l+'px';ring.style.top=t+'px';ring.style.width=Math.max(2,rr-l)+'px';ring.style.height=Math.max(2,bb-t)+'px';
  }
  function requestPaint(){if(!pending){pending=true;requestAnimationFrame(refresh);}}
  function complete(){if(done||!current)return;done=true;post('af69-done');}
  function activate(s,p,n){
   if(n<serial)return;if(n===serial&&current){requestPaint();return;}serial=n;scrollAttempts=0;current=position(s,p);const token=++epoch;done=false;target=null;context=null;lastCrop='';clearTimeout(timer);ring.hidden=true;document.querySelectorAll('.af69-target').forEach(x=>x.classList.remove('af69-target'));
   try{prepare();}catch(err){console.warn('AulaFinder tutorial: preparazione',phase().id,err);}
   let retries=0;
   function locate(){if(token!==epoch)return;if(find()){
    const r=target.getBoundingClientRect();if(r.top<12||r.bottom>innerHeight-12){target.scrollIntoView({block:r.height>innerHeight-30?'start':'center',inline:'nearest',behavior:'instant'});}
    requestPaint();post('af69-state',{found:true,observe:phase().action==='observe'});
    // Observe steps stay visible and remain manually navigable.
   }else if(++retries<30){setTimeout(locate,100);}else{post('af69-state',{found:false});}}
   setTimeout(locate,phase().layout==='finder'?480:120);
  }
  function afterAction(test,delay=120){const token=epoch;setTimeout(()=>{if(token===epoch&&!done&&test())complete();},delay);}
  const isGuideTarget=e=>target&&(target===e||target.contains(e));
  // Observe real events without cancelling the native app's own actions.
  window.addEventListener('click',e=>{
   if(!current||done||!e.isTrusted)return;const f=phase(),el=e.target;
   if(matches(el,'a[href],.footer-admin-button,[data-page="admin"],#clearHistoryButton,#clearFavoritesButton,[data-history-remove],[data-fav-remove]')){e.preventDefault();e.stopImmediatePropagation();return;}
   if(f.action==='click'&&(isGuideTarget(el)||matches(el,f.selector))){afterAction(()=>true,['finderOpen','finderClose','finderExpand','logo'].includes(f.id)?450:160);}
   if(f.action==='search'&&matches(el,'#searchSuggestions [data-suggest]'))afterAction(()=>!$('resultsPage')?.hidden);
   if(f.action==='schedule'&&matches(el,'#scheduleQuickResults [data-schedule-search-id]'))afterAction(()=>true);
   if(f.action==='room'&&matches(el,f.selector))afterAction(()=>true);
  },true);
  document.addEventListener('pointerup',e=>{if(current&&!done&&phase().id==='mapRoom'&&e.isTrusted&&matches(e.target,'#af49ViewerStage,#af49MapViewer .af49-map-viewer-scene'))afterAction(()=>!$('af54MapSelection')?.hidden,180);},true);
  document.addEventListener('change',e=>{if(!current||done||!e.isTrusted)return;const f=phase();if((f.action==='change'||f.action==='schedule')&&e.target.id===target?.id&&e.target.value)afterAction(()=>true);if(f.action==='floor'&&matches(e.target,'.floor-option input'))afterAction(()=>true);requestPaint();},true);
  document.addEventListener('input',e=>{if(!current||done||!e.isTrusted)return;requestPaint();if(phase().action==='input'&&isGuideTarget(e.target)){clearTimeout(timer);if(e.target.value.trim()){const token=epoch;timer=setTimeout(()=>{if(token===epoch)complete();},1500);}}},true);
  document.addEventListener('submit',e=>{if(!current||done||!e.isTrusted)return;const a=phase().action;if(a==='search'&&e.target.id==='searchForm')afterAction(()=>!$('resultsPage')?.hidden,180);if(a==='route'&&e.target.id==='navigatorForm')afterAction(()=>!$('navRouteResult')?.hidden,250);if(a==='finder'&&e.target.id==='finderForm')afterAction(()=>!!q('#finderConversation .finder-message-user'),250);},true);
  document.addEventListener('keydown',e=>{if(!current||done||!e.isTrusted)return;if(e.key==='Enter'&&phase().action==='search')afterAction(()=>!$('resultsPage')?.hidden,180);if(e.key==='Enter'&&phase().action==='schedule'&&e.target.id==='scheduleQuickSearch')afterAction(()=>$('scheduleQuickResults')?.hidden===true,180);},true);
  // Don't lock touch and wheel inside genuine components (native selects, maps, chat).
  addEventListener('scroll',requestPaint,{capture:true,passive:true});addEventListener('resize',requestPaint,{passive:true});document.addEventListener('transitionend',requestPaint,true);
  let obs=new MutationObserver(records=>{if(records.some(r=>r.target!==ring&&!r.target.closest?.('.af69-ring')&&!(r.type==='attributes'&&r.attributeName==='class')))requestPaint();});obs.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','style','class']});
  addEventListener('message',e=>{if(e.source!==parent||!trusted(e)||e.data?.type!=='af69-command')return;activate(e.data.s,e.data.p,e.data.serial);});
  post('af69-ready');return;
 }
 const page=$('tutorialPage'),frame=$('af51LiveFrame');if(!page||!frame)return;
 const stage=frame.closest('.af51-live-frame');stage.classList.add('af67-crop-window','af69-crop');
 page.querySelectorAll('.af55-guide-toolbar,.af56-guide-toolbar,.af54-guide-controls,.af65-guide-toolbar,.af66-guide-toolbar').forEach(el=>el.remove());
 const toolbar=document.createElement('div');toolbar.className='af66-guide-toolbar af69-guide-toolbar';
 toolbar.innerHTML='<div class="af66-instruction" role="status" aria-live="polite"><small>TI GUIDO IO · PROVA IL CONTROLLO EVIDENZIATO</small><span id="af67Hint"></span><p class="af67-status" id="af67Status"></p></div><div class="af69-nav"><button type="button" id="af67Prev">← Indietro</button><output id="af67Count"></output><button type="button" id="af67Next">Avanti →</button><button type="button" id="af67Skip">Salta passaggio</button><button type="button" id="af69Retry">Ricarica guida</button></div>';
 stage.before(toolbar);const caption=document.createElement('div');caption.className='af67-crop-caption';caption.textContent='Controlli originali di AulaFinder · solo la funzione della tappa corrente';stage.after(caption);
 const tabs=[...page.querySelectorAll('[data-tutorial-select]')],hint=$('af67Hint'),status=$('af67Status'),prev=$('af67Prev'),next=$('af67Next'),skip=$('af67Skip');
 let s=0,p=0,serial=0,ready=false,auto=null,finished=false,watchdog=null;
 function waitForCrop(){clearTimeout(watchdog);watchdog=setTimeout(()=>{if(stage.getAttribute('aria-busy')==='true'&&!page.hidden){status.textContent='La funzione non ha risposto. Premi Avanti, Indietro o ricarica la guida.';stage.setAttribute('aria-busy','false');}},6500);}
 function paint(){const group=groups[s];tabs.forEach((b,i)=>{b.classList.toggle('is-active',i===s);b.setAttribute('aria-selected',String(i===s));b.tabIndex=0;b.disabled=false;});$('af51LiveGuideTitle').textContent=group.name;$('af52GuideDescription').textContent=group.description;$('af52GuideStepNumber').textContent=`${String(s+1).padStart(2,'0')} / ${String(groups.length).padStart(2,'0')}`;$('tutorialProgressCount').textContent=`${s+1} / ${groups.length}`;$('tutorialProgressBar').setAttribute('aria-valuenow',String(s+1));$('tutorialProgressFill').style.width=`${(s+1)/groups.length*100}%`;hint.textContent=group.parts[p].tip;$('af67Count').textContent=`${p+1} / ${group.parts.length}`;prev.disabled=!advance(s,p,-1);next.disabled=false;next.textContent=advance(s,p,1)?'Avanti →':'Termina ✓';skip.hidden=finished;}
 function send(){if(!ready||page.hidden)return;frame.contentWindow?.postMessage({type:'af69-command',s,p,serial},origin);}
 function show(ns,np){({s,p}=position(ns,np));serial++;finished=false;clearTimeout(auto);paint();status.textContent='Preparazione del controllo…';stage.setAttribute('aria-busy','true');waitForCrop();stage.style.setProperty('--af69-top','0px');stage.style.setProperty('--af69-height','170px');send();}
 function move(dir){const n=advance(s,p,dir);if(n)show(n.s,n.p);else if(dir===1){clearTimeout(auto);finished=true;status.textContent='✓ Tutorial completato. Puoi riaprire qualsiasi tappa.';skip.hidden=true;next.disabled=true;}}
 $('af69Retry').addEventListener('click',()=>{clearTimeout(auto);ready=false;serial++;stage.setAttribute('aria-busy','true');waitForCrop();status.textContent='Ricaricamento del sito reale…';frame.src=frame.dataset.liveSrc+'&retry='+Date.now();});
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));skip.addEventListener('click',()=>move(1));tabs.forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();show(Number(b.dataset.tutorialSelect),0);},true));
 function open(){if(page.hidden)return;if(!frame.getAttribute('src')){stage.setAttribute('aria-busy','true');waitForCrop();frame.src=frame.dataset.liveSrc;}else if(ready)send();}
 frame.addEventListener('load',()=>{if(frame.getAttribute('src')){ready=true;send();}});
 addEventListener('message',e=>{if(e.source!==frame.contentWindow||!trusted(e))return;const data=e.data;if(data?.type==='af69-ready'){ready=true;send();return;}if(data?.serial!==serial)return;
  if(data.type==='af69-crop'){const top=Number(data.top),height=Number(data.height);if(!Number.isFinite(top)||!Number.isFinite(height)||height<1)return;stage.style.setProperty('--af69-top',`${Math.max(0,top)}px`);stage.style.setProperty('--af69-height',`${Math.min(760,height)}px`);stage.setAttribute('aria-busy','false');clearTimeout(watchdog);}
  if(data.type==='af69-state'){if(data.found){status.textContent=data.observe?'Osserva la funzione e premi Avanti.':'Esegui l’azione evidenziata oppure premi Avanti.';}else{stage.setAttribute('aria-busy','false');status.textContent='Controllo non disponibile in questa schermata. Avanti e Indietro restano utilizzabili.';}}
  if(data.type==='af69-done'&&!finished){status.textContent='✓ Azione completata.';clearTimeout(auto);auto=setTimeout(()=>move(1),450);}
 });
 new MutationObserver(()=>{if(!page.hidden)open();else clearTimeout(auto);}).observe(page,{attributes:true,attributeFilter:['hidden']});
 paint();open();
})();
