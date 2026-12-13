/* AulaFinder V62 — versione attuale e posizionamento non invasivo di Finder. */
(()=>{'use strict';
 const latest=document.getElementById('af58LatestVersion');
 if(latest){
   const title=latest.querySelector('strong'),subtitle=latest.querySelector('small');
   if(title)title.textContent='V62';
   if(subtitle)subtitle.textContent='Finder e guida aggiornati';
   latest.dataset.currentVersion='62';
   latest.setAttribute('aria-label','Apri dettagli e anteprima di AulaFinder V62');
 }
 const orb=document.getElementById('finderLaunch');
 if(!orb||orb.closest('.home-finder-dock')||document.documentElement.classList.contains('af57-demo') ||
    new URLSearchParams(location.search).has('af52guide'))return;
 let scheduled=false,previous=null;
 const q='button,a[href],input,select,textarea,img,h1,h2,h3,p,label,[role="button"],.result-card';
 const overlap=(a,b,pad)=>{
   const x=Math.min(a.right,b.right+pad)-Math.max(a.left,b.left-pad);
   const y=Math.min(a.bottom,b.bottom+pad)-Math.max(a.top,b.top-pad);
   return Math.max(0,x)*Math.max(0,y);
 };
 function place(){
   scheduled=false;if(!orb.isConnected)return;
   const ww=innerWidth,hh=innerHeight;
   const w=Math.max(42,orb.getBoundingClientRect().width||60), h=Math.max(42,orb.getBoundingClientRect().height||60);
   const right=Math.max(12,ww<=680?12:16), left=ww-right-w;
   const header=document.querySelector('.site-header');
   const headBottom=Math.max(0,header?.getBoundingClientRect().bottom||0);
   const topLimit=Math.max(12,Math.min(hh-90,headBottom+10));
   const mainElements=[...document.querySelectorAll(q)].filter(el=>
      el!==orb && !el.closest('#finderPanel,#finderLaunch,[hidden],dialog:not([open])')
      && getComputedStyle(el).visibility!=='hidden');
   const obstacles=mainElements.map(el=>{
      const r=el.getBoundingClientRect();
      return {r,heavy:el.matches('button,a,input,select,textarea,[role="button"]'),};
   }).filter(x=>x.r.width>1&&x.r.height>1&&x.r.right>left-12&&x.r.left<ww&&x.r.top<hh&&x.r.bottom>0);
   let best=null,least=Infinity;
   const base=ww<=680?148:166;
   for(let bottom=20;bottom<=hh-topLimit-h;bottom+=18){
      const r={left,top:hh-bottom-h,right:ww-right,bottom:hh-bottom};
      let score=Math.abs(bottom-base)*0.15;
      for(const ob of obstacles){
        const area=overlap(r,ob.r,8);
        if(area)score+=area*(ob.heavy?24:5);
      }
      if(previous!==null)score+=Math.abs(previous-bottom)*0.04;
      if(score<least){least=score;best=bottom;}
      if(score<1)break;
   }
   if(best===null)best=Math.max(85,Math.min(base,hh-h-12));
   previous=best;orb.style.setProperty('--af62-orb-bottom',best+'px');
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(place)}}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 document.addEventListener('click',()=>requestAnimationFrame(schedule),{passive:true});
 document.addEventListener('input',schedule,{passive:true});
 schedule();
})();
