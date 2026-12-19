from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
html=(Path(__file__).resolve().parents[1]/'dist/index.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1280,'height':900}); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(5000);page.set_content(html)
 page.locator('[data-act="importTimetable"]').first.click();page.locator('#scheduleFile').set_input_files(sys.argv[1]);page.locator('#pdfFaculty').wait_for();page.locator('#pdfFaculty').select_option('1');page.locator('.groupChoice5').nth(2).click();page.locator('dialog .formbar .primary').click();assert page.locator('#importRows tr').count()>0;page.locator('dialog .formbar .primary').click();assert page.locator('dialog[open]').count()==0
 page.locator('[data-act="go:community"]').first.click(); card=page.locator('.courseCard4').filter(has_text=__import__('re').compile('human.*interaction',__import__('re').I)).first; print(page.locator('.courseCard4 h2').all_text_contents(),flush=True);card.locator('[data-act^="space:"]').click();assert page.locator('.materialSection7').count()==2;assert page.locator('.materialSection7').nth(1).locator('.docRow').count()>=3
 page.locator('.materialSection7').nth(1).locator('[data-act^="contributor:"]').first.click();assert page.locator('.rankStats7').count()==1;page.locator('dialog [data-act="close"]').first.click()
 page.locator('.materialSection7').nth(1).locator('[data-act^="localResource:"]').first.click();assert page.locator('.fileComment7').count()==3
 page.locator('textarea[name="fileComment"]').fill('Շնորհակալ, շատ օգտակար էր');page.locator('dialog .formbar .primary').click();assert page.locator('.fileComment7').count()==4
 vote=page.locator('dialog [data-act^="help:"]');vote.click();assert page.locator('dialog [data-act^="help:"]').get_attribute('aria-pressed')=='true';page.locator('dialog [data-act="close"]').first.click()
 page.locator('[data-act="uploadResource"]').click();page.locator('[name="title"]').fill('Actual course handout');page.locator('[name="source"]').select_option('official');page.locator('[name="origin"]').fill('Lecturer Moodle course');page.locator('[name="file"]').set_input_files({'name':'handout.txt','mimeType':'text/plain','buffer':b'Example upload test'});page.locator('dialog .formbar .primary').click();page.locator('dialog[open]').wait_for(state='hidden');assert page.locator('.materialSection7').first.get_by_text('Actual course handout').count()==1
 page.locator('[data-act="tab:posts"]').click();assert page.locator('.preview').count()>=4;page.locator('.preview [data-act^="thread:"]').first.click();assert page.locator('.message').count()>=5
 page.locator('[data-act^="reply:"]').last.click();page.locator('textarea[name="body"]').fill('Շատ լավ բացատրեցիք');before=page.locator('.message').count();page.locator('dialog .formbar .primary').click();assert page.locator('.message').count()==before+1
 page.locator('[data-act="theme"]').click();assert page.locator('html').get_attribute('data-theme')=='dark';assert not errors,errors
 print('PASS multi-faculty PDF, two materials sections, contributor details, file comments, helpful vote, original upload, multiple replies, new reply, dark theme')
 b.close()
