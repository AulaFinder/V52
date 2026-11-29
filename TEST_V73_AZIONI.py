from pathlib import Path
import sys,json,base64,mimetypes
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent;base=Path(__file__).resolve().parent;exec((base/'TEST_V73_BROWSER.py').read_text().split('with sync_playwright() as pw:')[0])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w,h in [(1366,900),(390,844)]:
  ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block',reduced_motion='no-preference');p=ctx.new_page();errors=[];p.on('pageerror',lambda e: errors.append(str(e)));load(p,root)
  def phase(n):p.wait_for_function(f"document.documentElement.dataset.af73Step==='{n}' && !!document.querySelector('.af73-target')",timeout=7000)
  def start(group,n):
   if p.locator('#af73Bar').is_visible():p.locator('#af73Exit').click()
   else:p.evaluate("window.AulaFinderBridge.navigate('tutorial')")
   p.locator('#af73Topics button').nth(group).click();phase(n)
  def click(sel,n):p.locator(sel).first.click(timeout=5500);phase(n)
  def advance(n):click('#af73Next',n)
  # Actual search, back, schedule category and selection.
  start(0,0);p.locator('#searchInput').fill('4AS');click('#searchForm button[type=submit]',1);advance(2);click('#resultsPage .back-link',3)
  click('#orariPage [data-schedule="classes"]',4);opts=p.locator('#scheduleEntity option').all();v=next(o.get_attribute('value') for o in opts if o.get_attribute('value') and o.get_attribute('value')!=p.locator('#scheduleEntity').input_value());p.locator('#scheduleEntity').select_option(v);phase(5)
  print(w,'search/back/schedule PASS',flush=True)
  start(2,12);click('#orariPage [data-schedule="freeRooms"]',13);advance(14);click('#orariPage [data-schedule="freeTeachers"]',15)
  print(w,'availability PASS',flush=True)
  start(3,16);p.locator('#navFrom').fill('P.03');p.locator('#navTo').fill('Palestra');click('#navigatorForm button[type=submit]',17);assert p.locator('#navRouteResult').is_visible()
  print(w,'route PASS',flush=True)
  start(4,18);click('#finderLaunch',19);p.locator('#finderClass').select_option('4AS');phase(20);p.locator('#finderQuestion').fill('Che materie ho domani?');click('#finderForm button[type=submit]',21);assert p.locator('#finderConversation .finder-message-user').count()>0;advance(22);click('#finderClearChat',23);click('#finderExpand',24);click('#finderClose',25)
  print(w,'finder PASS',flush=True)
  start(5,25);p.locator('.floor-option input[value="terra"]').check();phase(26)
  room=p.locator('.plan-card:not([hidden]) svg.plan g.room').filter(has_text='P.03')
  if room.count()==0:room=p.locator('.plan-card:not([hidden]) svg.plan g.room').first
  room.first.click(timeout=5500);phase(27);click('.plan-card:not([hidden]) .af49-plan-expand',28)
  stage=p.locator('#af49ViewerStage g.room');selected=stage.filter(has_text='P.03');(selected.first if selected.count() else stage.nth(1)).click(timeout=5500);phase(29);click('#af49ZoomIn',30);click('#af49ZoomOut',31);click('#af49ViewerClose',32)
  print(w,'map and zoom PASS',flush=True)
  start(6,32);p.locator('#versioniSearch').fill('V68');phase(33);click('#versioniList summary',34);click('#versioniList .af49-version-preview-button',35)
  assert p.locator('#versioniList img').first.get_attribute('src')=='assets/versioni-home/V68.png';print(w,'version preview PASS',flush=True)
  start(7,36);day=p.locator('#daySelect');day.select_option('Martedì' if day.input_value()!='Martedì' else 'Mercoledì');phase(37);hour=p.locator('#hourSelect');hour.select_option('2' if hour.input_value()!='2' else '3');phase(38);click('#themeToggle',39);click('.site-header .brand-title',40);p.locator('#logoButton').click();p.wait_for_function("document.getElementById('logoDialog').open");p.keyboard.press('Escape');phase(41);advance(42);advance(43);p.locator('#siteFooter .team-member').first.click();p.wait_for_selector('#af73Completion:visible',timeout=7000)
  print(w,'header/logo/creator PASS','errors',errors,flush=True);assert not errors
  ctx.close()
 b.close()
