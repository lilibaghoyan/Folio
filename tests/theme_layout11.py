from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':390,'height':844});page.set_content((Path(__file__).resolve().parents[1]/'dist/index.html').read_text());page.locator('[data-act="go:planner"]').first.click();page.locator('.taskName').first.click();
 for theme,color in [('light','rgb(255, 255, 255)'),('dark','rgb(26, 36, 54)')]:
  page.evaluate('(theme)=>{store.theme=theme;render(false)}',theme)
  assert page.locator('dialog').evaluate('(e)=>getComputedStyle(e).backgroundColor')==color
  assert page.locator('dialog .formbar').evaluate('(e)=>getComputedStyle(e).backgroundColor')==color
 page.locator('dialog [data-act="close"]').first.click()
 for width in [390,768,1440]:
  page.set_viewport_size({'width':width,'height':900});assert page.locator('.taskPeriod11').count()>0
  assert page.locator('.taskPeriod11').evaluate_all('(els)=>els.every(e=>getComputedStyle(e).whiteSpace==="nowrap" && e.getBoundingClientRect().height < 30)')
 print('PASS dialog theme and task date wrapping at 390, 768, 1440px');b.close()
