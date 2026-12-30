"""Load actual WASM in a cold browser and score unseen text."""
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page()
    page.on('pageerror',lambda e: print(str(e)[:250]))
    page.goto(sys.argv[1]+'#neural',wait_until='domcontentloaded')
    page.click('#evaluate')
    page.wait_for_function("document.querySelector('#progress').textContent.includes('обратном') && !document.querySelector('#evaluate').disabled",timeout=90000)
    result=page.inner_text('#progress')
    print(result)
    shown=page.locator('#neuralChart span').all_text_contents()
    assert len(shown)==2 and shown[0].split()[::-1]==shown[1].split()
    assert page.locator('#neuralChart>div>div').count()==2
    assert 'токенов' in result and 'обратном' in result
    page.fill('#neuralText','Вчера сосед принёс нам банку варенья.')
    page.click('#evaluate')
    page.wait_for_function("document.querySelector('#progress').textContent.includes('обратном') && !document.querySelector('#evaluate').disabled",timeout=30000)
    print(page.inner_text('#progress'))
    assert page.inner_text('#progress')!=result
    browser.close()
