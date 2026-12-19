from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content((Path(__file__).resolve().parents[1]/'dist/index.html').read_text())
 failures=[]
 for theme in ['light','dark']:
  page.evaluate('(v)=>{store.theme=v;render(false)}',theme)
  for width in [360,390,768,1024,1440]:
   page.set_viewport_size({'width':width,'height':900})
   for dest in ['home','planner','courses','community','messages','focus','settings','profile','saved','alerts']:
    page.evaluate('(v)=>{scope="";activeCourse9=-1;go(v)}',dest)
    if not page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'):failures.append((theme,width,dest,page.evaluate('document.documentElement.scrollWidth')))
    if dest=='planner':
     assert page.locator('.calHead').first.evaluate('(e)=>getComputedStyle(e).backgroundColor')==('rgb(26, 36, 54)' if theme=='dark' else 'rgb(255, 255, 255)')
 print('Overflow:',failures,'JS errors:',errors);assert not failures and not errors
 b.close()
