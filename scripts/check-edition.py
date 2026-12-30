"""Run against the static preview or production with a fresh Chromium profile."""
import sys
from playwright.sync_api import sync_playwright
base=sys.argv[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    for width,height in [(1440,900),(390,844)]:
        page=browser.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce')
        errors=[]
        page.on('pageerror', lambda e:(print(str(e)[:190],flush=True),errors.append(str(e))))
        page.on('request',lambda r:errors.append(r.url) if '/api/' in r.url and '/api/pages/v2/' not in r.url and r.url.startswith(base) else None)
        page.goto(base+'#library',wait_until='domcontentloaded')
        page.wait_for_selector('#number:not(:empty)',timeout=20000)
        page.evaluate('document.fonts.ready')
        page.screenshot(path=f'/tmp/hall{width}.jpg')
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        page.click('#next')
        assert page.inner_text('#number')=='№ 1'
        page.click('#options')
        page.click('[data-k="2350"]')
        assert '2350 / 32 761' in page.text_content('#score')
        page.click('#options')
        page.click('#random')
        page.click('.booknav a[href="#hundred"]')
        page.wait_for_selector('#openings button:nth-child(100)')
        page.click('#openings button:nth-child(100)')
        assert page.inner_text('#number')=='№ 99'
        assert 'dpp-gpt' in page.text_content('#score')
        page.click('header a[href="#search"]')
        page.fill('form textarea','Завтра я стану морем 😂')
        page.click('#go')
        number=page.text_content('#full')
        assert '4096' in page.inner_text('#notice')
        page.goto(base+'#v2-'+number)
        page.reload(wait_until='domcontentloaded')
        page.wait_for_selector('#number:not(:empty)')
        assert page.text_content('#paper').rstrip()=='Завтра я стану морем 😂'
        page.click('header a[href="#search"]')
        page.click('#byRank')
        page.fill('form textarea','32')
        page.click('#go')
        assert page.text_content('#number')=='№ 32'
        page.click('header .brand')
        page.click('#menu a[href="#neural"]')
        page.click('#neural a[href="#challenge"]')
        page.click('#compare')
        assert 'раньше' in page.text_content('#outcome')
        page.click('#counter')
        assert 'Перевёрнутый текст стоит раньше' in page.text_content('#outcome')
        page.goto(base+'algorithm.html',wait_until='domcontentloaded')
        page.click('[data-n="34"]')
        assert page.inner_text('#exponent')=='81'
        page.click('#word button:first-child')
        assert page.inner_text('.chosen')=='РОТ'
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        assert not errors,errors
        print(width,len(number),'digits, round trip and animation OK')
        page.goto(base+'#v1-32',wait_until='commit')
        page.wait_for_url('**/v1.html#v1-32',wait_until='load')
        page.wait_for_selector('#number:not(:empty)',timeout=15000)
        assert not errors,errors
        assert page.text_content('#paper').startswith('Ветер с моря')
        page.close()
    browser.close()
