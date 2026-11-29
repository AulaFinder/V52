from pathlib import Path
from playwright.sync_api import sync_playwright
import re, json, sys
root=Path(sys.argv[1] if len(sys.argv)>1 else str(Path(__file__).resolve().parent))
# Browser policy blocks URL navigation; load exact HTML/JS/CSS in a real Chromium document in memory.
def inline(nested):
 html=(root/'index.html').read_text(); scripts=[]
 def script(m):
  path=m.group(1).split('?')[0]; text=(root/path).read_text()
  if nested:
   text=text.replace('new URLSearchParams(location.search)',"new URLSearchParams('af51tutorial=1&af67guide=1&af69guide=1&af70guide=1')")
  elif path=='v70-tutorial.js':
   text=text.replace('frame.src=frame.dataset.liveSrc;', 'frame.srcdoc=window.__afChild;').replace("frame.src=frame.dataset.liveSrc+'&reload='+Date.now();",'frame.srcdoc=window.__afChild;')
  scripts.append('<script>'+text.replace('</script','<\\/script')+'</script>');return ''
 html=re.sub(r'<script src="([^"]+)" defer></script>',script,html)
 html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1).split('?')[0]).read_text()+'</style>',html)
 # avoid external media/network under restrictive browser policy; not part of functional tests
 html=re.sub(r'(<(?:img|source|video)\b[^>]*?)(?:\s(?:src|poster)="[^"]+")',r'\1',html)
 # force local storage emulation only for the test environment opaque origin
 pre='<script>try{localStorage.getItem("x")}catch(e){let store={};Object.defineProperty(window,"localStorage",{value:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]}})}</script>'
 if nested:
  html=html.replace('new URLSearchParams(location.search)',"new URLSearchParams('af51tutorial=1&af67guide=1&af69guide=1&af70guide=1')")
 html=html.replace('</body>',pre+''.join(scripts)+'</body>')
 return html
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in [1366,390]:
  ctx=b.new_context(viewport={'width':width,'height':900 if width>500 else 844},service_workers='block',reduced_motion='reduce')
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('console',lambda m: print('CONSOLE',m.text[:200],flush=True) if m.type=='error' and 'V70 tutorial' in m.text else None)
  page.evaluate('(child)=>window.__afChild=child',inline(True));page.set_content(inline(False),wait_until='domcontentloaded',timeout=20000)
  page.evaluate("document.getElementById('appLoading').hidden=true;window.AulaFinderBridge.navigate('tutorial')")
  page.wait_for_selector('.af70-stage[data-loading="0"]',timeout=12000)
  def child(): return next(f for f in page.frames if f!=page.main_frame)
  def state():
   fr=child(); return fr.evaluate("""()=>{let t=document.querySelector('.af70-target');return {id:document.documentElement.dataset.af70Phase,target:t?.id||t?.className?.baseVal||t?.className,mode:document.documentElement.dataset.af70Mode,rect:t?{top:t.getBoundingClientRect().top,bottom:t.getBoundingClientRect().bottom}:null,header:getComputedStyle(document.querySelector('.site-header')).display,viewport:innerHeight}}""")
  print('WIDTH',width,'first',state(),flush=True)
  # actual user action on original form, not a mock.
  fr=child();fr.locator('#searchInput').fill('4AS');fr.locator('#searchForm button[type=submit]').click(timeout=4000)
  page.wait_for_function("document.querySelector('#af70Hint').textContent==='Consulta il risultato.' && document.querySelector('.af70-stage').dataset.loading==='0'",timeout=8000)
  print('search result',state(),flush=True)
  fr=child();page.locator('#af70Next').click();page.wait_for_selector('.af70-stage[data-loading="0"]',timeout=8000);print('home',state(),flush=True)
  child().locator('#resultsPage .back-link').click(timeout=4000)
  page.wait_for_function("document.querySelector('#tutorialTab1').getAttribute('aria-selected')==='true' && document.querySelector('.af70-stage').dataset.loading==='0'",timeout=8000)
  print('home click',state(),flush=True)
  # All steps via actual manual buttons. Each must select a native visible control, not a fallback.
  for group in range(8):
   page.locator('#tutorialTab'+str(group)).click();page.wait_for_selector('.af70-stage[data-loading="0"]',timeout=9000)
   count=int(page.locator('#af70Count').inner_text().split('/')[1]);
   for idx in range(count):
    info=state();print(width,group,idx,info,flush=True)
    assert info['target'] and info['rect'] and info['rect']['bottom']>0
    if idx+1<count:
     page.locator('#af70Next').click();page.wait_for_selector('.af70-stage[data-loading="0"]',timeout=9000)
  print('ERRORS',errors[:10],flush=True);ctx.close()
 b.close()
