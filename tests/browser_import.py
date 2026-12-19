"""Optional Playwright regression test: python tests/browser_import.py path/to/timetable.pdf."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

html = (Path(__file__).resolve().parents[1] / 'dist/index.html').read_text()
pdf = Path(sys.argv[1]).resolve()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for sandbox in (False, True):
        for group in range(4):
            page = browser.new_page(viewport={'width': 390, 'height': 844})
            if sandbox:
                page.set_content('<iframe sandbox="allow-scripts" style="width:100%;height:800px"></iframe>')
                page.locator('iframe').evaluate('(e,s)=>e.srcdoc=s', html)
                app = page.frame_locator('iframe')
            else:
                page.set_content(html)
                app = page
            app.locator('[data-act="importTimetable"]').first.click()
            app.locator('#scheduleFile').set_input_files(pdf)
            app.locator('.groupChoice5').nth(group).click()
            app.locator('dialog .formbar .primary').click()
            assert app.locator('#importRows tr').count() == 13
            app.locator('dialog .formbar .primary').click()
            assert app.locator('dialog[open]').count() == 0
            assert app.locator('[data-act^="classDetail:"]').count() == 13
            assert app.locator('#toast').inner_text() == 'Timetable imported'
            print(f'PASS TP{group+1}, sandbox={sandbox}')
            page.close()
    browser.close()
