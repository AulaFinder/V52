from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent;base=Path(__file__).resolve().parent;exec((base/'TEST_V73_BROWSER.py').read_text().split('with sync_playwright() as pw:')[0])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 c=b.new_context(viewport={'width':1366,'height':900},service_workers='block',reduced_motion='reduce');p=c.new_page();errors=[];p.on('pageerror',lambda e: errors.append(str(e)));load(p,root)
 p.evaluate("window.AulaFinderBridge.navigate('versioni')")
 data=json.loads((root/'versioni-data.json').read_text());result=p.evaluate('''()=>[...document.querySelectorAll('#versioniList details')].map(e=>({n:Number(e.dataset.version),name:e.querySelector('.versioni-name').textContent,preview:e.querySelector('img')?.dataset.src,status:e.querySelector('.versioni-status').textContent}))''')
 assert len(result)==73 and [x['n'] for x in result]==list(range(73,0,-1)),result
 bynum={v['number']:v for v in data}; mismatches=[x for x in result if x['preview']!=bynum[x['n']]['preview'] or x['name']!=bynum[x['n']]['title']];print(root.name,'mismatches:',mismatches,flush=True)
 assert result[0]['status']=='Versione attuale' and result[1]['status']=='Rilascio precedente';assert not mismatches
 for n in range(1,74):
  x=p.evaluate('''n=>{const s=document.querySelector('#versioniSearch');s.value='V'+n;s.dispatchEvent(new Event('input',{bubbles:true}));const cards=[...document.querySelectorAll('#versioniList details')];if(cards.length!==1||Number(cards[0].dataset.version)!==n)return {n,cards:cards.length};const e=cards[0];e.open=true;const btn=e.querySelector('.af49-version-preview-button');btn.click();return {n,cards:cards.length,src:e.querySelector('img').getAttribute('src'),open:!e.querySelector('figure').hidden}}''',n)
  assert x.get('src')==bynum[n]['preview'] and x.get('open'),x
 print(root.name,'all 73 exact numeric searches, titles, references and preview buttons PASS; errors:',errors,flush=True);assert not errors
 c.close();b.close()
