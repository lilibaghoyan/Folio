from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page();page.set_content((Path(__file__).resolve().parents[1]/'dist/index.html').read_text())
 for theme in ['light','dark']:
  page.evaluate('(v)=>{store.theme=v;render(false);go("home")}',theme)
  for width in [360,768,1440]:
   page.set_viewport_size({'width':width,'height':900})
   assert page.locator('.welcome4 .actions').evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)'
   assert page.locator('.dashboardPanel13').count()==2
   for row in page.locator('.dashboardPanel13 .agenda').all():
    assert row.evaluate('(e)=>getComputedStyle(e).borderLeftWidth')=='0px'
    assert row.evaluate('(e)=>getComputedStyle(e).paddingLeft')!='0px'
    assert row.evaluate("(e)=>getComputedStyle(e.querySelector('b')).color!==getComputedStyle(e.querySelector('span+span small')).color")
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  page.screenshot(path='/mnt/data/Folio_Home_'+theme+'.png',full_page=True)
 b.close()
print('Dashboard checks passed in both themes at three widths')
