/* Tests for the V69 guide navigation and parent/iframe protocol without a browser. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {groups,advance,position}=require('./v69-tutorial.js');
const count=groups.reduce((n,g)=>n+g.parts.length,0);assert.equal(count,44);assert.equal(groups.length,8);
assert.equal(new Set(groups.flatMap(g=>g.parts.map(p=>p.id))).size,count);
let p={s:0,p:0},forward=1;while(advance(p.s,p.p,1)){p=advance(p.s,p.p,1);forward++;}assert.equal(forward,count);let back=1;while(advance(p.s,p.p,-1)){p=advance(p.s,p.p,-1);back++;}assert.equal(back,count);assert.deepEqual(position(99,99),{s:7,p:7});
// Stub the parent-side DOM and assert that real button handlers never depend on the child completing a step.
const nodes=new Map(), listeners={}, messages=[],timers=new Map();let sequence=0;
function element(id){const attrs={},handlers={},styles={};return {id,hidden:false,disabled:false,textContent:'',dataset:{},attrs,handlers,styles,classList:{add(){},toggle(){}},style:{setProperty(k,v){styles[k]=v;}},setAttribute(k,v){attrs[k]=v;},getAttribute(k){return attrs[k]??null;},addEventListener(k,v){handlers[k]=v;},click(){if(!this.disabled)handlers.click?.({preventDefault(){},stopImmediatePropagation(){}});},querySelectorAll(){return [];},before(){},after(){},remove(){}};}
const $=id=>{if(!nodes.has(id))nodes.set(id,element(id));return nodes.get(id);};const page=$('tutorialPage'),frame=$('af51LiveFrame'),stage=$('stage');
const tabs=groups.map((_,i)=>{const x=element('tab'+i);x.dataset.tutorialSelect=String(i);return x;});page.querySelectorAll=s=>s==='[data-tutorial-select]'?tabs:[];
frame.closest=()=>stage;frame.dataset.liveSrc='index.html?af69guide=1';frame.contentWindow={postMessage(m){messages.push(m);}};
Object.defineProperty(frame,'src',{set(v){frame.attrs.src=v;}});
const context={window:{},document:{getElementById:$,querySelector(){return null;},createElement(){return element('generated');}},URLSearchParams,location:{search:'',origin:'https://example.test'},addEventListener(k,fn){listeners[k]=fn;},MutationObserver:class{observe(){}},setTimeout(fn,delay){timers.set(++sequence,{fn,delay});return sequence;},clearTimeout(i){timers.delete(i);},Date,console};
vm.runInNewContext(fs.readFileSync(require.resolve('./v69-tutorial.js'),'utf8'),context);
const child=(data)=>listeners.message({source:frame.contentWindow,origin:'https://example.test',data});child({type:'af69-ready'});assert.equal(messages.at(-1).s,0);assert.equal(messages.at(-1).p,0);
for(let i=1;i<count;i++){$('af67Next').click();assert.equal($('af67Next').disabled,false);}
assert.equal(messages.at(-1).s,7);assert.equal(messages.at(-1).p,7);$('af67Next').click();assert.equal($('af67Next').disabled,true);
for(let i=1;i<count;i++)$('af67Prev').click();assert.equal(messages.at(-1).s,0);assert.equal(messages.at(-1).p,0);assert.equal($('af67Prev').disabled,true);
$('af67Skip').click();assert.equal(messages.at(-1).p,1);tabs[4].click();assert.equal(messages.at(-1).s,4);assert.equal(messages.at(-1).p,0);
let serial=messages.at(-1).serial;child({type:'af69-crop',serial:serial-1,top:30,height:30});assert.notEqual(stage.styles['--af69-height'],'30px');child({type:'af69-crop',serial,top:420,height:90});assert.equal(stage.styles['--af69-top'],'420px');assert.equal(stage.styles['--af69-height'],'90px');assert.equal(stage.attrs['aria-busy'],'false');
child({type:'af69-done',serial});const scheduled=[...timers.values()].find(x=>x.delay===450);assert.ok(scheduled);scheduled.fn();assert.equal(messages.at(-1).p,1);
$('af69Retry').click();assert.ok(frame.attrs.src.includes('retry='));
console.log('PASS: 8 tappe, 44 passaggi, avanti/indietro completi, salto, tab diretta, crop con seriale, autoavanzamento e ricarica.');
