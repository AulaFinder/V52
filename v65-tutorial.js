/* AulaFinder V65 — Tutorial riorganizzato.
   Si usa esclusivamente il sito autentico, nel frame già previsto dalla V51.
   Un solo controller governa tappe, sottotappe, navigazione e highlight. */
(()=>{'use strict';
 const nested=new URLSearchParams(location.search).has('af65guide');
 const STEPS=[
  {name:'Ricerca',page:'home',intro:'Cerca una classe, un’aula o un docente, apri il risultato e torna alla Home.',phases:[
   ['#searchInput','Scrivi una classe (ad esempio 4AS), un’aula o una sigla docente.'],
   ['#searchForm .search-submit, #searchForm button[type="submit"]','Premi Cerca per ottenere il risultato dai dati reali.'],
   ['#resultsPage .result-card,#searchResults .result-card,#resultsPage .page-topline','Osserva l’intera scheda trovata: puoi consultare giorno, ora e orario completo.'],
   ['#resultsPage [data-page="home"],#mobileHomeButton,#sidebar [data-page="home"]','Torna alla Home con il pulsante indicato nella schermata.']
  ]},
  {name:'Orari',page:'orari',intro:'Consulta gli orari delle Classi, delle Aule e dei Professori, senza cambiare sito.',phases:[
   ['#orariPage [data-schedule="classes"]','Seleziona Classi.'],
   ['#scheduleQuickSearch,#scheduleEntity','Cerca una classe e seleziona il suggerimento.'],
   ['#scheduleContents','Leggi le materie, gli insegnanti e le aule nell’orario della classe.'],
   ['#orariPage [data-schedule="rooms"]','Seleziona Aule.'],
   ['#scheduleQuickSearch,#scheduleEntity','Cerca un’aula e seleziona il suggerimento.'],
   ['#scheduleContents','Leggi l’orario completo dell’aula.'],
   ['#orariPage [data-schedule="teachers"]','Seleziona Professori.'],
   ['#scheduleQuickSearch,#scheduleEntity','Inserisci la sigla docente oppure il nome completo, se disponibile.'],
   ['#scheduleContents','Consulta il calendario settimanale del professore.']
  ]},
  {name:'Disponibilità',page:'orari',intro:'Verifica gli ambienti e i docenti senza lezione prevista, secondo gli orari caricati.',phases:[
   ['#orariPage [data-schedule="freeRooms"]','Apri Aule libere.'],
   ['#scheduleContents','Consulta le aule libere per il giorno e l’ora selezionati.'],
   ['#orariPage [data-schedule="freeTeachers"]','Apri Professori liberi.'],
   ['#scheduleContents','Consulta i docenti senza lezione prevista.']
  ]},
  {name:'Navigatore',page:'navigator',intro:'Scegli una partenza e una destinazione per vedere il percorso schematico.',phases:[
   ['#navFrom','Scrivi o scegli l’aula di partenza.'],
   ['#navTo','Scrivi o scegli l’aula di arrivo.'],
   ['#navigatorForm .navigator-go,#navigatorForm button[type="submit"]','Premi Mostra percorso.'],
   ['#navigatorPage .navigator-map,#navigatorPage .nav-route-layer','Osserva il percorso nei corridoi e i marcatori di arrivo e partenza.']
  ]},
  {name:'Finder',page:'home',intro:'Prova Finder nella Home reale, senza modificare la disposizione del sito.',phases:[
   ['#finderLaunch','Apri Finder dall’orb luminoso.'],
   ['#finderQuestion','Scrivi una domanda oppure usa il microfono, se disponibile.'],
   ['#finderForm button[type="submit"],#finderForm .finder-send','Invia la domanda e leggi la risposta.'],
   ['#finderClearChat','Usa Svuota chat per cancellare la conversazione.']
  ]},
  {name:'Piantine',page:'piantina',intro:'Esplora i piani della scuola e seleziona le aule nelle piantine originali.',phases:[
   ['#piantinaPage .floor-options input[value="terra"],#piantinaPage .floor-filter','Scegli un piano da visualizzare.'],
   ['#piantinaPage .plan-card:not([hidden]) svg g.room','#Seleziona un’aula per evidenziarla e vedere Portami qui e Vedi orario.'],
   ['#piantinaPage .plan-card:not([hidden]) .af49-plan-expand','Apri la piantina a schermo intero.'],
   ['#af49ZoomIn','Premi + per ingrandire; sul telefono puoi anche usare due dita.'],
   ['#af49ZoomOut','Premi − per rimpicciolire.']
  ]},
  {name:'Versioni',page:'versioni',intro:'Esplora la storia del progetto e le anteprime delle Home archiviate.',phases:[
   ['#versioniSearch','Cerca una versione, per esempio V50.'],
   ['#versioniList summary','Apri una scheda per leggere le modifiche e vedere l’anteprima.']
  ]},
  {name:'Altre funzioni',page:'home',intro:'Scopri menu, preferiti, cronologia, marchio, temi e autori.',phases:[
   ['#menuButton','Apri il Menu laterale.'],
   ['#favoritesHeading,.favorites-block','Individua i Preferiti: qui trovi le pagine che hai salvato.'],
   ['#historyHeading,.history-block','Consulta la Cronologia delle ricerche.'],
   ['#themeToggle','Prova a cambiare il tema chiaro/scuro.'],
   ['.site-header .brand-title,#logoButton','Osserva il marchio AulaFinder e prova l’ingrandimento del logo.'],
   ['#siteFooter .team-member,#siteFooter','Scorri al footer e seleziona un creatore del sito.']
  ]}
 ];
 const count=STEPS.length;
 const clamp=(n,max)=>Math.max(0,Math.min(max,n));
 if(nested){
  const root=document.documentElement;root.classList.add('af65-demo');
  const high=document.createElement('div');high.className='af65-highlight';high.setAttribute('aria-hidden','true');
  const dim=document.createElement('div');dim.className='af65-dim';dim.setAttribute('aria-hidden','true');
  document.body.append(dim,high);high.hidden=dim.hidden=true;
  let step=0,phase=0,target=null,scheduled=false,run=0;
  const sameOrigin=location.origin!=='null'?location.origin:'*';
  function tell(message){try{parent.postMessage({type:'af65-tutorial-state',step,phase,message},sameOrigin);}catch(_){}}
  function getPage(){return STEPS[step].page;}
  function nativeNavigate(page){
    if(window.AulaFinderBridge?.navigate?.(page))return;
    const node=[...document.querySelectorAll('.side-link[data-page],button[data-page]')].find(x=>x.dataset.page===page);
    if(node)node.click();
  }
  function prepare(){
   const section=STEPS[step],p=phase;
   if(step===0 && p<2)nativeNavigate('home');
   else if(step===0 && p>=2){ /* Keep the native search result, if already opened. */ }
   else if(step!==7 || p<5)nativeNavigate(section.page);
   if(step===1 || step===2){
     const group=step===2?(p<2?'freeRooms':'freeTeachers'):(p<3?'classes':p<6?'rooms':'teachers');
     const tab=document.querySelector(`#orariPage [data-schedule="${group}"]`);
     if(tab && tab.getAttribute('aria-pressed')!=='true')tab.click();
   }
   if(step===7 && p>=1 && p<=2){const sidebar=document.getElementById('sidebar');if(sidebar&&!sidebar.classList.contains('is-open'))document.getElementById('menuButton')?.click();}
   if(step===7 && p>2){const sidebar=document.getElementById('sidebar');if(sidebar?.classList.contains('is-open'))document.getElementById('menuButton')?.click();}
   if(step!==4 && !document.getElementById('finderPanel')?.hidden)document.getElementById('finderClose')?.click();
   if(step!==5 && !document.getElementById('af49MapViewer')?.hidden)document.getElementById('af49ViewerClose')?.click();
   root.dataset.af65Step=String(step);root.dataset.af52DemoStep=String(step);
  }
  function locate(){
    const selectors=STEPS[step].phases[phase][0].split(',');
    for(const s of selectors){
      try{for(const element of document.querySelectorAll(s.trim())){
        const box=element.getBoundingClientRect();
        if(!element.closest('[hidden]') && box.width>2 && box.height>2) return element;
      }}catch(_){/* selector fallback */}
    }
    return null;
  }
  function draw(){
    scheduled=false;
    if(!target||!target.isConnected||target.closest('[hidden]')){high.hidden=dim.hidden=true;return;}
    const r=target.getBoundingClientRect();
    if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight){high.hidden=dim.hidden=true;return;}
    const inset=4,l=Math.max(0,r.left-inset),t=Math.max(0,r.top-inset);
    high.style.left=l+'px';high.style.top=t+'px';high.style.width=Math.max(2,Math.min(innerWidth-l,r.width+inset*2))+'px';
    high.style.height=Math.max(2,Math.min(innerHeight-t,r.height+inset*2))+'px';
    high.hidden=dim.hidden=false;
  }
  const paint=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(draw);}};
  function reveal(){
    if(!target)return;
    const r=target.getBoundingClientRect();
    if(r.top<20||r.bottom>innerHeight-30){
      // Scroll the actual scroll container, not just window: nested layouts may scroll main.
      if(step===7&&phase===5)document.getElementById('siteFooter')?.scrollIntoView({block:'start',behavior:'instant'});
      else target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    }
  }
  function refresh(){
    const id=++run;
    prepare();
    setTimeout(()=>{
      if(id!==run)return;
      target=locate();
      if(target)reveal();
      setTimeout(()=>{if(id===run){target=locate();paint();}},130);
      tell(target?STEPS[step].phases[phase][1].replace(/^#/, ''):'Usa le frecce della guida per continuare; il controllo sarà disponibile nella pagina indicata.');
    },130);
  }
  function setStep(n,p=0){step=clamp(Number(n)||0,count-1);phase=clamp(Number(p)||0,STEPS[step].phases.length-1);high.hidden=dim.hidden=true;refresh();}
  function complete(){if(phase<STEPS[step].phases.length-1){phase++;refresh();}else tell('Hai completato la funzione. Premi ancora › per passare alla successiva.');}
  window.addEventListener('message',e=>{
   if(location.origin!=='null'&&e.origin!==location.origin)return;
   if(e.source!==parent)return;
   if(e.data?.type==='af65-set-step')setStep(e.data.step,e.data.phase);
  });
  document.addEventListener('click',e=>{
    if(!e.isTrusted)return;
    const el=e.target.closest('button,a[href],summary,[data-schedule],svg g.room');
    if(!el)return;
    if(el.matches('[data-page="admin"]')||el.closest('.footer-admin-button')){e.preventDefault();e.stopImmediatePropagation();return;}
    // La demo non permette navigazione incontrollata; si può comunque usare Home nella Ricerca.
    if(el.dataset.page && ![getPage(),'home'].includes(el.dataset.page)){
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(!target)return;
    if(el===target||target.contains(el)||el.contains(target)||el.closest('g.room')===target){
      if(step===0&&phase===1)setTimeout(()=>{phase=2;refresh();},180);
      else if(!target.matches('input,textarea') && !el.matches('input,textarea'))setTimeout(complete,180);
    }
  },true);
  document.addEventListener('submit',e=>{
    if(!e.isTrusted)return;
    if(step===0&&e.target.id==='searchForm'){phase=2;setTimeout(refresh,160);}
    if(step===3&&e.target.id==='navigatorForm'&&phase===2)setTimeout(complete,160);
    if(step===4&&e.target.id==='finderForm'&&phase===2)setTimeout(complete,160);
  },true);
  window.addEventListener('resize',paint,{passive:true});window.addEventListener('scroll',paint,{passive:true});
  document.addEventListener('transitionend',paint,true);
  window.addEventListener('load',()=>setStep(0));
  return;
 }
 const page=document.getElementById('tutorialPage');
 const frame=document.getElementById('af51LiveFrame');
 if(!page||!frame)return;
 const holder=frame.closest('.af51-live-frame');holder?.classList.add('af65-native-frame');
 // Elimina il sistema di controllo precedentemente duplicato: un solo elemento guida.
 page.querySelectorAll('.af55-guide-toolbar,.af56-guide-toolbar,.af54-guide-controls').forEach(n=>n.remove());
 const toolbar=document.createElement('div');toolbar.className='af65-guide-toolbar';
 toolbar.innerHTML='<div class="af65-guide-instruction" role="status" aria-live="polite"><small>ORA TOCCA A TE</small><span id="af65Hint">Segui il controllo evidenziato nella pagina.</span></div><div class="af65-subcontrols"><button type="button" id="af65Prev" aria-label="Sottopassaggio precedente">‹</button><output id="af65PhaseCount">1 / 4</output><button type="button" id="af65Next" aria-label="Sottopassaggio successivo">›</button></div>';
 holder?.before(toolbar);
 const hint=toolbar.querySelector('#af65Hint'),pp=toolbar.querySelector('#af65Prev'),pn=toolbar.querySelector('#af65Next'),phaseCount=toolbar.querySelector('#af65PhaseCount');
 const tabs=[...page.querySelectorAll('[data-tutorial-select]')],prev=document.getElementById('tutorialPrev'),next=document.getElementById('tutorialNext');
 const title=document.getElementById('af51LiveGuideTitle'),desc=document.getElementById('af52GuideDescription');
 const bar=document.getElementById('tutorialProgressBar'),fill=document.getElementById('tutorialProgressFill'),countEl=document.getElementById('tutorialProgressCount'),no=document.getElementById('af52GuideStepNumber');
 let step=0,phase=0,loaded=false;
 const send=()=>{if(loaded)frame.contentWindow?.postMessage({type:'af65-set-step',step,phase},location.origin==='null'?'*':location.origin)};
 function paint(){
  tabs.forEach((b,i)=>{b.classList.toggle('is-active',i===step);b.setAttribute('aria-selected',String(i===step));b.tabIndex=i===step?0:-1;});
  if(title)title.textContent=STEPS[step].name;
  if(desc)desc.textContent=STEPS[step].intro;
  if(no)no.textContent=String(step+1).padStart(2,'0')+' / '+String(count).padStart(2,'0');
  if(countEl)countEl.textContent=(step+1)+' / '+count;
  if(bar)bar.setAttribute('aria-valuenow',String(step+1));
  if(fill)fill.style.width=((step+1)/count*100)+'%';
  if(prev)prev.disabled=step===0;
  if(next)next.textContent=step===count-1?'Ricomincia ↻':'Avanti →';
  pp.disabled=phase===0;phaseCount.textContent=(phase+1)+' / '+STEPS[step].phases.length;
  pn.setAttribute('aria-label',phase===STEPS[step].phases.length-1?'Continua alla funzione successiva':'Sottopassaggio successivo');
  hint.textContent=STEPS[step].phases[phase][1].replace(/^#/,'');
 }
 function show(s,p=0){step=clamp(s,count-1);phase=clamp(p,STEPS[step].phases.length-1);paint();send();
  if(!page.hidden)requestAnimationFrame(()=>{const r=toolbar.getBoundingClientRect();if(r.top<20||r.top>innerHeight-100)toolbar.scrollIntoView({block:'start',behavior:'instant'});});
 }
 tabs.forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.tutorialSelect))));
 prev?.addEventListener('click',()=>show(step-1));
 next?.addEventListener('click',()=>show(step===count-1?0:step+1));
 pp.addEventListener('click',()=>show(step,phase-1));
 pn.addEventListener('click',()=>{if(phase>=STEPS[step].phases.length-1)show(step===count-1?0:step+1);else show(step,phase+1);});
 frame.addEventListener('load',()=>{loaded=true;send();});
 window.addEventListener('message',e=>{
  if(location.origin!=='null'&&e.origin!==location.origin)return;
  if(e.source!==frame.contentWindow||e.data?.type!=='af65-tutorial-state'||e.data.step!==step)return;
  const p=Number(e.data.phase);
  if(Number.isInteger(p)&&p>=0&&p<STEPS[step].phases.length&&p!==phase){phase=p;paint();}
  if(e.data.message)hint.textContent=e.data.message;
 });
 new MutationObserver(()=>{if(!page.hidden)send()}).observe(page,{attributes:true,attributeFilter:['hidden']});
 paint();
})();
