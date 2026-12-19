from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
html=(Path(__file__).resolve().parents[1]/'dist/index.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for sandbox in (False,True):
  page=b.new_page(viewport={'width':1000,'height':850})
  if sandbox:
   page.set_content('<iframe sandbox="allow-scripts" style="width:100%;height:800px"></iframe>');page.locator('iframe').evaluate('(e,s)=>e.srcdoc=s',html);app=page.frame_locator('iframe')
  else:page.set_content(html);app=page
  for fac,n,g in [(0,4,0),(1,4,2),(2,8,7),(3,12,11)]:
   app.locator('[data-act="importTimetable"]').first.click();app.locator('#scheduleFile').set_input_files(sys.argv[1]);app.locator('#pdfFaculty').wait_for(timeout=5000);assert app.locator('#pdfFaculty option').count()==4
   app.locator('#pdfFaculty').select_option(str(fac));assert app.locator('.groupChoice5').count()==n;app.locator('.groupChoice5').nth(g).click();app.locator('dialog .formbar .primary').click();rows=app.locator('#importRows tr').count();assert rows>0
   assert app.locator('input[name="from"]').input_value()=='2026-11-30';assert app.locator('input[name="to"]').input_value()=='2026-12-05';app.locator('dialog .formbar .primary').click();assert app.locator('dialog[open]').count()==0,app.locator('#error').inner_text() if app.locator('#error').count() else ''
   count=app.locator('[data-act^="classDetail:"]').count();assert count==rows,(count,rows);print('PASS',sandbox,fac,g,rows,flush=True)
  page.close()
 b.close()
