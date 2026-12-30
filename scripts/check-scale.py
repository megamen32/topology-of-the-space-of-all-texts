"""Only the number of texts changes. Compare actual displayed volumes before the inset."""
from playwright.sync_api import sync_playwright
import math,sys

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    for w in [1440,390,320]:
        p=browser.new_page(viewport=dict(width=w,height=900),reduced_motion="reduce")
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.goto(sys.argv[1]+'algorithm.html#scale',wait_until='domcontentloaded')
        p.wait_for_selector('#letterButtons button')
        assert p.locator('#scale .sphere').count()==2
        assert p.inner_text('#power')=='4096'
        assert len(p.text_content('#digits'))==9865
        for n in (33,34,4096):
            p.click(f'[data-n="{n}"]')
            assert p.inner_text('#power')==str(n)
            assert int(p.inner_text('#exponent'))==math.floor(n*math.log10(256))
            if n==4096:
                assert '9784' in p.text_content('#caption')
                assert p.is_visible('#atoms .inset')
            else:
                volumes=p.eval_on_selector_all('.sphere','els=>els.map(e=>e.getBoundingClientRect().width**3)')
                assert math.isclose(volumes[1]/volumes[0],256**n/1e80,rel_tol=.002)
                assert p.locator('#scale .inset:visible').count()==0
                assert ('76' if n==34 else '3,37') in p.text_content('#caption')
            assert p.evaluate("document.body.scrollWidth <= innerWidth")
            p.locator('#scale .stage').screenshot(path=f'/tmp/vol-{w}-{n}.png')
        slider=p.locator('#scale input')
        slider.press('Home')
        assert p.is_visible('#texts .inset')
        assert p.inner_text('#power')=='1'
        slider.press('ArrowRight')
        assert p.inner_text('#power')=='2'
        slider.press('End')
        assert p.inner_text('#power')=='4096'
        assert p.inner_text('#budget')=='9 из 4096'
        assert '9850' in p.text_content('#duration')
        for key,count in [('second',2),('year',5),('holes',47),('age',9)]:
            p.click(f'[data-time={key}]')
            assert p.inner_text('#budget')==str(count)+' из 4096'
            p.click('#finish')
            assert p.inner_text('#budget')=='4096 из 4096' and p.is_visible('#causality')
            assert p.is_visible('#machine .impossible')
            assert p.evaluate("document.body.scrollWidth <= innerWidth")
            p.click('#million')
        p.click('#physics summary')
        assert p.locator('#physics li output:not(:empty)').count()==5
        assert p.inner_text("#power")=="4096"
        for key in ['atom','apple','city','moon','earth','sun','galaxy']:
            p.click(f'[data-size={key}]')
            assert p.get_attribute(f'[data-size={key}]','aria-pressed')=='true'
            assert p.input_value('#machineSpeed')==p.input_value('#speed')
            assert p.text_content('#machineTime')==p.text_content('#duration')
            assert p.evaluate("document.body.scrollWidth <= innerWidth")
        assert p.inner_text('#budget')=='34 из 4096'
        p.click('#ageMachine')
        assert '9846' in p.text_content('#rate') and '13,8' in p.text_content('#duration')
        assert 'галактик' in p.inner_text('#sizeNote').lower()
        assert '29307' in p.text_content('#volume')
        p.press('#machineSpeed','Home')
        assert p.inner_text('#rate')=='1'
        p.press('#speed','ArrowRight')
        assert p.inner_text('#rate')=='10' and p.is_hidden('#causality')
        p.press('#machineSpeed','End')
        assert p.inner_text('#machineTime')=='1 с'
        assert not any(bad in p.inner_text('#machine') for bad in ['NaN','Infinity','undefined'])
        print(w,'all clocks, five constraints and seven size presets OK')
        assert not errors,errors
        print(w,'volume, threshold, magnifier, keyboard and reduced motion OK')
        p.close()
    p=browser.new_page()
    p.goto(sys.argv[1]+'algorithm.html#scale',wait_until='domcontentloaded')
    p.wait_for_function("document.querySelector('#power').textContent==='33'",timeout=7000)
    p.click('#play')
    n=p.inner_text('#power')
    p.wait_for_timeout(600)
    assert p.inner_text('#power')==n
    p.click('#play')
    p.wait_for_function("document.querySelector('#power').textContent==='4096'",timeout=16000)
    p.click('#play')
    p.wait_for_function("document.querySelector('#power').textContent==='32'",timeout=2000)
    p.click('[data-n="34"]')
    p.wait_for_timeout(1000)
    assert p.inner_text('#power')=='34'
    print('autoplay, pause, replay, manual takeover OK')
    browser.close()
