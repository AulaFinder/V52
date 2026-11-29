from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,re,base64,mimetypes
base=Path('/mnt/data/work75');root=Path(sys.argv[1]);out=base/'testout';out.mkdir(exist_ok=True)
# Load the actual source without local HTTP, using the existing V73 test harness.
src=Path('/mnt/data/work73/test73.py').read_text();exec(src[src.index('def inline'):src.index('with sync_playwright() as pw:')]);
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in (1366,390):
  ctx=b.new_context(viewport={'width':w,'height':900 if w>500 else 844},service_workers='block',reduced_motion='reduce');p=ctx.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));load(p,root)
  if w==1366:p.screenshot(path=str(out/f'{root.name}_home.png'))
  p.evaluate("window.AulaFinderBridge.navigate('tutorial')")
  # The tutorial logo is created at runtime; load real asset in the in-memory harness.
  logo='data:image/png;base64,'+base64.b64encode((root/'assets/logo-aulafinder.png').read_bytes()).decode();p.locator('.af75-official-logo').evaluate('(e,s)=>e.src=s',logo)
  p.wait_for_function("document.querySelector('.af75-official-logo').naturalWidth>0")
  text=p.locator('.af48-tour-wrap').inner_text();assert not re.search(r'\b(?:8 tappe|44 passaggi|100%|\d+ passaggi|Tutorial completato)',text,re.I),text
  assert p.locator('.af74-topic-card').count()==8
  assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  p.screenshot(path=str(out/f'{root.name}_tutorial_{w}.png'),full_page=True)
  p.locator('#af73Start').click();p.wait_for_selector('.af73-target',timeout=5000)
  p.locator('#searchInput').fill('4AS');p.locator('#searchForm button[type=submit]').click(timeout=5000)
  p.wait_for_function("document.documentElement.dataset.af73Step==='1' && !!document.querySelector('.af73-target')",timeout=5000)
  # Check all actual guide targets, with manual advance and return.
  p.locator('#af73Prev').click()
  for i in range(44):
   p.wait_for_function(f"document.documentElement.dataset.af73Step==='{i}' && !!document.querySelector('.af73-target')",timeout=5000)
   p.locator('#af73Next').click(timeout=5000)
  p.wait_for_selector('#tutorialPage:visible');assert not p.locator('#af73Bar').is_visible();assert not p.locator('#af73Completion').count()
  p.evaluate("window.AulaFinderBridge.navigate('versioni')");assert p.locator('#versioniList details').count()==75
  assert p.locator('#versioniList details').first.get_attribute('data-version')=='75';assert not err,err
  print(root.name,w,'PASS landing, logo, search, 44 steps, completion, 75 versions',flush=True);ctx.close()
 b.close()
