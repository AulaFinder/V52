/* V73: guided walk-through on the actual application, no iframe, no cloned controls. */
(()=>{'use strict';
 const $=id=>document.getElementById(id), q=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>[...r.querySelectorAll(s)];
 const root=document.documentElement, page=$('tutorialPage'), bridge=window.AulaFinderBridge;if(!page||!bridge)return;
 const step=(page,target,tip,action='observe',setup='')=>({page,target,tip,action,setup});
  const groups=[
 {name:'Ricerca',description:'Trova subito classi, aule e docenti partendo dalla Home.',steps:[step('home','#searchForm','Cerca una classe, un docente o un’aula: ad esempio 4AS, Palestra o RO MA.','search'),step('results','#searchResults','Osserva il risultato mostrato dal sito dopo la ricerca.','observe','search'),step('results','#resultsPage .back-link','Usa il collegamento per tornare alla Home.','click','search')]},
 {name:'Orari',description:'Consulta l’orario settimanale di classi, aule e professori.',steps:['classes','rooms','teachers'].flatMap((t,i)=>[step('orari',`#orariPage [data-schedule="${t}"]`,`Apri ${['Classi','Aule','Professori'][i]}.`,'click'),step('orari','#scheduleEntity',`Scegli ${['una classe','un’aula','un docente'][i]} dall’elenco.`,'change',t),step('orari','#scheduleContents','Leggi l’orario settimanale che compare qui sotto.','observe',t)])},
 {name:'Disponibilità',description:'Consulta aule e docenti senza lezione prevista.',steps:[step('orari','#orariPage [data-schedule="freeRooms"]','Apri Aule libere.','click'),step('orari','#scheduleContents','Controlla l’elenco delle aule senza lezione prevista.','observe','freeRooms'),step('orari','#orariPage [data-schedule="freeTeachers"]','Apri Professori liberi.','click'),step('orari','#scheduleContents','Controlla l’elenco dei docenti senza lezione prevista.','observe','freeTeachers')]},
 {name:'Navigatore',description:'Costruisci un percorso tra due punti della scuola.',steps:[step('navigator','#navigatorForm','Imposta partenza e arrivo: ad esempio P.03 → Palestra, poi calcola il percorso.','route'),step('navigator','#navRouteResult','Segui il percorso generato sulla piantina.','observe','route')]},
 {name:'Finder',description:'Usa l’assistente integrato per domande rapide su lezioni e aule.',steps:[step('home','#finderLaunch','Apri Finder sotto Professori liberi, in basso a destra.','click','finderClosed'),step('home','#finderClass','Scegli la tua classe dall’elenco.','change','finder'),step('home','#finderForm','Scrivi una domanda e inviala a Finder.','finder','finder'),step('home','#finderConversation','Leggi la risposta restituita da Finder.','observe','answer'),step('home','#finderClearChat','Svuota la chat per ripartire da zero.','click','finder'),step('home','#finderExpand','Prova a ingrandire o ridurre la finestra di Finder.','click','finder'),step('home','#finderClose','Chiudi Finder.','click','finder')]},
 {name:'Piantine',description:'Seleziona piani, aule e usa la modalità a schermo intero.',steps:[step('piantina','.floor-filter','Attiva almeno un piano da visualizzare.','floor'),step('piantina','.plan-card:not([hidden]) svg.plan','Seleziona un’aula direttamente sulla piantina.','room','floor'),step('piantina','.plan-card:not([hidden]) .af49-plan-expand','Apri la piantina a schermo intero.','click','floor'),step('piantina','#af49ViewerStage','Seleziona un’aula anche nella vista fullscreen.','maproom','map'),step('piantina','#af49ZoomIn','Premi + per ingrandire la piantina.','click','map'),step('piantina','#af49ZoomOut','Premi − per ridurre la piantina.','click','map'),step('piantina','#af49ViewerClose','Chiudi la vista a schermo intero.','click','map')]},
 {name:'Versioni',description:'Esplora lo storico del progetto e apri le anteprime.',steps:[step('versioni','#versioniSearch','Cerca una versione specifica: prova ad esempio con V68.','input'),step('versioni','#versioniList summary','Apri una scheda dell’archivio Versioni.','click','versionList'),step('versioni','#versioniList .af49-version-preview-button','Apri l’anteprima della Home di quella versione.','click','versionOpen'),step('versioni','#versioniList details[open]','Leggi le modifiche elencate nella scheda aperta.','observe','versionOpen')]},
 {name:'Altre funzioni',description:'Prova giorno, ora, tema, marchio, preferiti, cronologia e footer.',steps:[step('home','#daySelect','Cambia il giorno nella Home.','change'),step('home','#hourSelect','Cambia l’ora nella Home.','change'),step('home','#themeToggle','Cambia tema tra chiaro e scuro.','click'),step('home','.site-header .brand-title','Tocca AulaFinder per avviare o fermare l’orbita.','click'),step('home','#logoButton','Apri il logo ingrandito e poi richiudilo.','logo'),step('home','#sidebar .favorites-block','Qui trovi l’area dei preferiti.','observe','sidebar'),step('home','#sidebar .history-block','Qui trovi la cronologia delle ricerche.','observe','sidebar'),step('home','#siteFooter .team-member','Tocca uno dei creatori nel footer.','click')]}
 ];
 const phases=groups.flatMap((g,i)=>g.steps.map(s=>({...s,group:i}))); let index=0,active=false,epoch=0,target=null,timer=0,transition=false;
 const old=page.querySelector('.af48-tour-wrap');
 old.innerHTML=`<section class="af74-hero"><div class="af74-hero-copy"><span class="af74-kicker">TOUR GUIDATO AULAFINDER</span><h2>Impara davvero usando il sito reale</h2><p>Il tutorial ti accompagna sulle funzioni vere di AulaFinder, con passaggi guidati, evidenziazione chiara e avanzamento automatico.</p><div class="af74-hero-actions"><button type="button" id="af73Start">Inizia tutorial</button><button type="button" id="af74JumpTopics" class="af74-secondary">Scegli una tappa</button></div></div><div class="af74-hero-art" aria-hidden="true"><img class="af75-official-logo" src="assets/logo-aulafinder.png?v=v75-1" alt="" decoding="async"></div></section><section class="af74-topics-wrap"><div class="af74-topics-head"><div><h3>Scegli da dove iniziare</h3></div></div><div class="af74-topics" id="af73Topics"></div></section>`;
 const bar=document.createElement('section');bar.id='af73Bar';bar.hidden=true;bar.setAttribute('aria-label','Comandi del tutorial');bar.innerHTML='<div class="af74-bar-main"><div class="af73-copy"><small id="af73Count"></small><strong id="af73Hint" aria-live="polite"></strong><span id="af73Status" role="status"></span></div><div class="af74-progress"><span id="af74ProgressFill"></span></div></div><div class="af73-buttons"><button type="button" id="af73Prev">← Indietro</button><button type="button" id="af73Next">Avanti →</button><button type="button" id="af73Skip">Salta</button><button type="button" id="af73Exit">Esci</button></div>';document.body.append(bar);
 const count=$('af73Count'),hint=$('af73Hint'),status=$('af73Status'),progressFill=$('af74ProgressFill');
 const visible=e=>!!e&&e.isConnected&&!e.closest('[hidden]')&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const motionReduced=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
 function focusTopics(){const wrap=q('.af74-topics-wrap',page);if(!wrap)return;const r=wrap.getBoundingClientRect();const top=Math.max(0,scrollY+r.top-(r.height<=innerHeight-32?(innerHeight-r.height)/2:16));window.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});wrap.classList.remove('af74-topics-flash');void wrap.offsetWidth;wrap.classList.add('af74-topics-flash');clearTimeout(focusTopics.timer);focusTopics.timer=setTimeout(()=>wrap.classList.remove('af74-topics-flash'),1250);}

 const find=s=>all(s).find(visible)||null, click=e=>e?.click(), wait=ms=>new Promise(r=>setTimeout(r,ms));
 const openedFinder=()=>$('finderLaunch').getAttribute('aria-expanded')==='true';
 const mapOpen=()=>!$('af49MapViewer')?.hidden;
 function clear(){all('.af73-target').forEach(e=>e.classList.remove('af73-target'));target=null;clearTimeout(timer);}
 function navigate(p){if($(p+'Page')?.hidden)bridge.navigate(p);}
 function ensureFloor(){const boxes=all('.floor-option input');if(!boxes.some(b=>b.checked))click(boxes.find(b=>b.value==='terra')||boxes[0]);}
 function schedule(t){if(!q(`#orariPage [data-schedule="${t}"][aria-pressed="true"]`)||$('orariPage').hidden)bridge.schedule(t);}
 function exampleSearch(){navigate('home');$('searchInput').value='4AS';$('searchForm').requestSubmit();}
 function exampleRoute(){navigate('navigator');$('navFrom').value='P.03';$('navTo').value='Palestra';$('navigatorForm').requestSubmit();}
 function ensureVersion(){if(!q('#versioniList summary')){$('versioniSearch').value='';$('versioniSearch').dispatchEvent(new Event('input',{bubbles:true}));}}
 function highlight(s){target=find(s.target);if(!target)return false;target.classList.add('af73-target');if(!target.closest('#finderPanel,#af49MapViewer,dialog,#sidebar'))target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});return true;}
 function setBar(){root.style.setProperty('--af73-bar-height',`${bar.getBoundingClientRect().height+12}px`);} 
 function setProgress(){if(progressFill)progressFill.style.width=`${((index+1)/phases.length)*100}%`;}
 async function show(n){if(n<0)return;if(n>=phases.length){finish(true);return;}active=true;transition=true;index=n;const mine=++epoch;clear();root.classList.add('af73-tour');bar.hidden=false;setBar();setProgress();const s=phases[n];const stepInGroup=phases.slice(0,n+1).filter(p=>p.group===s.group).length;root.dataset.af73Step=String(n);count.textContent=`${groups[s.group].name} · passo ${stepInGroup}/${groups[s.group].steps.length} · totale ${n+1}/${phases.length}`;hint.textContent=s.tip;status.textContent='';$('af73Prev').disabled=n===0;$('af73Next').textContent=n===phases.length-1?'Termina ✓':'Avanti →';
  try{
   if(s.setup!=='map'&&mapOpen())click($('af49ViewerClose'));
   if(!['finder','answer'].includes(s.setup)&&openedFinder())click($('finderClose'));
   if($('logoDialog').open)$('logoDialog').close();
   if(s.setup!=='sidebar'&&$('sidebar').classList.contains('is-open'))click($('sidebarClose'));
   if(s.page==='results'){if($('resultsPage').hidden||!$('searchResults').children.length)exampleSearch();}else navigate(s.page);
   if(s.page==='orari'){if(s.setup)schedule(s.setup);else if(!$('scheduleEntity').options.length)schedule('classes');}
   if(s.setup==='route'&&$('navRouteResult').hidden)exampleRoute();
   if(s.setup==='floor'||s.setup==='map')ensureFloor();
   if(s.setup==='map'&&!mapOpen())click(find('.plan-card:not([hidden]) .af49-plan-expand'));
   if(['finder','answer'].includes(s.setup)){if(!openedFinder()){ $('finderLaunch').scrollIntoView({block:'center',behavior:'instant'});click($('finderLaunch'));await wait(400); }if(s.setup==='answer'&&!q('#finderConversation .finder-message-user')){const c=$('finderClass');if(!c.value&&c.options.length>1){c.selectedIndex=1;c.dispatchEvent(new Event('change',{bubbles:true}));}$('finderQuestion').value='Che materie ho domani?';$('finderForm').requestSubmit();}}
   if(s.setup==='versionList'||s.setup==='versionOpen')ensureVersion();if(s.setup==='versionOpen'&&!q('#versioniList details[open]'))click(find('#versioniList summary'));
   if(s.setup==='sidebar'&&matchMedia('(max-width:680px)').matches&&!$('sidebar').classList.contains('is-open'))click($('menuButton'));
   for(let i=0;i<20&&mine===epoch;i++){if(highlight(s)){transition=false;return;}await wait(100);}
   if(mine===epoch){status.textContent='Controllo non disponibile. Puoi proseguire.';transition=false;}
  }catch(e){if(mine===epoch){status.textContent='Controllo non disponibile. Puoi proseguire.';transition=false;console.warn('Tutorial V73',e);}}
 }
 function finish(completed=false){active=false;transition=false;epoch++;clear();root.classList.remove('af73-tour');delete root.dataset.af73Step;bar.hidden=true;if(openedFinder())click($('finderClose'));if(mapOpen())click($('af49ViewerClose'));if($('logoDialog').open)$('logoDialog').close();bridge.navigate('tutorial');}
 function done(check=()=>true,delay=180){if(!active||transition)return;const mine=epoch;clearTimeout(timer);timer=setTimeout(()=>{if(active&&mine===epoch&&check()){status.textContent='✓ Fatto';timer=setTimeout(()=>{if(active&&mine===epoch)show(index+1);},400);}},delay);}
 $('af73Start').onclick=()=>show(0);$('af74JumpTopics').onclick=()=>{focusTopics();};groups.forEach((g,i)=>{const b=document.createElement('button');b.type='button';b.className='af74-topic-card';b.innerHTML=`<span class="af74-topic-index">${i+1}</span><strong>${g.name}</strong><p>${g.description}</p>`;b.onclick=()=>show(phases.findIndex(s=>s.group===i));$('af73Topics').append(b);});
 $('af73Prev').onclick=()=>show(index-1);$('af73Next').onclick=()=>show(index+1);$('af73Skip').onclick=()=>show(index+1);$('af73Exit').onclick=()=>finish();
 // Bar actions must not trigger the application's outside-click handler (Finder).
 bar.addEventListener('click',e=>e.stopPropagation());
 window.addEventListener('click',e=>{if(!active||transition||!e.isTrusted||bar.contains(e.target))return;const s=phases[index],el=e.target;
  if(el.closest('[data-page="admin"],.footer-admin-button,[data-page="tutorial"],#clearHistoryButton,#clearFavoritesButton,.favorite-toggle,[data-history-remove],[data-fav-remove]')){e.preventDefault();e.stopImmediatePropagation();return;}
  if(s.action==='click'&&target?.contains(el))done(()=>true, s.setup==='finder'||target.id==='finderLaunch'?520:180);
  if(s.action==='search'&&el.closest('#searchSuggestions [data-suggest]'))done(()=>!$('resultsPage').hidden);
  if(s.action==='room'&&el.closest('.plan-card g.room'))done();
 },true);
 document.addEventListener('submit',e=>{if(!active||transition)return;const a=phases[index].action;if(a==='search'&&e.target.id==='searchForm')done(()=>!$('resultsPage').hidden);if(a==='route'&&e.target.id==='navigatorForm')done(()=>!$('navRouteResult').hidden);if(a==='finder'&&e.target.id==='finderForm')done(()=>!!q('#finderConversation .finder-message-user'));},true);
 document.addEventListener('change',e=>{if(!active||transition)return;const a=phases[index].action;if(a==='change'&&e.target===target)done();if(a==='floor'&&e.target.closest('.floor-option input'))done();},true);
 document.addEventListener('input',e=>{if(active&&!transition&&phases[index].action==='input'&&e.target===target&&e.target.value.trim())done(()=>!!q('#versioniList summary'),1000);},true);
 document.addEventListener('pointerup',e=>{if(active&&!transition&&phases[index].action==='maproom'&&e.target.closest('#af49MapViewer .af49-map-viewer-scene'))done(()=>!$('af54MapSelection').hidden,180);},true);
 $('logoDialog').addEventListener('close',()=>{if(active&&!transition&&phases[index].action==='logo')done();});
 window.addEventListener('resize',()=>{if(active)setBar();});
 // When the user explicitly returns to Tutorial, terminate the current walkthrough.
 new MutationObserver(()=>{if(active&&!transition&&!page.hidden)finish();}).observe(page,{attributes:true,attributeFilter:['hidden']});
})();
