"""Cold load, repeat visit, shared page verification and private search isolation."""
import sys, secrets
from playwright.sync_api import sync_playwright
base=sys.argv[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page()
    calls=[]
    page.on('request',lambda r:calls.append((r.method,r.url)))
    page.on('pageerror',lambda e:print(e))
    page.goto(base+'#library',wait_until='domcontentloaded')
    page.wait_for_selector('#number:not(:empty)')
    page.wait_for_function("document.querySelector('#weights').textContent.includes('загружена')",timeout=125000)
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function("document.querySelector('#weights').textContent.includes('устройстве')",timeout=20000)
    assert len([x for x in calls if x[1].endswith('.gguf')])==1
    page.click('#next')
    assert 'кеша' in page.inner_text('#notice')
    number=str(1000000+secrets.randbelow(10000000))
    page.click('header a[href="#search"]')
    page.click('#byRank')
    page.fill('form textarea',number)
    with page.expect_response(lambda r:r.request.method=='PUT' and r.url.endswith('/'+number),timeout=12000) as sent:
        page.click('#go')
    assert sent.value.status==204
    t=page.text_content('#paper')
    response=page.request.get(base+'api/pages/v2/'+number)
    assert response.status==200 and len(response.body())==4096
    abc=page.request.get(base+'assets/letters.json').json()
    assert ''.join(abc[b] for b in response.body())==t
    page.click('header a[href="#search"]')
    page.click('#byText')
    page.wait_for_timeout(500)
    before=len(calls)
    page.fill('form textarea','Дом')
    page.click('#go')
    page.click('#next')
    assert not [url for _,url in calls[before:] if '/api/pages/' in url]
    print('Single background download, cached repeat, shared page',number,'matched 4096 characters, private search stayed local')
    browser.close()
