from pathlib import Path
from playwright.sync_api import sync_playwright
import re, json, sys, base64
root=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
# Reuse V70's proven in-memory test harness, which substitutes only resource transport.
harness=(root/'TEST_V70_BROWSER.py').read_text().split('with sync_playwright() as pw:')[0]
exec(harness)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w,h in [(1366,900),(390,844)]:
  ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block',reduced_motion='no-preference',device_scale_factor=1)
  p=ctx.new_page();errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  p.evaluate('(child)=>window.__afChild=child',inline(True));p.set_content(inline(False),wait_until='domcontentloaded',timeout=20000)
  p.evaluate("document.getElementById('appLoading').hidden=true;document.documentElement.dataset.theme='dark';window.AulaFinderBridge.navigate('home')")
  # Restore real logo and school image for the actual visual capture.
  for selector,name in [('#logoButton img','logo-aulafinder.png'),('.school-image img','liceo-grassi-carboncino.png')]:
   el=p.locator(selector)
   if el.count():el.first.evaluate('(e,s)=>e.src=s','data:image/png;base64,'+base64.b64encode((root/'assets'/name).read_bytes()).decode())
  p.wait_for_timeout(450)
  title=p.locator('.site-header .brand-title')
  info=title.evaluate('''t=>{const box=e=>{let b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]};let a=t.querySelector('.brand-aula-letters'),back=t.querySelector('.af71-rear'),f=t.querySelector('.af71-front');return {aula:box(a),back:box(back),front:box(f),title:box(t),layers:[a,back,f].map(e=>getComputedStyle(e).zIndex),stroke:getComputedStyle(f.querySelector('.orbit-rail')).strokeWidth,counts:[...document.querySelectorAll('.brand-title')].map(e=>e.querySelectorAll('.orbit-electron-traveler').length)}}''')
  assert info['counts']==[1,1,1],info;assert info['layers']==['2','1','3'],info; print(w,'geometry',info,flush=True)
  p.screenshot(path=str(out/f'home_{w}.png'),timeout=10000)
  r=title.bounding_box();x=max(0,r['x']-24);y=max(0,r['y']-15);p.screenshot(path=str(out/f'logo_{w}.png'),clip={'x':x,'y':y,'width':min(w-x,r['width']+48),'height':r['height']+30})
  def position():return title.locator('.orbit-electron-traveler').evaluate('(e)=>[e.getAttribute("transform"),e.parentElement.classList.contains("af71-rear")]')
  start=position(); title.click();p.wait_for_timeout(580);m1=position();p.wait_for_timeout(1000);m2=position();assert start!=m1 and m1!=m2 and m1[1]!=m2[1],(start,m1,m2)
  title.click();p.wait_for_timeout(150);stop=position();p.wait_for_timeout(300);assert stop==position();title.click();p.wait_for_timeout(200);assert stop!=position();title.click();print(w,'single electron movement / rear-front / pause-resume PASS',start,m1,m2,flush=True)
  p.evaluate("window.AulaFinderBridge.navigate('tutorial')")
  p.wait_for_selector('.af70-stage[data-loading="0"]',timeout=10000);p.locator('#tutorialTab7').click();p.wait_for_selector('.af70-stage[data-loading="0"]',timeout=10000)
  child=lambda:next(f for f in p.frames if f!=p.main_frame)
  for i in range(10):
   phase=child().evaluate('document.documentElement.dataset.af70Phase')
   if phase=='brand':break
   p.locator('#af70Next').click();p.wait_for_selector('.af70-stage[data-loading="0"]',timeout=10000)
  assert phase=='brand',phase
  assert child().locator('.site-header .brand-title .af71-front').is_visible();child().locator('.site-header .brand-title').click(timeout=5000)
  p.wait_for_function("document.querySelector('#af70Hint').textContent!=='Tocca AulaFinder per avviare l’orbita.'",timeout=8000)
  print(w,'tutorial brand action PASS', 'errors',errors,flush=True);assert not errors,errors;ctx.close()
 b.close()
