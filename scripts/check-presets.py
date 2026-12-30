"""One click switches the actual decoder. Heavy downloads are opt-in, including in QA."""
import sys
from playwright.sync_api import sync_playwright

base=sys.argv[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(viewport=dict(width=1360,height=960),reduced_motion="reduce")
    errors, requests=[], []
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('request',lambda r: requests.append(r.url) if '/resolve/' in r.url else None)
    p.goto(base+'#preferences',wait_until='domcontentloaded')
    p.wait_for_selector('#preferences:visible')
    assert p.locator('#presets button').count()==3
    assert p.is_hidden('#gguf')
    def active(key,timeout=5000):
        p.wait_for_selector(f'[data-preset="{key}"][aria-pressed=true]',timeout=timeout)
    active('dpp')
    assert not requests
    for width in [390,1360]:
        p.set_viewport_size(dict(width=width,height=934))
        p.wait_for_timeout(600)
        assert p.evaluate('document.body.scrollWidth <= innerWidth')
        if '--real' not in sys.argv: p.screenshot(path='/tmp/babel-models-'+str(width)+'.jpg')
    p.evaluate("localStorage.setItem('babel-model','qwen')")
    p.reload(wait_until='domcontentloaded')
    p.wait_for_selector('#modelError:not(:empty)')
    active('dpp')
    assert not requests, 'eviction must not trigger an automatic model download'
    p.route('**/resolve/**',lambda route:route.fulfill(status=200,body=b'bad',headers={'Access-Control-Allow-Origin':'*'}))
    p.click('[data-preset=llama]')
    p.wait_for_selector('#modelError:not(:empty)')
    active('dpp')
    assert not p.evaluate("localStorage.getItem('babel-model')")
    p.unroute('**/resolve/**')
    p.click('[data-preset=qwen]')
    p.click('#cancelModel')
    active('dpp')
    assert p.is_hidden('#cancelModel')
    print('No automatic large transfer. Incomplete weights and cancellation kept the original model.')
    for key,name in [('llama','Llama'),('qwen','Qwen')] if '--real' in sys.argv else []:
        p.click('[data-preset='+key+']')
        p.wait_for_function("""key=>document.querySelector('[data-preset='+key+']').ariaPressed==='true' ||
            document.querySelector('#modelError').textContent""",arg=key,timeout=240000)
        assert not p.text_content('#modelError'),p.text_content('#modelError')
        active(key)
        assert p.evaluate("localStorage.getItem('babel-model')")==key
        count=len(requests)
        p.reload(wait_until='domcontentloaded')
        active(key,30000)
        assert len(requests)==count
        print(name,'restored locally after reload')
        assert name in p.text_content('#neural [data-model]')
        p.click('#preferences a[href="#neural"]')
        p.fill('#neuralText','Море шумело.')
        p.click('#evaluate')
        p.wait_for_selector('#evaluate:enabled',timeout=120000)
        result=p.inner_text('#progress')
        print(result)
        assert name in result and 'обратном' in result
        p.click('header a[href="#search"]')
        p.fill('form textarea','Вечером я нашёл в старой книге письмо, которое')
        p.wait_for_selector('#choices>div',timeout=235000)
        assert name in p.inner_text('#storyStatus')
        print(name,p.text_content('#choices p span:last-child'))
        if p.is_visible('#cancelStory'): p.click('#cancelStory')
        p.click('#search a[href="#preferences"]')
    assert not errors,errors
    browser.close()
