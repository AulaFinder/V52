/* AulaFinder V45 - Finder: assistente deterministico basato esclusivamente sugli orari locali.
   Il riconoscimento vocale e' opzionale e dipende dalle API del browser. */
(() => {
  'use strict';
  const DATA = window.AULAFINDER_DATA;
  const panel = document.getElementById('finderPanel');
  if (!DATA || !panel) return;
  const $ = id => document.getElementById(id);
  const launch = $('finderLaunch'), close = $('finderClose'), select = $('finderClass');
  const log = $('finderConversation'), input = $('finderQuestion');
  const form = $('finderForm'), status = $('finderStatus');
  const voiceSearch = $('searchVoiceButton'), voiceFinder = $('finderMic');
  const daySel = $('daySelect'), hourSel = $('hourSelect'), mainSearch = $('searchInput');
  const days = DATA.days;
  const lower = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const teacherLabel = code => code ? ((window.AULAFINDER_DOCENTI?.mode==='reali' && window.AULAFINDER_DOCENTI?.names?.[code]) || code) : 'Docente non indicato';
  const maxOutput = 2600;
  let selectedClass = '';
  let activeRecognition = null;

  const allClasses = Object.keys(DATA.classes).sort((a,b)=>a.localeCompare(b,'it',{numeric:true}));
  select.insertAdjacentHTML('beforeend', allClasses.map(id=>`<option value="${id}">Classe ${id}</option>`).join(''));
  try { const stored = localStorage.getItem('aulafinder.finder.class');if(allClasses.includes(stored))selectedClass=stored; } catch (_) {}
  select.value=selectedClass;
  select.addEventListener('change',()=>{
    selectedClass=select.value;
    try {if(!new URLSearchParams(location.search).has('af69guide'))localStorage.setItem('aulafinder.finder.class',selectedClass);}catch(_){}
  });

  // Origin-aware opening and closing, independent of device width.
  let panelMotion=null,desiredOpen=false;
  const prefersReduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  function animatePanel(open){
    panelMotion?.cancel();panelMotion=null;
    const r=panel.getBoundingClientRect(),b=launch.getBoundingClientRect();
    const dx=b.left+b.width/2-r.left-r.width/2;
    const dy=b.top+b.height/2-r.top-r.height/2;
    const compact={transform:`translate3d(${dx}px, ${dy}px, 0) scale(.14)`,opacity:0};
    const full={transform:'translate3d(0,0,0) scale(1)',opacity:1};
    const anim=panel.animate(open?[compact,full]:[full,compact],{
       duration:open?465:280,easing:open?'cubic-bezier(.17,.86,.22,1)':'cubic-bezier(.4,0,.55,1)',fill:'both'
    });panelMotion=anim;
    anim.finished.then(()=>{
      if(panelMotion!==anim)return;
      if(!open&&!desiredOpen)panel.hidden=true;
      // Keep the final native transform; cancel the animation only after the state is stable.
      anim.cancel();panelMotion=null;
    }).catch(()=>{});
  }
  const setOpen = open => {
    desiredOpen=!!open;
    if(open){
      panel.hidden=false;
      updatePanelPosition();
      if(!prefersReduced())animatePanel(true);
      const active=window.AulaFinderBridge?.getCurrentClass?.();
      if(active && allClasses.includes(active) && !selectedClass){selectedClass=active;select.value=active;}
      // Nessun autofocus: su telefono non si apre la tastiera da sola.
    }else{
      try{activeRecognition?.stop();}catch(_){}
      if(panel.hidden){launch.setAttribute('aria-expanded','false');return;}
      if(prefersReduced()){panelMotion?.cancel();panel.hidden=true;panelMotion=null;}
      else animatePanel(false);
      launch.focus({preventScroll:true});
    }
    launch.setAttribute('aria-expanded',String(open));
  };
  // V60: orb sempre nella stessa posizione della finestra, senza drag o puntina.
  // In questo modo le vecchie coordinate salvate non possono più spostarlo.
  const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
  function updatePanelPosition(){
    if(panel.hidden||panel.classList.contains('is-maximized'))return;
    const r=launch.getBoundingClientRect();
    const w=panel.offsetWidth,h=panel.offsetHeight;
    panel.style.left=clamp(r.left,8,Math.max(8,innerWidth-w-8))+'px';
    panel.style.top=clamp(r.top-h-10,8,Math.max(8,innerHeight-h-8))+'px';
    panel.style.right='auto';panel.style.bottom='auto';
  }
  launch.addEventListener('click',()=>setOpen(!desiredOpen));
  window.addEventListener('resize',updatePanelPosition);
  launch.removeAttribute('title');
  launch.setAttribute('aria-label','Apri o chiudi Finder');
  close.addEventListener('click',()=>setOpen(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && desiredOpen)setOpen(false);});
  document.addEventListener('click',e=>{
    if(desiredOpen && !panel.contains(e.target) && !launch.contains(e.target) && !e.target.closest?.('#af49MapViewer'))setOpen(false);
  });

  // Finestra mobile: spostamento trascinando la testata e posizione persistente.
  const panelKey='aulafinder.finder.panel.v49';
  const panelHead=panel.querySelector('.finder-panel-head');
  let windowDrag=null,panelCustom=false,panelSaved=null;
  function limitPanel(x,y){
    const w=panel.offsetWidth||320,h=panel.offsetHeight||350;
    return {x:clamp(x,8,Math.max(8,innerWidth-w-8)),y:clamp(y,8,Math.max(8,innerHeight-h-8))};
  }
  function movePanel(x,y){
    const p=limitPanel(x,y);panel.style.left=p.x+'px';panel.style.top=p.y+'px';panel.style.right='auto';panel.style.bottom='auto';
    return p;
  }
  function savePanel(){
    const rect=panel.getBoundingClientRect();panelSaved=movePanel(rect.left,rect.top);panelCustom=true;
    try{if(!new URLSearchParams(location.search).has('af70guide'))localStorage.setItem(panelKey,JSON.stringify(panelSaved));}catch(_){}
  }
  // L'utente puo' ridimensionare Finder; la finestra rimane ancorata all'orb.
  panelHead.removeAttribute('title');
  panelHead.style.cursor='default';
  // V51: manual resizing by pointer (mouse/touch/pen) and accessible keyboard.
  const resizeHandle=$('finderResize');
  const dimensionsKey='aulafinder.finder.dimensions.v51';
  let panelSize=null, resizeDrag=null;
  const limits=()=>({minW:Math.min(295,innerWidth-16),minH:Math.min(300,innerHeight-16),maxW:innerWidth-16,maxH:innerHeight-16});
  function applySize(w,h){
    const l=limits();
    const width=clamp(w,l.minW,l.maxW),height=clamp(h,l.minH,l.maxH);
    panel.style.width=width+'px';panel.style.height=height+'px';panel.style.maxHeight='none';
    panelSize={width,height};
    if(!panel.hidden&&!panel.classList.contains('is-maximized')){
      updatePanelPosition();
    }
  }
  function saveSize(){try{if(!new URLSearchParams(location.search).has('af70guide'))localStorage.setItem(dimensionsKey,JSON.stringify(panelSize));}catch(_){}}
  try{
    const stored=JSON.parse(localStorage.getItem(dimensionsKey)||'null');
    if(stored && Number.isFinite(stored.width)&&Number.isFinite(stored.height))applySize(stored.width,stored.height);
  }catch(_){}
  resizeHandle?.addEventListener('pointerdown',e=>{
    if(e.button!==0||panel.classList.contains('is-maximized'))return;
    e.preventDefault();e.stopPropagation();
    resizeDrag={id:e.pointerId,x:e.clientX,y:e.clientY,width:panel.offsetWidth,height:panel.offsetHeight};
    try{resizeHandle.setPointerCapture(e.pointerId);}catch(_){}
  });
  resizeHandle?.addEventListener('pointermove',e=>{
    if(!resizeDrag||resizeDrag.id!==e.pointerId)return;
    e.preventDefault();applySize(resizeDrag.width+e.clientX-resizeDrag.x,resizeDrag.height+e.clientY-resizeDrag.y);
  });
  const finishResize=e=>{if(!resizeDrag||resizeDrag.id!==e.pointerId)return;resizeDrag=null;saveSize();};
  resizeHandle?.addEventListener('pointerup',finishResize);
  resizeHandle?.addEventListener('pointercancel',finishResize);
  resizeHandle?.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();const step=e.shiftKey?50:18;
    applySize(panel.offsetWidth+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0),
      panel.offsetHeight+(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0));saveSize();
  });
  window.addEventListener('resize',()=>{
    if(panelSize)applySize(panelSize.width,panelSize.height);
  });
  let resizingAnimation=null;
  $('finderExpand')?.addEventListener('click',event=>{
    event.stopPropagation();
    if(panel.hidden)return;
    // Do not restart the entry/exit animation while maximizing.
    desiredOpen=true;launch.setAttribute('aria-expanded','true');
    // FLIP: la finestra si espande dalla propria posizione, senza uscire e rientrare.
    panelMotion?.cancel();panelMotion=null;resizingAnimation?.cancel();
    const before=panel.getBoundingClientRect();
    const expanded=panel.classList.toggle('is-maximized');$('finderExpand').setAttribute('aria-pressed',String(expanded));
    $('finderExpand').innerHTML=expanded?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 9h6V3M21 9h-6V3M3 15h6v6m12-6h-6v6"/></svg>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 3H3v6M15 3h6v6M3 15v6h6m12-6v6h-6"/></svg>';
    if(!expanded)updatePanelPosition();
    const after=panel.getBoundingClientRect();
    if(!prefersReduced()&&before.width&&after.width){
      // V58: l'animazione FLIP precedente trasformava l'intero pannello
      // fuori dal viewport per alcuni fotogrammi. Manteniamo il pannello
      // sempre nella posizione finale ed animiamo soltanto il suo ritaglio.
      resizingAnimation=panel.animate([
        {clipPath:'inset(3% 3% 3% 3% round 22px)',opacity:.95},
        {clipPath:expanded?'inset(0 round 16px)':'inset(0 round 22px)',opacity:1}
      ],{duration:310,easing:'cubic-bezier(.2,.82,.22,1)'});
      const running=resizingAnimation;
      running.finished.then(()=>{if(resizingAnimation===running)resizingAnimation=null;}).catch(()=>{});
    }
  });
  // Riavvia il filmato leggero soltanto quando Finder è visibile; evita un timer continuo.
  const orb=panel.querySelector('.finder-head-orb video');
  function resumeOrb(){
    if(panel.hidden||document.hidden||!orb)return;
    orb.loop=true;orb.muted=true;
    if(orb.paused || orb.ended){try{const p=orb.play();p?.catch?.(()=>{});}catch(_){}}
  }
  orb?.addEventListener('pause',()=>orb.classList.add('is-paused'));
  orb?.addEventListener('playing',()=>orb.classList.remove('is-paused'));
  orb?.addEventListener('ended',()=>{orb.currentTime=0;resumeOrb();});
  document.addEventListener('visibilitychange',resumeOrb);
  window.addEventListener('focus',resumeOrb);
  const panelObserver=new MutationObserver(()=>{if(!panel.hidden)resumeOrb();});
  panelObserver.observe(panel,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('resize',()=>{
    if(!panel.classList.contains('is-maximized'))updatePanelPosition();
  });
  // Suggerimenti organizzati per casi d'uso; nessun testo è inviato a servizi esterni.
  const questions=[
    ['Per la scuola',['Sono distrutto, aiutami a preparare lo zaino per domani','Che materie ho domani?','Che lezioni ho oggi?','Quali materie ho venerdì?','Cosa ho alla prossima ora?','Che aula ho dopo?','Mostrami l’orario di lunedì','Quante lezioni ho mercoledì?']],
    ['Aule e docenti',['Quali aule sono libere?','Ci sono aule disponibili alla terza ora?','Quali professori sono liberi?','Quali docenti hanno un’ora buca?','Dove si trova S.07?','Dov’è l’Archivio?','A che piano si trova la Palestra?','Come trovo la T.08?']],
    ['Come usare AulaFinder',['Come funziona il navigatore?','Come posso aprire una piantina a schermo intero?','Come aggiungo un preferito?','Come cambio il tema scuro?','Come cerco un professore?','Dove vedo le versioni precedenti?','Come uso il tutorial?','Come capisco se un’aula è libera?' ,'A cosa serve Finder?','Non mi funziona il microfono, cosa faccio?']]
  ];
  const promptBox=$('finderPrompts');
  if(promptBox){
    promptBox.replaceChildren();
    questions.forEach(([heading,items])=>{
      const group=document.createElement('div');group.className='finder-prompt-group';
      const title=document.createElement('strong');title.textContent=heading;group.append(title);
      items.forEach(q=>{const b=document.createElement('button');b.type='button';b.dataset.finderPrompt=q;b.textContent=q;group.append(b);});
      promptBox.append(group);
    });
  }


  function nowRome(){
    const now=new Date();
    const short = new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Rome',weekday:'short'}).format(now);
    const dayIndex={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6}[short]??0;
    return {dayIndex,now};
  }
  function tomorrow(){const n=days.indexOf(daySel.value);return (n>=0?n:nowRome().dayIndex)+1;}
  const tomorrowSchoolLabel=()=>{
    const i=tomorrow();return i<5?days[i]:null;
  };
  function nextSchoolDay(day){const idx=days.indexOf(day);return days[(idx+1)%5];}
  const roomLabel = room => room ? (room==='Palestra' ? 'Palestra' : `aula ${room}`) : 'aula non indicata';
  const slotText = (slot, idx) => slot ? `${idx+1}: ${slot.subject} (${roomLabel(slot.room)}, ${teacherLabel(slot.teacher)})` : `${idx+1}: nessuna lezione prevista`;

  function answerLegacy(raw){
    const q=lower(raw).replace(/[?!.]/g,' ');
    const day=daySel.value, index=Number(hourSel.value)-1;
    const classId=selectedClass || window.AulaFinderBridge?.getCurrentClass?.();
    const item=DATA.classes[classId];
    const needsClass = /materi|lezion|prossima|domani|oggi|orario|dove.*(mia|prossima)|che aula (ho|avr)/.test(q);
    if(needsClass&&!item)return 'Per rispondere devo conoscere la tua classe. Selezionala dal menu “La tua classe” qui sopra.';

    if(/domani|giorno dopo/.test(q)){
      const tom=tomorrowSchoolLabel();
      if(!tom)return 'Domani non è un giorno scolastico (lunedì-venerdì). Puoi chiedermi il prossimo giorno di scuola.';
      const slots=item.days[tom]||[];
      return `Domani, ${tom}, la classe ${classId} ha:\n${slots.map(slotText).join('\n')}`;
    }
    if(/oggi/.test(q)){
      const d=nowRome().dayIndex;
      if(d>=5)return 'Oggi non è previsto un giorno scolastico: gli orari disponibili sono da lunedì a venerdì.';
      return `Oggi, ${days[d]}, la classe ${classId} ha:\n${(item.days[days[d]]||[]).map(slotText).join('\n')}`;
    }
    if(/prossim|ora dopo|che lezione ho dopo|che materia ho dopo/.test(q)){
      const nextIndex=index+1;
      if(nextIndex>=6){
        const nextDay=nextSchoolDay(day);
        const nextSlot=item.days[nextDay]?.[0];
        return `Hai selezionato la 6ª ora di ${day}, quindi non ci sono altre ore quel giorno. La prima ora del giorno scolastico successivo, ${nextDay}, è: ${nextSlot?`${nextSlot.subject}, ${roomLabel(nextSlot.room)}, con ${teacherLabel(nextSlot.teacher)}`:'nessuna lezione prevista'}.`;
      }
      const slot=item.days[day]?.[nextIndex];
      if(/dove|aula/.test(q))return slot ? `Alla ${nextIndex+1}ª ora di ${day}, la classe ${classId} sarà in ${roomLabel(slot.room)} per ${slot.subject}.` : `Alla ${nextIndex+1}ª ora di ${day} non è prevista una lezione per la classe ${classId}.`;
      return slot ? `Alla ${nextIndex+1}ª ora di ${day} hai ${slot.subject}, in ${roomLabel(slot.room)}, con ${teacherLabel(slot.teacher)}.` : `Alla ${nextIndex+1}ª ora di ${day} non è prevista una lezione per la classe ${classId}.`;
    }
    if(/ora buca|ore buche|professor.*liber|docent.*liber/.test(q)){
      const free=Object.entries(DATA.teachers).filter(([,teacher])=>{
        const a=teacher.days?.[day]||[];
        return !a[index] && a.slice(0,index).some(Boolean) && a.slice(index+1).some(Boolean);
      }).map(([id])=>id);
      return `A ${day}, ${index+1}ª ora, i professori con un'ora buca sono ${free.length}${free.length?': '+free.slice(0,18).join(', ')+(free.length>18?'…':''):'.'}. È una previsione da orario, non una conferma della loro presenza a scuola.`;
    }
    if(/aul.*liber|aula disponibile|aule disponibili/.test(q)){
      const free=DATA.freeRooms[day]?.[index]||[];
      return `Aule libere a ${day}, ${index+1}ª ora (${free.length}): ${free.join(', ')||'nessuna'}. Non sono disponibilità in tempo reale.`;
    }
    if(/orario|tutte.*lezion|settimana/.test(q)){
      window.AulaFinderBridge?.showClass?.(classId);
      return `Ho aperto l'orario completo della classe ${classId}. Puoi consultare tutte le materie, le aule e i docenti della settimana.`;
    }
    if(/quale (aula|lezione|materia)|che (aula|lezione|materia)|cosa ho/.test(q)){
      const match=q.match(/(?:ora|alla)\s*([1-6])/);
      const wanted=match?Number(match[1])-1:index;
      const slot=item?.days?.[day]?.[wanted];
      if(!item)return 'Seleziona prima la tua classe nel menu Finder.';
      return slot?`Per la classe ${classId}, ${day}, ${wanted+1}ª ora: ${slot.subject}, ${roomLabel(slot.room)}, con ${teacherLabel(slot.teacher)}.`:`Per la classe ${classId}, ${day}, ${wanted+1}ª ora non c'è una lezione prevista.`;
    }
    const roomMatch=q.match(/\b([stp])\s*\.?\s*(\d{1,2})\b|\b([123])\.(\d{1,2})\b/);
    if(roomMatch){
      const code=roomMatch[1]?`${roomMatch[1].toUpperCase()}.${roomMatch[2].padStart(2,'0')}`:`${roomMatch[3]}.${roomMatch[4].padStart(2,'0')}`;
      const floor=code[0]==='S'||code[0]==='P'?'semiterrato':code[0]==='T'?'piano terra':`piano ${code[0]}`;
      return `L'aula ${code} si trova al ${floor}. Per vedere la posizione esatta, apri Piantina o Navigatore.`;
    }
    return `Posso rispondere a domande come: “Che materie ho domani?”, “Che lezione ho la prossima ora?”, “Dove sarà la mia prossima aula?”, “Quali aule sono libere?” oppure “Mostrami l'orario della mia classe”.\nPer “prossima ora” e le disponibilità seguo Giorno e Ora selezionati nell'intestazione del sito.`;
  }

  // Motore locale: interpreta richieste naturali senza inviare messaggi a servizi esterni.
  const dialogue={lastIntent:null,lastDay:null};
  function normalizedText(s){return lower(s).replace(/[’']/g,"'").replace(/[?!,:;]+/g,' ').replace(/\s+/g,' ').trim();}
  function schoolDay(raw){
    const s=normalizedText(raw);
    const picked=days.indexOf(daySel.value);
    const base=picked>=0?picked:nowRome().dayIndex;
    if(/dopodomani|dopo domani/.test(s))return {day:(base+2)%7<5?days[(base+2)%7]:null,label:'dopodomani'};
    if(/domani/.test(s))return {day:(base+1)%7<5?days[(base+1)%7]:null,label:'domani'};
    if(/oggi|stasera|stamattina/.test(s))return {day:base<5?days[base]:null,label:'oggi'};
    const found=days.find(d=>s.includes(lower(d)));
    if(found)return {day:found,label:found};
    if(/prossim[oa] giorno|prossim[oa] settimana|giorno dopo/.test(s))return {day:days[(base+1)%5],label:'prossimo giorno scolastico'};
    return null;
  }
  function itemClass(classOverride=''){
    const id=classOverride||selectedClass||window.AulaFinderBridge?.getCurrentClass?.()||'';
    return {id,item:DATA.classes[id]||null};
  }
  function classesForDay(item,day){return (item?.days?.[day]||[]).slice(0,6);}
  function prettyLesson(slot,i){
    return slot?`${i+1}ª ora: ${slot.subject||'Materia non indicata'} · ${slot.room||'aula non indicata'}${slot.teacher?' · '+slot.teacher:''}`:`${i+1}ª ora: nessuna lezione prevista`;
  }
  function subjectsFor(item,day){return [...new Set(classesForDay(item,day).filter(Boolean).map(s=>s.subject).filter(Boolean))];}
  const siteHelp={
    versioni:'Apri Versioni dal menu laterale. Puoi cercare per parola o per numero e aprire le schede con le anteprime delle Home storiche.',
    preferiti:'Apri il risultato di un’aula, classe o professore e tocca la stella. Troverai le ricerche salvate nei Preferiti del menu.',
    mappe:'Apri Piantina, scegli il piano e tocca l’aula. Puoi anche ingrandire la mappa a schermo intero con il pulsante in alto a destra.',
    navigatore:'Apri Navigatore, scegli partenza e destinazione digitando il nome dell’aula o selezionandola sulla piantina. Poi premi «Mostra percorso». Le indicazioni sono schematiche e non vanno usate per emergenze.',
    ricerca:'Nella Home digita un’aula, una classe o la sigla di un docente. Puoi scegliere un suggerimento, poi consultare il risultato e il relativo orario.',
    tutorial:'Apri Tutorial per provare tutte le funzioni in otto tappe, rimanendo sempre nella guida.',
    tema:'In alto c’è il pulsante con il sole o la luna. Ti permette di passare dal tema chiaro a quello scuro.',
    contatti:'Per aiuto, domande o segnalazioni puoi scrivere a aulafinder@gmail.com.'
  };
  function smartAnswer(raw,override='',options={}){
    const q=normalizedText(raw), compact=q.replace(/[.\s]+/g,'');
    if(!q)return 'Scrivimi pure la tua domanda.';
    const {id,item}=itemClass(override);
    const soft=/stanc[oa]|esaust[oa]|non ho voglia|sono distrutt[oa]|sono cotto|sono sfatt[oa]|stressat[oa]|ansia|sfinito/.test(q);
    const prefix=soft?'Capisco, quando sei stanco anche preparare lo zaino sembra un’impresa. Ti semplifico tutto. 💚\n\n':'';
    const mentionedDay=schoolDay(q);
    const carry=/cartella|zaino|portare a scuola|cosa port|preparare le cose|materiale|libri da portare/.test(q);
    const study=/materie|lezion|orari|orario|lezione|cosa ho|che ho|cos'ho|che faccio|che faro|che faremo|cosa c[e']|che c[e']|che si fa|che abbiamo|cosa abbiamo|cosa facciamo|cosa mi aspetta|che mi aspetta|che mi tocca|programma|prossim.*aula|che aula|dove.*prossima aula|ore ho/.test(q) || (!!mentionedDay && /^(?:domani|dopodomani|oggi|lunedi|martedi|mercoledi|giovedi|venerdi)[? ]*$/.test(q));
    const follow=/^(e |invece |anche |per |martedi|mercoledi|giovedi|venerdi|lunedi|domani|dopodomani)/.test(q);
    // Le domande in linguaggio naturale spesso includono 'sono', 'adesso',
    // 'alla terza ora' tra l'entità e l'aggettivo: non pretendiamo parole adiacenti.
    const freeRoomQuery=/\b(?:aul[ae]|stanz[ae]|laboratori?)\b.{0,42}\b(?:liber[iae]?|disponibil[ie]?|vuot[ae])\b/.test(q);
    const freeTeacherQuery=/\b(?:professor[ie]|docent[ie]|insegnanti)\b.{0,42}\b(?:liber[iae]?|disponibil[ie]?|buc[ah]e?)\b|ore buche/.test(q);
    const intent=carry?'bag':freeRoomQuery?'freeRooms':freeTeacherQuery?'freeTeachers':study?'schedule':null;
    const effective=intent||(follow&&mentionedDay&&dialogue.lastIntent?dialogue.lastIntent:null)||(mentionedDay?'schedule':null);
    const day=mentionedDay ? mentionedDay.day : $('daySelect').value;
    const dayLabel=mentionedDay?.label||day;
    if(mentionedDay&&!mentionedDay.day)return mentionedDay.label==='domani'&&daySel.value==='Venerdì'?'Domani è sabato: non sono previste lezioni scolastiche.':`Per ${mentionedDay.label} non sono previste lezioni: gli orari caricati coprono solo lunedì-venerdì.`;

    // V62: nomi completi effettivamente verificati, non inferiti dalle sigle.
    // La stessa trascrizione passa da qui sia quando arriva dal microfono,
    // sia quando è digitata. La corrispondenza è indipendente dalla punteggiatura.
    const teacherNames=window.AULAFINDER_DOCENTI?.names || {};
    // Match longest full name first: «Banfi Anna Maria» must not resolve to «Banfi Anna».
    const nameTokens=Object.entries(teacherNames).flatMap(([code,name]) => {
      if(!DATA.teachers[code] || typeof name!=='string' || !name.trim())return [];
      const normalized=normalizedText(name).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
      return normalized.length>4?[{code,name,normalized}]:[];
    }).sort((a,b)=>b.normalized.length-a.normalized.length);
    const queryWords=' '+q.replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()+' ';
    const namedTeacher=nameTokens.find(t=>queryWords.includes(' '+t.normalized+' '));
    // Le sigle docenti già presenti restano ricercabili anche senza elenco nominativi.
    const teacherCode=Object.keys(DATA.teachers).find(code=>{
      const normCode=normalizedText(code);
      return normCode.length>=4 && queryWords.includes(' '+normCode+' ');
    });
    const teacherKey=namedTeacher?.code||teacherCode;
    const teacherIntent=/orari?|lezion|insegna|dov[e']|trovo|cerc|mostra|dimmi|professor|docent|quante ore|quando|ore ha|cosa fa/.test(q) || !!namedTeacher;
    if(teacherKey && teacherIntent && !/aul[ae] liber|professor[ie] liber|docent[ie] liber/.test(q)){
      const teacher=DATA.teachers[teacherKey],displayName=teacherNames[teacherKey]||teacherKey;
      const showDay=mentionedDay?.day || days.find(d=>q.includes(normalizedText(d)));
      // Non cambiare pagina per domande che chiedono soltanto un dato.
      if(/orari?|mostra|apr|vedere|trovo/.test(q))window.AulaFinderBridge?.findTeacher?.(teacherKey);
      const describe=(d)=>{
        const slots=(teacher.days?.[d]||[]).slice(0,6);
        const found=slots.map((slot,i)=>slot?`${i+1}ª: ${slot.subject} · ${slot.class} · ${roomLabel(slot.room)}`:null).filter(Boolean);
        return `${d}: ${found.length?found.join('; '):'nessuna lezione prevista'}`;
      };
      const requested=showDay?[showDay]:days;
      return `Orario di ${window.AULAFINDER_DOCENTI?.mode==='reali' ? displayName : teacherKey}${window.AULAFINDER_DOCENTI?.mode==='reali' ? ' ('+teacherKey+')' : ''}, secondo gli orari caricati:\n`+requested.map(describe).join('\n')+'\nLe variazioni dell’ultimo momento non sono indicate.';
    }

    if(/come seleziono.*classe|selezionare.*classe.*finder/.test(q))return 'Apri Finder e scegli la tua classe nel menu «La tua classe». Le risposte su materie e orari useranno quella classe.';
    if(/come.*(?:trovo|trovare).*(?:un.aula|aula).*(?:piantin|mapp)|come.*piantin.*aula/.test(q))return siteHelp.mappe;
    if(/come.*(?:consult|vedo|apro).*(?:orario).*(?:professor|docent)|come.*orario.*professor/.test(q))return 'Apri Orari → Professori e cerca la sigla del docente. La sigla usa le prime due lettere del cognome e le prime due del nome, per esempio Rossi Mario: RO MA.';
    if(/come.*(?:consult|vedo|apro).*cronologia/.test(q))return 'Nel menu laterale apri Cronologia per ritrovare le ricerche recenti. È salvata sul dispositivo, non sul server.';
    if(/come.*(?:capisco|verifico).*(?:aula.*libera)/.test(q))return 'Apri Orari → Aule libere. Seleziona Giorno e Ora per leggere le aule senza una lezione prevista, secondo gli orari caricati: non è un dato in tempo reale.';
    if(/chi sei|cosa sai fare|come funziona finder|sei un'ai|sei un'intelligenza artificiale|sei vero/.test(q)){
      return 'Sono Finder, l’assistente locale di AulaFinder. Posso capire tante domande scritte normalmente e consultare gli orari della scuola, ma non sono un chatbot con accesso a Internet e non invento informazioni. Prova: «Sono stanco e devo preparare lo zaino per domani».';
    }
    if(/microfono|audio|non mi sente|non funziona la voce|riconoscimento vocal/.test(q)){
      return 'Puoi usare Finder scrivendo. Per dettare, controlla i permessi del microfono nelle impostazioni del browser e che nessun’altra app lo stia usando. Il riconoscimento vocale dipende dal browser e può non funzionare offline.';
    }
    if(/mail|email|contatt|scrivervi|segnalazione|aiuto umano/.test(q))return siteHelp.contatti;
    if(/version[ie]|changelog|aggiornament|novit[aà]|cronologia versioni|storia del progetto/.test(q))return siteHelp.versioni;
    if(/preferit|stella|salvar|memorizz/.test(q))return siteHelp.preferiti;
    if(/tema|scur[oa]|chiar[oa]|notturn[oa]|luna|luminosit/.test(q))return siteHelp.tema;
    if(/tutorial|guida|spiegami il sito|come si usa aulafinder/.test(q))return siteHelp.tutorial;
    if(/piantin|mapp[ae]|schermo intero|pian[oi] dell[ao] scuol|dove si trova.*pian/.test(q)&& !/dove si trova.*(?:[stp]\.?\d+|[123]\.\d+|palestra|archivio|caldaie)/.test(q))return siteHelp.mappe;
    if(/navigat|percors|come arriv|come raggiung|indicazioni|scale o ascensore/.test(q))return siteHelp.navigatore;
    if(/come cerc|ricerc|come trovo una classe|cercare un prof/.test(q))return siteHelp.ricerca;

    if(/(?:quante|numero|totale|ore).*ore|ore.*(?:settimanali|settimana|totale)|quanto (?:insegna|lavora)/.test(q)&&/prof|docent|insegn|sigla/.test(q)){
      const ids=Object.keys(DATA.teachers);
      const matched=ids.filter(k=>{const l=lower(k);return q.includes(l)&&l.length>1;})
        .sort((a,b)=>b.length-a.length)[0];
      if(!matched)return 'Per calcolare il totale settimanale scrivimi la sigla del docente, ad esempio «Quante ore fa il prof BA AN?». Puoi anche aprire Orari → Professori.';
      const hours=Object.values(DATA.teachers[matched].days||{}).flat().filter(Boolean).length;
      return `Il docente ${matched} ha ${hours} ore di lezione previste in totale dal lunedì al venerdì, in base agli orari caricati. Non rappresentano tutte le ore lavorative del docente.`;
    }
    // Indicazioni per una stanza. Distingue sempre posizione/orario previsto da presenza reale.
    const roomMatch=q.match(/\b([stp])\s*\.?\s*(\d{1,2})\b|\b([123])\s*\.\s*(\d{1,2})\b|\b(palestra|archivio|caldaie|caldaia)\b/i);
    const code=roomMatch?roomMatch[5]?roomMatch[5].replace(/^caldaia$/,'Caldaie').replace(/^./,c=>c.toUpperCase()):roomMatch[1]?`${roomMatch[1].toUpperCase()}.${roomMatch[2].padStart(2,'0')}`:`${roomMatch[3]}.${roomMatch[4].padStart(2,'0')}`:null;
    if(code && /orario|occupat|chi usa|chi c[e']|in aula|lezion/.test(q) && DATA.rooms[code]){
      const d=day&&days.includes(day)?day:$('daySelect').value;
      const h=q.match(/(?:ora|alla)\s*([1-6])/);
      const idx=h?Number(h[1])-1:Number($('hourSelect').value)-1;
      const lesson=DATA.rooms[code].days?.[d]?.[idx];
      return lesson?`${d}, ${idx+1}ª ora: ${code} ospita ${lesson.class||'una classe'} per ${lesson.subject||'una lezione'}. Docente: ${lesson.teacher||'non indicato'}.`:`${d}, ${idx+1}ª ora: in ${code} non risultano lezioni nell’orario caricato.`;
    }
    if(/quante.*(?:aule|stanze).*liber/.test(q)){
      const d=day&&days.includes(day)?day:$('daySelect').value, h=Number($('hourSelect').value)-1;
      return `${d}, ${h+1}ª ora: ${(DATA.freeRooms[d]?.[h]||[]).length} aule senza lezione prevista, secondo gli orari caricati.`;
    }
    if(code && /dove|trov|piano|posizione|aula|stanza/.test(q) && !/(materie|lezioni|orario|liber)/.test(q)){
      const floors=code==='Palestra'?'tra piano terra e sotterraneo':code==='Archivio'||code==='Caldaie'?'al piano sotterraneo':code.startsWith('S.')||code.startsWith('P.')?'al piano sotterraneo':code.startsWith('T.')?'al piano terra':`al piano ${code[0]}`;
      return `${code} si trova ${floors}. Per vedere il punto preciso usa Piantina; per arrivarci usa Navigatore.`;
    }
    if(effective==='freeRooms'){
      const d=day&&days.includes(day)?day:$('daySelect').value;
      const hourMatch=q.match(/(?:ora|alla)\s*([1-6])/);
      const hourIdx=hourMatch?Number(hourMatch[1])-1:Number($('hourSelect').value)-1;
      const free=DATA.freeRooms[d]?.[hourIdx]||[];
      dialogue.lastIntent='freeRooms';dialogue.lastDay=d;
      return `${d}, ${hourIdx+1}ª ora: ${free.length} aule senza lezione prevista. ${free.length?free.join(', '):'Nessuna aula indicata.'}\nNon è una disponibilità aggiornata in tempo reale.`;
    }
    if(effective==='freeTeachers'){
      const d=day&&days.includes(day)?day:$('daySelect').value;
      const h=Number($('hourSelect').value)-1;
      const gaps=/buca|intermed/.test(q);
      const free=Object.entries(DATA.teachers).filter(([,t])=>{const a=t.days?.[d]||[];return !a[h]&&(!gaps||(a.slice(0,h).some(Boolean)&&a.slice(h+1).some(Boolean)));}).map(([id])=>id);
      dialogue.lastIntent='freeTeachers';dialogue.lastDay=d;
      return `${d}, ${h+1}ª ora: ${free.length} docenti ${gaps?'con un’ora buca':'senza lezione prevista'}. ${free.length?free.slice(0,25).join(', ')+(free.length>25?'…':''):'Nessuno segnalato.'}\nNon indica la presenza fisica dei docenti.`;
    }
    if(effective==='bag'||effective==='schedule'){
      if(!item)return prefix+'Per consultare il tuo orario devo conoscere la tua classe. Selezionala nel menu «La tua classe».';
      if(!day||!days.includes(day))return prefix+'Per quel giorno non risultano lezioni nel calendario disponibile, che va dal lunedì al venerdì. Puoi chiedermi il prossimo giorno scolastico.';
      const slots=classesForDay(item,day);
      dialogue.lastIntent=effective;dialogue.lastDay=day;
      if(carry||effective==='bag'){
        const subjects=subjectsFor(item,day);
        const year=Number(String(id).charAt(0));
        const drawing=year>=1&&year<=4&&subjects.some(s=>/disegno/i.test(s));
        const extra=drawing?'\n• Porta anche la cartelletta di Disegno.':'';
        return prefix+`Per ${dayLabel} (${day}), la classe ${id} ha queste materie:\n${subjects.map(v=>'• '+v).join('\n')||'Nessuna materia indicata.'}${extra}\n\nControlla sul registro compiti e materiale specifico: AulaFinder non li contiene.`;
      }
      if(/solo materie|quali materie|che materie/.test(q))return prefix+`Materie di ${day} per ${id}: ${subjectsFor(item,day).join(', ')||'nessuna lezione'}.`;
      if(/prossim|ora dopo|adesso|ora corrente/.test(q)){
        const base=Number($('hourSelect').value)-1;
        const idx=/prossim|dopo/.test(q)?Math.min(5,base+1):base;
        return prefix+`Per la ${idx+1}ª ora di ${day} (${id}): ${prettyLesson(slots[idx],idx)}. Uso l’ora selezionata in alto nel sito.`;
      }
      return prefix+`Orario di ${day} per la classe ${id}:\n${slots.map(prettyLesson).join('\n')}`;
    }
    if(/ciao|buongiorno|buonasera|salve|hey finder|ehi finder/.test(q))return 'Ciao! Sono qui per darti una mano. Dimmi che classe fai oppure chiedimi qualcosa sul sito e sugli orari.';
    return prefix+'Posso aiutarti con gli orari e con AulaFinder. Per esempio: «Sono stanco, cosa metto nello zaino domani?», «Che aula ho alla prossima ora?», «Quali aule sono libere?», «Dove si trova S.07?», «Come funziona il navigatore?» oppure «Dove trovo le versioni?».';
  }
  function answer(raw,classOverride='',options={}){
    return smartAnswer(raw,classOverride,options);
  }

  function addMessage(text,who){
    const node=document.createElement('p');
    node.className='finder-message finder-message-'+who;
    node.textContent=String(text).slice(0,maxOutput);
    log.appendChild(node);
    while(log.children.length>13)log.removeChild(log.firstElementChild);
    log.scrollTop=log.scrollHeight;
  }
  const eraseChat=document.createElement('button');
  eraseChat.type='button';eraseChat.id='finderClearChat';eraseChat.className='finder-clear-chat';
  eraseChat.textContent='Svuota chat';eraseChat.setAttribute('aria-label','Cancella la conversazione di Finder');
  const chatLabel=document.createElement('div');chatLabel.className='finder-chat-actions';
  chatLabel.append(eraseChat);log.before(chatLabel);
  eraseChat.addEventListener('click',()=>{
    log.replaceChildren();
    addMessage('Conversazione cancellata. Puoi iniziare con una nuova domanda.','assistant');
    status.textContent='Chat svuotata.';
  });
  function ask(question){
    const q=String(question||'').trim();if(!q)return;
    if(!desiredOpen)setOpen(true);
    addMessage(q,'user');
    let reply;
    try{reply=answer(q);}catch(e){console.error('Finder error:',e);reply='Non riesco a consultare questa informazione. Riprova a selezionare la classe.';}
    addMessage(reply,'assistant');
  }
  form.addEventListener('submit',e=>{e.preventDefault();ask(input.value);input.value='';});
  $('finderPrompts').addEventListener('click',e=>{const btn=e.target.closest('[data-finder-prompt]');if(btn)ask(btn.dataset.finderPrompt);});

  // V61: una sola istanza Web Speech alla volta. Nessun secondo getUserMedia
  // per visualizzare le onde: in alcuni browser interferiva con la trascrizione.
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const micButtons=[voiceSearch,voiceFinder].filter(Boolean);
  const searchSpeechStatus=document.getElementById('searchVoiceStatus');
  const transcriptionStatus=(where,msg)=>{
    const target=where==='search'?searchSpeechStatus:status;
    if(target)target.textContent=msg;
  };
  let recognitionButton=null;
  function releaseRecognition(rec){
    if(activeRecognition!==rec)return;
    recognitionButton?.setAttribute('aria-pressed','false');
    recognitionButton?.classList.remove('af61-listening');
    activeRecognition=null;recognitionButton=null;
  }
  if(!SR){
    micButtons.forEach(btn=>{btn.disabled=true;btn.removeAttribute('title');btn.setAttribute('aria-label','Dettatura non disponibile in questo browser');});
    transcriptionStatus('finder','Questo browser non supporta la dettatura. Puoi usare la tastiera.');
  }else{
    const listen=(where,button)=>{
      if(activeRecognition){
        const previous=activeRecognition,same=button===recognitionButton;
        try{previous.abort();}catch(_){}
        releaseRecognition(previous);
        if(same){transcriptionStatus(where,'Dettatura interrotta.');return;}
      }
      if(!window.isSecureContext && location.protocol!=='file:'){
        transcriptionStatus(where,'Il microfono richiede una connessione HTTPS.');return;
      }
      const rec=new SR();activeRecognition=rec;recognitionButton=button;
      let finalText='',latestText='',hadError=false;
      rec.lang='it-IT';rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
      button.setAttribute('aria-pressed','true');button.classList.add('af61-listening');
      transcriptionStatus(where,'Ascolto in corso… parla dopo il permesso del browser.');
      rec.onstart=()=>transcriptionStatus(where,'Ti ascolto… parla chiaramente.');
      rec.onresult=e=>{
        if(activeRecognition!==rec)return;
        let interim='',confirmed=[];
        for(let i=0;i<e.results.length;i++){
          const part=(e.results[i][0]?.transcript||'').trim();
          if(e.results[i].isFinal)confirmed.push(part);
          else interim+=(interim?' ':'')+part;
        }
        finalText=confirmed.filter(Boolean).join(' ');
        latestText=[finalText,interim].filter(Boolean).join(' ').trim();
        if(latestText){
          const field=where==='search'?mainSearch:input;
          if(field){field.value=latestText;field.dispatchEvent(new Event('input',{bubbles:true}));}
          transcriptionStatus(where,interim?'Trascrizione in corso…':'Testo riconosciuto.');
        }
      };
      rec.onerror=e=>{
        if(activeRecognition!==rec)return;
        hadError=true;
        const messages={
          'not-allowed':'Microfono non autorizzato: abilitalo nelle impostazioni del browser.',
          'service-not-allowed':'Servizio vocale non disponibile: verifica i permessi del browser.',
          'audio-capture':'Non riesco ad accedere al microfono. Controlla che funzioni e riprova.',
          'no-speech':'Non ho rilevato parole. Riprova parlando più vicino al microfono.',
          'network':'Servizio di riconoscimento vocale non raggiungibile. Verifica la connessione.',
          'language-not-supported':'Lingua italiana non disponibile nel riconoscimento di questo browser.',
          'aborted':'Dettatura interrotta.'
        };
        transcriptionStatus(where,messages[e.error]||'Riconoscimento non riuscito: puoi scrivere la domanda.');
      };
      rec.onend=()=>{
        if(activeRecognition!==rec)return;
        const transcript=(finalText||latestText).trim();
        releaseRecognition(rec);
        if(transcript && !hadError){
          if(where==='finder'){
            input.value=transcript;
            ask(transcript);
            input.value='';
            transcriptionStatus(where,'Domanda trascritta e inviata.');
          }else{
            mainSearch.value=transcript;mainSearch.dispatchEvent(new Event('input',{bubbles:true}));
            transcriptionStatus(where,'Testo trascritto. Premi Cerca per visualizzare i risultati.');
          }
        }else if(!hadError){transcriptionStatus(where,'Nessuna parola riconosciuta. Riprova.');}
      };
      try{rec.start();}catch(_){releaseRecognition(rec);transcriptionStatus(where,'Il microfono non si è avviato. Riprova o usa la tastiera.');}
    };
    voiceSearch?.addEventListener('click',()=>listen('search',voiceSearch));
    voiceFinder?.addEventListener('click',()=>listen('finder',voiceFinder));
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&activeRecognition){const rec=activeRecognition;try{rec.abort();}catch(_){}releaseRecognition(rec);}
    });
  }
  window.AulaFinderVoice={ask,respond:(question,classOverride,options)=>answer(question,classOverride,options),open:()=>setOpen(true),getClass:()=>selectedClass};
})();
