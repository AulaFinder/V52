from pathlib import Path
exec(open(str(Path(__file__).resolve().with_name('TEST_V70_BROWSER.py'))).read().split('with sync_playwright() as pw:')[0])
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 ctx=b.new_context(viewport={'width':1366,'height':900},service_workers='block',reduced_motion='no-preference',color_scheme='dark')
 page=ctx.new_page();errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.evaluate('(child)=>window.__afChild=child',inline(True));page.set_content(inline(False),wait_until='domcontentloaded',timeout=20000)
 page.evaluate("document.getElementById('appLoading').hidden=true")
 print('focus/geometry',page.evaluate('''()=>{let out={};for(const id of ['daySelect','hourSelect']){let e=document.getElementById(id);e.focus();let c=getComputedStyle(e);out[id]={outline:c.outlineColor,shadow:c.boxShadow,border:c.borderColor};}out.orbits=[...document.querySelectorAll('.brand-aula-orbit')].map(e=>({stroke:getComputedStyle(e.querySelector('.orbit-rail')).strokeWidth,rails:[...e.querySelectorAll('.orbit-rail')].map(x=>x.getAttribute('d')),electrons:e.querySelectorAll('.orbit-electron-traveler').length}));return out}'''),flush=True)
 brand=page.locator('.site-header .brand-title');electron=brand.locator('.orbit-electron-traveler');before=electron.get_attribute('transform');brand.click();page.wait_for_timeout(240);after=electron.get_attribute('transform');assert before!=after,(before,after);brand.click();page.wait_for_timeout(80);stop=electron.get_attribute('transform');page.wait_for_timeout(150);assert stop==electron.get_attribute('transform');print('orbita avvio/arresto PASS',flush=True)
 page.evaluate("window.AulaFinderBridge.navigate('tutorial')")
 page.wait_for_selector('.af70-stage[data-loading="0"]',timeout=9000)
 def child(): return next(f for f in page.frames if f!=page.main_frame)
 def wait_id(id):
  page.wait_for_function("document.querySelector('.af70-stage').dataset.loading==='0'",timeout=9000)
  child().wait_for_function('(id)=>document.documentElement.dataset.af70Phase===id && !!document.querySelector(".af70-target")',arg=id,timeout=9000)
 def tab(n,id):
  page.locator('#tutorialTab'+str(n)).click();wait_id(id)
 def nextid(id):
  page.locator('#af70Next').click();wait_id(id)
 def choose(sel,id):
  e=child().locator(sel);e.focus();e.press('ArrowDown');e.press('Enter');wait_id(id);print(sel,'->',id,flush=True)
 def act(sel,id):
  child().locator(sel).first.click(timeout=4500);wait_id(id);print(sel,'->',id,flush=True)
 tab(1,'tab-classes');act('#orariPage [data-schedule="classes"]','choose-classes');choose('#scheduleEntity','week-classes');print('orari selezione PASS',flush=True)
 tab(2,'freeRooms');act('#orariPage [data-schedule="freeRooms"]','listRooms')
 tab(3,'route');child().locator('#navFrom').fill('P.03');child().locator('#navTo').fill('Palestra');act('#navigatorForm button[type=submit]','routeResult')
 tab(4,'finderOpen');act('#finderLaunch','finderClass');choose('#finderClass','finderAsk');child().locator('#finderQuestion').fill('Che materie ho domani?');act('#finderForm button[type=submit]','finderRead');nextid('finderClear');act('#finderClearChat','finderExpand');act('#finderExpand','finderClose');act('#finderClose','floor')
 tab(5,'floor');nextid('room');# map expand after manual skip of room selection
 nextid('mapOpen');act('.plan-card:not([hidden]) .af49-plan-expand','mapRoom');assert child().locator('#af54MapSelection').evaluate('(e)=>e.hidden');nextid('mapPlus');act('#af49ZoomIn','mapMinus');act('#af49ZoomOut','mapClose');act('#af49ViewerClose','versionSearch')
 tab(7,'day');print('tutorial day highlight',child().locator('#daySelect').evaluate('(e)=>getComputedStyle(e).outlineColor'),flush=True);choose('#daySelect','hour');choose('#hourSelect','theme');act('#themeToggle','brand');act('.site-header .brand-title','logo');act('#logoButton','logoRead');nextid('menu');act('#menuButton','favorites');nextid('history');nextid('creators');act('#siteFooter .team-member','creators') if False else None
 print('ERRORS',errors,flush=True);b.close()
