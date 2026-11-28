/* AulaFinder V61 — postura di Finder e stato della versione, nessun accesso ai dati. */
(()=>{'use strict';
 const orb=document.getElementById('finderLaunch');
 if(!orb)return;
 const isNested=new URLSearchParams(location.search).has('af52guide')||window.frameElement?.id==='af51LiveFrame';
 if(isNested){
  // Preferiti e Cronologia nella tappa finale: gli stessi blocchi del sito.
  const sync=()=>{
   const show=document.documentElement.dataset.af52DemoStep==='7';
   document.querySelectorAll('.favorites-block,.history-block').forEach(el=>{el.hidden=!show;});
  };
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-af52-demo-step']});
  sync();return;
 }
 // Il pulsante rimane sulla destra. Evita collisioni con il tasto Torna su e
 // con i controlli contestuali più vicini alla stessa zona dello schermo.
 // V61: il pulsante resta nella colonna destra, senza coprire interazioni.
 // La posizione viene ricalcolata soltanto su eventi reali, in un singolo frame.
 let scheduled=false;
 function update(){
  scheduled=false;if(!orb.isConnected)return;
  const w=orb.offsetWidth||60,h=orb.offsetHeight||60;
  const right=innerWidth-(parseFloat(getComputedStyle(orb).right)||14);
  const left=right-w;
  const interactive=[...document.querySelectorAll('main button,main input,main select,main a,main [role="button"],main .search-form,main .home-quick-actions,#siteFooter button,#siteFooter a')]
    .filter(el=>el!==orb && !el.closest('#finderPanel') && !el.closest('[hidden]'))
    .map(el=>el.getBoundingClientRect())
    .filter(r=>r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight);
  const headerBottom=document.querySelector('.site-header')?.getBoundingClientRect().bottom||85;
  const safeTop=Math.max(8,headerBottom+9);
  const base=innerWidth<=680?141:154;
  const choices=[base,base+60,base+110,base+160,base+220,base+280,base-45,base+340];
  let best=base,bestScore=Infinity;
  for(const bottom of choices){
    const top=innerHeight-bottom-h;if(top<safeTop)continue;
    const rect={left,right,top,bottom:top+h};
    let score=0;
    for(const r of interactive){
      const x=Math.min(rect.right+5,r.right)-Math.max(rect.left-5,r.left);
      const y=Math.min(rect.bottom+5,r.bottom)-Math.max(rect.top-5,r.top);
      if(x>0&&y>0)score+=x*y;
    }
    score+=(Math.abs(bottom-base))*.08;
    if(score<bestScore){bestScore=score;best=bottom;}
    if(score<1)break;
  }
  orb.style.setProperty('--af61-orb-bottom',best+'px');
 }
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}};
 addEventListener('resize',schedule,{passive:true});addEventListener('scroll',schedule,{passive:true});
 document.addEventListener('click',schedule,{passive:true});
 document.addEventListener('input',schedule,{passive:true});
 schedule();
 const latest=document.getElementById('af58LatestVersion');
 if(latest){latest.dataset.currentVersion='61';latest.setAttribute('aria-label','Apri i dettagli della versione V61');}
})();
