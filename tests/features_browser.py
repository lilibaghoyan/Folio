from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for theme in ('light','dark'):
  page=browser.new_page(viewport={'width':1024,'height':850},accept_downloads=True)
  err=[];page.on('pageerror',lambda e:err.append(str(e)))
  page.set_content((P/"dist/index.html").read_text())
  page.evaluate('(t)=>{store.theme=t;data.plan.timetable=[{course:"TEST",c:0,weekday:0,start:"09:00",end:"10:30",room:"311",lecturer:"Test Lecturer",type:"Lecture",from:0,to:70}];data.imported=true;now=liveNow();go("planner");}',theme)
  assert page.locator('[data-act="addManualSession"]').count()==1
  before=page.evaluate('JSON.stringify(data.plan.timetable)')
  page.locator('[data-act="addManualSession"]').click()
  page.locator('dialog [name=sessionTitle]').fill('Guest revision lecture')
  page.locator('dialog [name=subject]').select_option('0')
  page.locator('dialog [name=date]').fill(page.evaluate('iso(14)'))
  page.locator('dialog [name=start]').fill('12:00')
  page.locator('dialog [name=end]').fill('13:30')
  page.locator('dialog [name=room]').fill('Room 204')
  page.locator('dialog button[type=submit]').click()
  assert page.evaluate('data.plan.sessions?.length')==1
  assert page.evaluate('JSON.stringify(data.plan.timetable)')==before
  assert page.locator('.event.manualClass').count()>0
  assert page.evaluate('blocks(data.plan,who).some(x=>x.s===14*96+48)')
  page.locator('[data-act="manualSession:1"]').first.click()
  page.locator('dialog [data-act="editManualSession:1"]').click()
  page.locator('dialog [name=sessionTitle]').fill('Revision lecture updated')
  page.locator('dialog button[type=submit]').click()
  assert page.evaluate('data.plan.sessions?.[0].title')=='Revision lecture updated'
  page.evaluate('go("messages")')
  assert page.locator('[data-act="dmAttach"]').count()==1
  page.locator('#chatFile8').set_input_files({'name':'notes.txt','mimeType':'text/plain','buffer':b'Folio test attachment 123'})
  assert page.locator('#chatDraft8').inner_text().find('notes.txt')>=0
  page.locator('[data-act="dmSend"]').click()
  page.wait_for_function('social().chats[chatWith].some(x=>x.attachment?.name==="notes.txt")')
  assert page.locator('.chatBubbleFile8').count()>0
  page.locator('.chatBubbleFile8').last.click()
  page.wait_for_function('document.querySelector("dialog").open')
  assert 'Folio test attachment 123' in page.locator('dialog').inner_text()
  with page.expect_download() as download_info:
   page.locator('dialog [data-act^="dmDownloadFile:"]').click()
  download=download_info.value;assert download.suggested_filename=='notes.txt'
  out=P/'tests'/'download_test.txt';download.save_as(out);assert out.read_bytes()==b'Folio test attachment 123';out.unlink()
  page.locator('dialog [data-act=close]').last.click()
  page.evaluate('go("messages")')
  assert page.locator('.chatBubbleFile8').count()>0
  page.evaluate('go("planner")')
  page.evaluate('day=14;view="week";render(false)')
  page.locator('[data-act="manualSession:1"]').first.click()
  page.locator('dialog [data-act="deleteManualSession:1"]').click()
  page.locator('dialog button[type=submit]').click()
  assert page.evaluate('data.plan.sessions?.length')==0
  assert page.evaluate('JSON.stringify(data.plan.timetable)')==before
  assert not err,err
  print('PASS',theme,'manual session create/edit/delete, browser state, imported schedule intact, workload block, chat file attach/preview/download/persistence')
  page.close()
 browser.close()
