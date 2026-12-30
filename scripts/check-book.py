"""Read from the menu to the last leaf and verify that the spread never changes the rank."""
from playwright.sync_api import sync_playwright
import sys

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(viewport=dict(width=1440,height=900))
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(sys.argv[1],wait_until='domcontentloaded')
    p.wait_for_function("document.querySelector('#number').textContent")
    p.evaluate('document.fonts.ready')
    assert p.is_visible('#menu') and p.is_hidden('#library')
    assert p.locator('#menu a[href="#preferences"]').count()==1
    p.wait_for_timeout(850)
    p.screenshot(path='/tmp/babel-menu.jpg')
    p.click('#menu a[href="#library"]')
    p.wait_for_selector('#library:not([hidden])')
    p.wait_for_function("document.querySelector('#spread').dataset.columns==='2'")
    original=p.text_content('#paper')
    assert len(original)==4096 and p.is_disabled('#leafBack')
    p.wait_for_timeout(600)
    p.screenshot(path='/tmp/babel-desk.jpg')
    p.click('#leafNext')
    p.wait_for_timeout(650)
    assert p.text_content('#leftFolio')=='3'
    assert p.text_content('#full')=='0'
    p.keyboard.press('ArrowLeft')
    assert p.text_content('#leftFolio')=='1'
    p.keyboard.press('ArrowRight')
    p.click('header a[href="#menu"]')
    p.click('#menu a[href="#library"]')
    p.wait_for_selector('#library:visible')
    assert p.text_content('#leftFolio')=='3'
    for width,height,cols in [(390,844,1),(820,700,1),(1024,768,2),(1440,900,2)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.wait_for_function("c=>+document.querySelector('#spread').dataset.columns===c",arg=cols)
        p.wait_for_timeout(200)
        assert p.evaluate('document.body.scrollWidth <= innerWidth')
        assert p.locator('#leafNext').bounding_box()['y']+p.locator('#leafNext').bounding_box()['height']<=height+1
        assert p.text_content('#leftFolio')!='1'
        p.keyboard.press('Home')
        if width==390:
            p.wait_for_timeout(650)
            p.screenshot(path='/tmp/babel-mobile.jpg')
            p.locator('#spread').evaluate("""s=>{
              for(const [type,clientX] of [['touchstart',280],['touchend',60]]){
                const touch=new Touch({identifier:1,target:s,clientX,clientY:120})
                s.dispatchEvent(new TouchEvent(type,{changedTouches:[touch]}))
              }
            }""")
            assert p.text_content('#leftFolio')=='2'
            p.keyboard.press('Home')
        seen=set()
        for turn in range(60):
            # Inspect actual laid out text fragments. Every line must be visible once.
            lines=p.evaluate("""()=>{
              const paper=document.querySelector('#paper'), box=paper.parentElement.getBoundingClientRect()
              const range=document.createRange()
              range.selectNodeContents(paper)
              return [...range.getClientRects()].map((r,i)=>[i,r]).filter(([i,r])=>r.width>1&&r.left>=box.left-1&&r.left<box.right-1)
                .map(([i,r])=>[i,r.right<=box.right+3 && r.bottom<=box.bottom+3 && r.top>=box.top-3])
            }""")
            assert lines and all(fits and i not in seen for i,fits in lines),(width,turn,lines)
            seen.update(i for i,_ in lines)
            if p.is_disabled('#leafNext'):break
            p.keyboard.press('ArrowRight')
        count=p.evaluate("""()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('#paper'));return [...r.getClientRects()].filter(x=>x.width>1).length}""")
        assert len(seen)==count,(len(seen),count)
        assert p.text_content('#full')=='0' and p.text_content('#paper')==original
        print(width,cols,'columns,',turn+1,'spreads,',count,'lines, no gaps or duplicate lines')
    p.click('#next')
    assert p.text_content('#leftFolio')=='1' and p.text_content('#full')=='1'
    p.click('header a[href="#search"]')
    p.fill('form textarea','Вечер 😂')
    p.click('#go')
    p.wait_for_selector('#library:visible')
    assert p.is_disabled('#leafNext') and p.text_content('#paper')=='Вечер 😂'.ljust(4096)
    p.go_back()
    p.wait_for_selector('#search:visible')
    assert p.input_value('form textarea')=='Вечер 😂'
    p.click('#search a[href="#preferences"]')
    p.wait_for_selector('#extra summary')
    p.select_option('#typeSize','large')
    p.uncheck('#autoPref')
    p.select_option('#storyPrefSelect','paragraph')
    p.select_option('#analysisPrefSelect','paragraph')
    assert not p.is_checked('#automatic') and p.input_value('#storyScope')=='paragraph'
    p.click('#extra summary')
    p.set_input_files('#gguf',dict(name='test.gguf',mimeType='application/octet-stream',buffer=b''))
    p.wait_for_selector('#modelError:not(:empty)')
    assert 'GGUF' in p.inner_text('#modelError')
    p.set_input_files('#gguf','site/assets/dpp-2505e7bc.gguf')
    p.wait_for_selector('#modelCurrent:visible')
    assert 'dpp-2505e7bc.gguf' in p.inner_text('#modelCurrent')
    p.click('#resetModel')
    p.wait_for_selector('#resetModel[aria-pressed=true]')
    p.reload(wait_until='domcontentloaded')
    p.wait_for_selector('#extra summary')
    assert p.input_value('#typeSize')=='large' and not p.is_checked('#autoPref')
    assert p.input_value('#analysisScope')=='paragraph' and not p.input_value('form textarea')
    assert p.evaluate("!JSON.stringify(localStorage).includes('Вечер')")
    p.set_viewport_size(dict(width=390,height=844))
    p.wait_for_timeout(600)
    assert p.evaluate('document.body.scrollWidth <= innerWidth')
    p.screenshot(path='/tmp/babel-prefs.jpg')
    p.click('header a[href="#library"]')
    p.wait_for_selector('#spread:visible')
    assert p.evaluate("parseFloat(getComputedStyle(document.querySelector('#paper')).fontSize)")>=23
    print('Reader preferences and file selection OK. Text not persisted.')
    assert not errors,errors
    browser.close()
