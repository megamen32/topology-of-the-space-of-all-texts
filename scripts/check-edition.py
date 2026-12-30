"""Run against the static preview or production with a fresh Chromium profile."""
import sys
from playwright.sync_api import sync_playwright
base=sys.argv[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    for width,height in [(1440,900),(390,844)]:
        page=browser.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce')
        errors=[]
        page.on('pageerror', lambda e:errors.append(str(e)))
        page.on('request',lambda r:errors.append(r.url) if '/api/' in r.url and r.url.startswith(base) else None)
        page.goto(base,wait_until='domcontentloaded')
        page.wait_for_selector('#number:not(:empty)',timeout=6000)
        page.evaluate('document.fonts.ready')
        page.screenshot(path=f'/tmp/hall{width}.jpg')
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        page.click('#next')
        assert page.inner_text('#number')=='№ 33'
        page.click('[data-k="256"]')
        assert '256 / 4094' in page.inner_text('#score')
        page.click('#random')
        page.fill('form textarea','Завтра я стану морем 😂')
        page.click('#go')
        number=page.text_content('#full')
        assert '4096' in page.inner_text('[role=status]')
        page.goto(base+'#v1-'+number)
        page.reload(wait_until='domcontentloaded')
        page.wait_for_selector('#number:not(:empty)')
        assert page.text_content('#paper').rstrip()=='Завтра я стану морем 😂'
        page.click('#byRank')
        page.fill('form textarea','32')
        page.click('#go')
        assert page.text_content('#paper').startswith('Ветер с моря')
        page.click('#challenge summary')
        page.click('#compare')
        assert 'раньше' in page.text_content('#outcome')
        page.click('#counter')
        assert 'подвела' in page.text_content('#outcome')
        page.goto(base+'algorithm.html',wait_until='domcontentloaded')
        page.click('[data-n="34"]')
        assert page.inner_text('#exponent')=='81'
        page.click('#word button:first-child')
        assert page.inner_text('.chosen')=='РОТ'
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        assert not errors,errors
        print(width,len(number),'digits, round trip and animation OK')
        page.close()
    browser.close()
