/* V70 - guida su componenti originali, isolati nel flusso DOM. Nessun ritaglio a coordinate. */
(()=>{'use strict';
 const step=(id,page,target,area,tip,action='click',mode='content',setup='')=>({id,page,target,area,tip,action,mode,setup});
 const groups=[
 {name:'Ricerca',parts:[
 step('search','home','#searchForm','.home-search-area','Cerca una classe, un docente o un’aula (es. 4AS).','search'),
 step('result','results','#searchResults','#searchResults','Consulta il risultato.','observe','content','search'),
 step('home','results','#resultsPage .back-link','#resultsPage .page-topline','Premi ← Home.','click','content','search')]},
 {name:'Orari',parts:[...['classes','rooms','teachers'].flatMap((t,i)=>[
 step('tab-'+t,'orari',`#orariPage [data-schedule="${t}"]`,'.orari-category-tabs',`Premi ${['Classi','Aule','Professori'][i]}.`),
 step('choose-'+t,'orari','#scheduleEntity','#orariFilterRow',`Scegli ${['una classe','un’aula','un docente'][i]}.`,'schedule','content',t),
 step('week-'+t,'orari','#scheduleContents','#scheduleContents','Consulta l’orario settimanale.','observe','content',t)])]},
 {name:'Disponibilità',parts:[
 step('freeRooms','orari','[data-schedule="freeRooms"]','.orari-category-tabs','Premi Aule libere.'),
 step('listRooms','orari','#scheduleContents','#scheduleContents','Consulta le aule senza lezione prevista.','observe','content','freeRooms'),
 step('freeTeachers','orari','[data-schedule="freeTeachers"]','.orari-category-tabs','Premi Professori liberi.'),
 step('listTeachers','orari','#scheduleContents','#scheduleContents','Consulta i docenti senza lezione prevista.','observe','content','freeTeachers')]},
 {name:'Navigatore',parts:[
 step('route','navigator','#navigatorForm','.navigator-panel','Inserisci partenza e arrivo (es. P.03 e Palestra), poi calcola il percorso.','route'),
 step('routeResult','navigator','#navRouteResult','#navRouteResult','Segui il percorso sulla piantina.','observe','content','route')]},
 {name:'Finder',parts:[
 step('finderOpen','home','#finderLaunch','#finderLaunch','Apri Finder.','click','finder'),
 step('finderClass','home','#finderClass','#finderPanel','Scegli la tua classe.','change','finder','finder'),
 step('finderAsk','home','#finderForm','#finderPanel','Scrivi una domanda e inviala.','finder','finder','finder'),
 step('finderRead','home','#finderConversation','#finderPanel','Leggi la risposta.','observe','finder','answer'),
 step('finderClear','home','#finderClearChat','#finderPanel','Svuota la chat.','click','finder','finder'),
 step('finderExpand','home','#finderExpand','#finderPanel','Ingrandisci o riduci Finder.','click','finder','finder'),
 step('finderClose','home','#finderClose','#finderPanel','Chiudi Finder.','click','finder','finder')]},
 {name:'Piantine',parts:[
 step('floor','piantina','.floor-options','.floor-filter','Scegli un piano.','floor'),
 step('room','piantina','.plan-card:not([hidden]) svg.plan','.plan-card:not([hidden])','Tocca un’aula.','room','content','floor'),
 step('mapOpen','piantina','.plan-card:not([hidden]) .af49-plan-expand','.plan-card:not([hidden])','Apri la piantina a schermo intero.','click','content','floor'),
 step('mapRoom','piantina','#af49ViewerStage','#af49MapViewer','Seleziona un’aula.','maproom','map','map'),
 step('mapPlus','piantina','#af49ZoomIn','#af49MapViewer','Premi +.','click','map','map'),
 step('mapMinus','piantina','#af49ZoomOut','#af49MapViewer','Premi −.','click','map','map'),
 step('mapClose','piantina','#af49ViewerClose','#af49MapViewer','Chiudi lo schermo intero.','click','map','map')]},
 {name:'Versioni',parts:[
 step('versionSearch','versioni','#versioniSearch','.versioni-toolbar','Cerca una versione (es. V50).','input'),
 step('versionOpen','versioni','#versioniList summary','#versioniList','Apri una scheda.','click'),
 step('versionRead','versioni','#versioniList details[open]','#versioniList','Leggi le modifiche della versione.','observe','content','version')]},
 {name:'Altre funzioni',parts:[
 step('day','home','#daySelect','.header-controls','Cambia giorno.','change','header'),
 step('hour','home','#hourSelect','.header-controls','Cambia ora.','change','header'),
 step('theme','home','#themeToggle','.site-header','Cambia tema.','click','header'),
 step('brand','home','.site-header .brand-title','.site-header','Tocca AulaFinder per avviare l’orbita.','click','header'),
 step('logo','home','#logoButton','.site-header','Ingrandisci il logo.','click','header'),
 step('logoRead','home','#logoDialog img','#logoDialog','Osserva il logo.','observe','logo','logo'),
 step('menu','home','#menuButton','.site-header','Apri il menu.','click','header'),
 step('favorites','home','#sidebar .favorites-block','#sidebar .favorites-block','Qui trovi i preferiti.','observe','sidebar','sidebar'),
 step('history','home','#sidebar .history-block','#sidebar .history-block','Qui trovi le ricerche recenti.','observe','sidebar','sidebar'),
 step('creators','home','#siteFooter .team-member','#siteFooter .team-list','Tocca un creatore.','click','footer')]}
 ];
 // Restrict availability buttons to their real location, not the sidebar duplicate.
 for(const g of groups)for(const s of g.parts)if(s.target.startsWith('[data-schedule'))s.target='#orariPage '+s.target;
 const clamp=(n,max)=>Math.min(max,Math.max(0,Number(n)||0));
 const position=(g,p)=>{g=clamp(g,groups.length-1);return {g,p:clamp(p,groups[g].parts.length-1)}};
 const next=(g,p,d)=>d>0?(p+1<groups[g].parts.length?{g,p:p+1}:g+1<groups.length?{g:g+1,p:0}:null):(p>0?{g,p:p-1}:g>0?{g:g-1,p:groups[g-1].parts.length-1}:null);
 if(typeof window==='undefined'){module.exports={groups,position,next};return;}
 const $=id=>document.getElementById(id),q=(s,root=document)=>root.querySelector(s),all=(s,root=document)=>[...root.querySelectorAll(s)];
 const origin=location.origin==='null'?'*':location.origin, trusted=e=>origin==='*'||e.origin===origin;
 const nested=new URLSearchParams(location.search).has('af70guide')&&parent!==window;
 if(nested){
  const root=document.documentElement;root.classList.add('af70-slice');
  let phase=null,token=-1,epoch=0,done=false,area=null,target=null,observer=null,paintId=0;
  const send=(type,extra={})=>parent.postMessage({type:'af70-'+type,token,...extra},origin);
  const pruned=new Map();
  function prune(x){if(!pruned.has(x))pruned.set(x,[x.style.getPropertyValue('display'),x.style.getPropertyPriority('display')]);x.setAttribute('data-af70-prune','');x.style.setProperty('display','none','important');}
  const clear=()=>{for(const [x,[value,priority]] of pruned){x.removeAttribute('data-af70-prune');if(value)x.style.setProperty('display',value,priority);else x.style.removeProperty('display');}pruned.clear();all('.af70-target').forEach(x=>x.classList.remove('af70-target'));observer?.disconnect();observer=null;};
  const click=x=>x?.click();
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const go=p=>{if($(p+'Page')?.hidden)window.AulaFinderBridge.navigate(p);};
  const isVisible=x=>!!x&&x.isConnected&&!x.closest('[hidden]')&&x.getClientRects().length>0&&getComputedStyle(x).visibility!=='hidden';
  const get=(s,scope=document)=>all(s,scope).find(isVisible)||null;
  function isolate(el,stop){if(!el||!stop?.contains(el))return;for(let n=el;n&&n!==stop;n=n.parentElement){for(const sib of n.parentElement.children)if(sib!==n)prune(sib);}}
  function floor(){const boxes=all('.floor-option input');if(!boxes.some(b=>b.checked))click(boxes.find(b=>b.value==='terra')||boxes[0]);}
  function openFinder(){if($('finderLaunch').getAttribute('aria-expanded')!=='true')click($('finderLaunch'));}
  function closeFinder(){if($('finderLaunch').getAttribute('aria-expanded')==='true')click($('finderClose'));}
  function openMap(){floor();if($('af49MapViewer')?.hidden)click(get('.plan-card:not([hidden]) .af49-plan-expand'));}
  function closeMap(){if(!$('af49MapViewer')?.hidden)click($('af49ViewerClose'));}
  function exampleSearch(){go('home');$('searchInput').value='4AS';$('searchForm').requestSubmit();}
  function schedule(t){if(!q(`#orariPage [data-schedule="${t}"][aria-pressed="true"]`)||$('orariPage').hidden||(!t.startsWith('free')&&!$('scheduleEntity').options.length))window.AulaFinderBridge.schedule(t);}
  async function prepare(s,g){
   // Show the real page before querying any control. No stale hidden ancestor from another step.
   root.dataset.af70Mode=s.mode==='map'&&$('af49MapViewer')?.hidden?'content':s.mode==='logo'&&!$('logoDialog').open?'header':s.mode;root.dataset.af52DemoStep=String(g);root.dataset.af70Phase=s.id;
   if(s.mode!=='finder')closeFinder();if(s.mode!=='map')closeMap();
   if(s.mode!=='logo'&&$('logoDialog').open)$('logoDialog').close();
   if(s.page==='results'){if($('resultsPage').hidden||!$('searchResults').children.length)exampleSearch();}else go(s.page);
   if(s.page==='orari'){
    if(s.setup)schedule(s.setup);else if(!$('scheduleEntity').options.length)schedule('classes');
   }
   if(s.setup==='route'&&$('navRouteResult').hidden){$('navFrom').value='P.03';$('navTo').value='Palestra';$('navigatorForm').requestSubmit();}
   if(s.setup==='floor'||s.setup==='map')floor();if(s.setup==='map'){openMap();root.dataset.af70Mode='map';}
   if(s.id==='finderOpen')closeFinder();
   if(s.setup==='finder'||s.setup==='answer'){openFinder();await wait(520);if(s.setup==='answer'&&!q('#finderConversation .finder-message-user')){const cls=$('finderClass');if(!cls.value){cls.selectedIndex=1;cls.dispatchEvent(new Event('change',{bubbles:true}));}$('finderQuestion').value='Che materie ho domani?';$('finderForm').requestSubmit();await wait(150);}}
   if(s.id==='finderOpen')await wait(320);
   if(['versionOpen','versionRead'].includes(s.id)&&!q('#versioniList summary')){$('versioniSearch').value='';$('versioniSearch').dispatchEvent(new Event('input',{bubbles:true}));}if(s.setup==='version'&&!q('#versioniList details[open]'))click(get('#versioniList summary'));
   if(s.setup==='logo'&&!$('logoDialog').open){click($('logoButton'));await wait(450);}if(s.mode==='logo')root.dataset.af70Mode='logo';
   if(s.setup==='sidebar'){if(!$('sidebar').classList.contains('is-open'))click($('menuButton'));all('#sidebar .favorites-block,#sidebar .history-block').forEach(x=>x.hidden=false);}
   if(s.id==='menu'&&$('sidebar').classList.contains('is-open'))click($('menuButton'));
  }
  function height(){if(!phase||!area||done)return;const fixed=['finder','map','logo'].includes(phase.mode);let h=phase.id==='finderOpen'&&$('finderLaunch').getAttribute('aria-expanded')!=='true'?140:fixed?(innerWidth<600?570:650):Math.ceil(area.getBoundingClientRect().bottom+scrollY+28);if(!fixed){for(const x of all('#searchSuggestions:not([hidden]),#scheduleQuickResults:not([hidden]),.nav-input-suggestions:not([hidden])'))if(isVisible(x))h=Math.max(h,Math.ceil(x.getBoundingClientRect().bottom+scrollY+18));}h=Math.max(110,Math.min(2600,h));send('height',{height:h,targetTop:target?.getBoundingClientRect().top,targetBottom:target?.getBoundingClientRect().bottom});}
  function paint(){if(!paintId)paintId=requestAnimationFrame(()=>{paintId=0;height();});}
  async function activate(m){if(m.token===token)return;if(m.token<token)return;token=m.token;const mine=++epoch;done=false;clear();area=null;target=null;const pos=position(m.g,m.p);phase=groups[pos.g].parts[pos.p];const s=phase;
   try{await prepare(s,pos.g);if(mine!==epoch)return;
    for(let i=0;i<35;i++){
     if(mine!==epoch)return;
     // Scope the area and target to the active native page or overlay, not the header or sidebar duplicate.
     const scope=s.mode==='content'?$(s.page+'Page'):document;
     area=get(s.area,scope)||null;target=area?(area.matches(s.target)?area:get(s.target,area)):null;
     if(!target&&area){const candidate=get(s.target,scope);if(candidate&&area.contains(candidate))target=candidate;}
     if(area&&target)break;await wait(85);
    }
    if(!area||!target){send('missing',{id:s.id});return;}
    if(s.mode==='content'){const page=$(s.page+'Page');isolate(area,page);if(s.id==='search')all('#freeRoomsShortcut,#freeTeachersShortcut,#homeFavorites',area).forEach(prune);if(s.id==='versionOpen'||s.id==='versionRead'){const card=target.closest('details');if(card)isolate(card,area);}}
    if(s.mode==='sidebar')isolate(area,$('sidebar'));if(s.mode==='footer')isolate(area,$('siteFooter'));
    target.classList.add('af70-target');document.activeElement?.blur?.();window.scrollTo(0,0);
    observer=new ResizeObserver(paint);observer.observe(area);observer.observe(document.body);for(const x of all('#searchSuggestions,#scheduleQuickResults,.nav-input-suggestions'))observer.observe(x);
    send('shown',{id:s.id});height();setTimeout(paint,250);setTimeout(paint,600);
   }catch(e){console.error('V70 tutorial',s.id,e);send('missing',{id:s.id});}
  }
  function complete(){if(done||!phase)return;done=true;send('done',{id:phase.id});}
  function after(test,delay=150){const mine=epoch;setTimeout(()=>{if(mine===epoch&&!done&&test())complete();},delay);}
  const within=(e,sel)=>e.target instanceof Element&&e.target.closest(sel);
  window.addEventListener('click',e=>{
   if(!e.isTrusted||!phase||done)return;
   if(within(e,'a[href], [data-page="admin"], [data-page="tutorial"], #clearHistoryButton,#clearFavoritesButton,[data-fav-remove],[data-history-remove],.favorite-toggle')){e.preventDefault();e.stopImmediatePropagation();return;}
   if(phase.action==='observe'&&within(e,'[data-page],[data-schedule],[data-nav-destination],[data-map-action],.af49-version-live-button')){e.preventDefault();e.stopImmediatePropagation();return;}
   if(phase.action==='click'&&target&&(target===e.target||target.contains(e.target))){if(phase.id==='finderOpen')setTimeout(paint,80);after(()=>true,phase.mode==='finder'||phase.id==='logo'?520:180);}
   if(phase.action==='search'&&within(e,'#searchSuggestions [data-suggest]'))after(()=>!$('resultsPage').hidden);
   if(phase.action==='schedule'&&within(e,'#scheduleQuickResults button'))after(()=>true);
   if(phase.action==='room'&&within(e,'.plan-card g.room'))after(()=>true);
  },true);
  document.addEventListener('pointerup',e=>{if(e.isTrusted&&phase?.action==='maproom'&&within(e,'#af49MapViewer .af49-map-viewer-scene'))after(()=>!$('af54MapSelection').hidden,180);},true);
  document.addEventListener('change',e=>{if(!e.isTrusted||!phase||done)return;if(['change','schedule'].includes(phase.action)&&e.target===target)after(()=>true);if(phase.action==='floor'&&within(e,'.floor-option input'))after(()=>true);paint();},true);
  let inputTimer=0;document.addEventListener('input',e=>{if(!e.isTrusted||!phase||done)return;paint();if(phase.action==='input'&&e.target===target&&e.target.value.trim()){clearTimeout(inputTimer);const mine=epoch;inputTimer=setTimeout(()=>{if(mine===epoch)complete();},950);}},true);
  document.addEventListener('submit',e=>{if(!e.isTrusted||!phase||done)return;const checks={search:['searchForm',()=>!$('resultsPage').hidden],route:['navigatorForm',()=>!$('navRouteResult').hidden],finder:['finderForm',()=>!!q('#finderConversation .finder-message-user')]};const c=checks[phase.action];if(c&&e.target.id===c[0])after(c[1],280);},true);
  document.addEventListener('keydown',e=>{if(e.isTrusted&&phase?.action==='search'&&e.key==='Enter')after(()=>!$('resultsPage').hidden,250);},true);
  addEventListener('resize',paint);addEventListener('message',e=>{if(e.source!==parent||!trusted(e)||e.data?.type!=='af70-show')return;activate(e.data);});
  send('ready');return;
 }
 const page=$('tutorialPage'),frame=$('af51LiveFrame');if(!page||!frame)return;
 const stage=frame.parentElement;stage.classList.add('af70-stage');
 const toolbar=document.createElement('div');toolbar.className='af70-toolbar';toolbar.innerHTML='<div class="af70-instruction"><strong id="af70Hint" aria-live="polite"></strong><span id="af70Status" role="status"></span></div><div class="af70-actions"><button id="af70Prev" type="button">← Indietro</button><span id="af70Count"></span><button id="af70Next" type="button">Avanti →</button><button id="af70Skip" type="button">Salta</button><button id="af70Retry" type="button" hidden>Riprova</button></div>';
 stage.before(toolbar);const tabs=all('[data-tutorial-select]',page);let g=0,p=0,token=0,ready=false,auto=0,retry=0,finished=false,revealed=-1;
 const status=$('af70Status'),hint=$('af70Hint'),nextBtn=$('af70Next'),prev=$('af70Prev'),retryBtn=$('af70Retry');
 function paint(){const group=groups[g];hint.textContent=group.parts[p].tip;$('af70Count').textContent=`${p+1}/${group.parts.length}`;tabs.forEach((b,i)=>{b.classList.toggle('is-active',i===g);b.setAttribute('aria-selected',String(i===g));b.tabIndex=0;b.disabled=false;});$('tutorialProgressCount').textContent=`${g+1} / ${groups.length}`;$('tutorialProgressBar').setAttribute('aria-valuenow',g+1);$('tutorialProgressFill').style.width=`${(g+1)/groups.length*100}%`;prev.disabled=!next(g,p,-1);nextBtn.disabled=finished;nextBtn.textContent=next(g,p,1)?'Avanti →':'Termina ✓';}
 function transmit(){if(!page.hidden&&ready)frame.contentWindow?.postMessage({type:'af70-show',g,p,token},origin);}
 function show(ng,np){({g,p}=position(ng,np));token++;finished=false;clearTimeout(auto);clearTimeout(retry);paint();status.textContent='';retryBtn.hidden=true;stage.dataset.loading='1';const part=groups[g].parts[p],mode=part.mode;stage.style.setProperty('--af70-height',`${part.id==='finderOpen'?140:['finder','map','logo'].includes(mode)?(stage.clientWidth<600?570:650):400}px`);transmit();retry=setTimeout(()=>{if(stage.dataset.loading==='1'){status.textContent='Impossibile caricare il controllo.';retryBtn.hidden=false;stage.dataset.loading='error';}},7500);}
 function move(d){const n=next(g,p,d);if(n)show(n.g,n.p);else if(d>0){finished=true;clearTimeout(auto);status.textContent='✓ Tutorial completato';paint();}}
 prev.onclick=()=>move(-1);nextBtn.onclick=()=>move(1);$('af70Skip').onclick=()=>move(1);retryBtn.onclick=()=>{ready=false;show(g,p);frame.src=frame.dataset.liveSrc+'&reload='+Date.now();};
 tabs.forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();show(Number(b.dataset.tutorialSelect),0);},true));
 function open(){if(page.hidden)return;if(!frame.hasAttribute('src')){show(g,p);frame.src=frame.dataset.liveSrc;}else if(ready)show(g,p);}
 addEventListener('message',e=>{if(e.source!==frame.contentWindow||!trusted(e)||!e.data?.type?.startsWith('af70-'))return;const m=e.data;if(m.type==='af70-ready'){ready=true;transmit();return;}if(m.token!==token)return;
  if(m.type==='af70-shown'){stage.dataset.loading='0';clearTimeout(retry);status.textContent='';retryBtn.hidden=true;}
  if(m.type==='af70-height'&&Number.isFinite(m.height)){stage.style.setProperty('--af70-height',`${Math.max(110,Math.min(2600,m.height))}px`);if(revealed!==token&&Number.isFinite(m.targetTop)){revealed=token;requestAnimationFrame(()=>{if(m.token!==token||page.hidden)return;const r=frame.getBoundingClientRect(),top=r.top+m.targetTop,bottom=r.top+Math.min(m.targetBottom,m.targetTop+100);if(top<12||bottom>innerHeight-12){window.scrollBy({top:top-Math.max(25,innerHeight*.32),behavior:'instant'});}});}}
  if(m.type==='af70-missing'){stage.dataset.loading='error';clearTimeout(retry);status.textContent='Controllo non disponibile.';retryBtn.hidden=false;}
  if(m.type==='af70-done'&&!finished){status.textContent='✓ Fatto';clearTimeout(auto);auto=setTimeout(()=>move(1),450);}
 });
 frame.addEventListener('load',()=>{if(ready)transmit();});new MutationObserver(()=>{if(!page.hidden)open();else clearTimeout(auto);}).observe(page,{attributes:true,attributeFilter:['hidden']});paint();open();
})();
