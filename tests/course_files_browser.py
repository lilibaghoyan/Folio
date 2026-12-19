from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile,sys,re
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 context=b.new_context(viewport={'width':1440,'height':950},accept_downloads=True)
 page=context.new_page();page.set_default_timeout(9000); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((root/'dist/index.html').read_text())
 page.locator('[data-act="importTimetable"]').first.click();page.locator('#scheduleFile').set_input_files(sys.argv[1]);page.locator('#pdfFaculty').wait_for();page.locator('#pdfFaculty').select_option('1');page.locator('.groupChoice5').nth(2).click();page.locator('dialog .formbar .primary').click();page.locator('dialog .formbar .primary').click()
 def open_course():
  page.locator('[data-act="go:courses"]').first.click();page.locator('.courseCard4').filter(has_text=re.compile('algorithm',re.I)).first.locator('[data-act^="course:"]').click()
 open_course();assert page.locator('.courseFolder9').count()==3
 assert page.locator('#folder-additional .courseFileRow9').count()>=3
 for kind,names in [('personal',['my-notes.txt','my-draft.txt']),('official',['professor-slides.pdf']),('additional',['classmate-notes.txt'])]:
  folder=page.locator('#folder-'+kind)
  folder.locator('[data-act^="courseUpload9:"]').click();page.locator('input[name="courseFiles9"]').set_input_files([{'name':n,'mimeType':'application/pdf' if n.endswith('.pdf') else 'text/plain','buffer':b'Example file contents '+n.encode()} for n in names]);
  if kind!='personal':page.locator('input[name="origin"]').fill('Moodle / classmate')
  page.locator('dialog .formbar .primary').click();page.locator('dialog[open]').wait_for(state='hidden');assert all(n in folder.inner_text() for n in names)
 page.locator('#folder-personal [data-act^="courseFile9:"]').first.click();assert 'Example file contents' in page.locator('dialog pre').inner_text();page.locator('dialog [data-act="close"]').first.click()
 assert page.evaluate('async()=>{const a=data.courseFiles.find(x=>x.filename==="professor-slides.pdf");return await (await getCourseBlob9(a)).text()}')=='Example file contents professor-slides.pdf'
 page.locator('#folder-official [data-act^="courseFile9:"]').first.click();assert page.locator('dialog [data-act^="courseDownload9:"]').is_enabled();page.locator('dialog [data-act="close"]').first.click()
 page.locator('#folder-additional [data-act^="courseMaterials9:"]').click();assert page.locator('.materialSection7').count()==2;assert 'classmate-notes.txt' not in page.locator('main').inner_text();assert 'professor-slides.pdf' not in page.locator('main').inner_text()
 open_course();page.screenshot(path='/tmp/folio_courses_light.png',full_page=True)
 page.locator('[data-act="theme"]').click();page.screenshot(path='/tmp/folio_courses_dark.png',full_page=True)
 page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2');page.screenshot(path='/tmp/folio_courses_mobile.png',full_page=True)
 page.locator('#folder-personal [data-act^="courseDelete9:"]').first.click();page.locator('dialog .formbar .primary').click();assert page.locator('#folder-personal .courseFileRow9').count()==1
 assert not errors,errors
 print('PASS: three course folders, multi-file uploads, private vs shared, preview, file byte equality, download control, deletion, light/dark, mobile')
 b.close()
