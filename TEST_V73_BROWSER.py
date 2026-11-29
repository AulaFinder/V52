from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, re, base64, mimetypes, json
base=Path(__file__).resolve().parent;root=Path(sys.argv[1]) if len(sys.argv)>1 else base;out=base/'testout';out.mkdir(exist_ok=True)
def inline(root):
 html=(root/'index.html').read_text();scripts=[]
 def script(m):
  path=m.group(1).split('?')[0];scripts.append('<script>'+ (root/path).read_text().replace('</script','<\\/script')+'</script>');return ''
 html=re.sub(r'<script src="([^"]+)" defer></script>',script,html)
 html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1).split('?')[0]).read_text()+'</style>',html)
 def image(m):
  name=m.group(2).split('?')[0];p=root/name
  if p.is_file() and p.suffix.lower() in ['.png','.webp','.jpg','.jpeg','.svg']:
   return m.group(1)+' src="data:'+mimetypes.guess_type(p)[0]+';base64,'+base64.b64encode(p.read_bytes()).decode()+'"'
  return m.group(1)
 html=re.sub(r'(<(?:img|source|video)\b[^>]*?)(?:\s*src="([^"]+)")',image,html)
 pre='<script>try{localStorage.getItem("x")}catch(e){let store={};Object.defineProperty(window,"localStorage",{value:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]}})}</script>'
 return html.replace('</body>',pre+''.join(scripts)+'</body>')
def load(p,r):
 p.set_content(inline(r),wait_until='domcontentloaded',timeout=20000)
 p.evaluate("document.getElementById('appLoading').hidden=true;document.documentElement.dataset.theme='dark';window.AulaFinderBridge.navigate('home')")
 p.wait_for_timeout(300)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 if '--previews' in sys.argv:
  for n in (68,69,73):
   r=base/'historical'/f'V{n}' if n!=73 else root
   ctx=b.new_context(viewport={'width':1366,'height':900},service_workers='block',reduced_motion='reduce')
   p=ctx.new_page();load(p,r);p.wait_for_timeout(250);p.screenshot(path=str(out/f'V{n}.png'));print('Screenshot',n,flush=True);ctx.close()
 else:
  for width in (1366,390):
   ctx=b.new_context(viewport={'width':width,'height':900 if width>500 else 844},service_workers='block',reduced_motion='reduce');p=ctx.new_page();errors=[];p.on('pageerror',lambda e: errors.append(str(e)));load(p,root)
   p.evaluate("window.AulaFinderBridge.navigate('tutorial')");p.locator('#af73Start').click()
   p.wait_for_selector('.af73-target',timeout=6000)
   p.locator('#searchInput').fill('4AS');p.locator('#searchForm button[type=submit]').click(timeout=5000)
   p.wait_for_function("document.documentElement.dataset.af73Step==='1' && !!document.querySelector('.af73-target')",timeout=5000)
   print(width,'search real PASS',flush=True)
   p.locator('#af73Prev').click();p.wait_for_function("document.documentElement.dataset.af73Step==='0' && !!document.querySelector('.af73-target')")
   records=[]
   for i in range(44):
    p.wait_for_function(f"document.documentElement.dataset.af73Step==='{i}' && (!!document.querySelector('.af73-target') || document.querySelector('#af73Status').textContent.includes('non disponibile'))",timeout=6000)
    info=p.evaluate("""()=>{let t=document.querySelector('.af73-target');return {step:document.documentElement.dataset.af73Step,target:t?.id||t?.tagName,status:document.querySelector('#af73Status').textContent,tip:document.querySelector('#af73Hint').textContent,rect:t?.getBoundingClientRect().toJSON()}}""");records.append(info);print(width,i,info['target'],info['status'],flush=True)
    if i==0: p.screenshot(path=str(out/f'tutorial_{root.name}_{width}.png'))
    if i==43:break
    p.locator('#af73Next').click(timeout=5000)
   p.locator('#af73Next').click();p.wait_for_selector('#af73Completion:visible',timeout=5000)
   misses=[x for x in records if not x['target']];print(width,'MISSING',misses,'ERRORS',errors,flush=True)
   (out/f'{root.name}_{width}.json').write_text(json.dumps({'records':records,'errors':errors},ensure_ascii=False,indent=2));ctx.close()
 b.close()
