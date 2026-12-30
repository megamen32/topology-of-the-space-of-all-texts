"""Public examples must use real edition addresses and preserve the reader's input."""
import sys
from playwright.sync_api import sync_playwright

base=sys.argv[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('**/*.gguf',lambda route:route.abort())
    p.goto(base,wait_until='domcontentloaded')
    p.wait_for_function("document.querySelector('#number').textContent")
    assert p.is_visible('#editionDemo') and 'всю библиотеку' in p.inner_text('.thesis')
    for w,h in [(1440,900),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.goto(base+'#menu')
        p.wait_for_selector('#letterStack button')
        p.evaluate('document.fonts.ready')
        p.click('#scatter')
        before=p.locator('#letterStack .stripText').all_text_contents()
        assert len(before)==3 and len({''.join(sorted(t)) for t in before})==1
        p.click('#sortLetters')
        after=p.locator('#letterStack .stripText').all_text_contents()
        assert after==before[::-1] and after[0]=='Я прочитал письмо, которое ещё не написал.'
        p.screenshot(path=f'/tmp/example-menu-{w}.jpg')
        assert p.evaluate('document.body.scrollWidth <= innerWidth')
        for i,text in enumerate(after):
            p.locator('#letterStack button').nth(i).click()
            assert p.text_content('#paper')==text.ljust(4096)
            p.click('header .brand')
            p.wait_for_selector('#menu:visible')
        p.click('#menu a[href="#search"]')
        p.uncheck('#automatic')
        p.fill('form textarea','На улице шёл снег 😂')
        p.wait_for_selector('#previewRank:not(:empty)')
        rank=p.text_content('#previewRank')
        p.click('#go')
        assert p.text_content('#full')==rank
        p.goto(base+'#idea')
        p.wait_for_selector('#randomExcerpt:not(:empty)')
        p.screenshot(path=f'/tmp/example-idea-{w}.jpg')
        assert p.evaluate('document.body.scrollWidth <= innerWidth')
        p.click('#readRandom')
        assert p.text_content('#paper').startswith(p.text_content('#randomExcerpt'))
        p.goto(base+'algorithm.html',wait_until='domcontentloaded')
        p.wait_for_selector('#letterButtons button')
        assert p.text_content('#bitCells')=='00000000'
        p.click('#letterButtons button:last-child')
        assert p.text_content('#bitCells')=='01111011'
        p.screenshot(path=f'/tmp/example-math-{w}.jpg')
        assert p.evaluate('document.body.scrollWidth <= innerWidth')
        p.click('#rowButtons button:nth-child(2)')
        assert p.get_attribute('#rowStart','href')=='./#v2-128'
        p.click('#rowButtons button:nth-child(3)')
        assert p.get_attribute('#rowStart','href')=='./#v2-'+str(128*(1+32761))
        p.click('#realPage')
        p.wait_for_selector('#spread:visible')
        assert p.text_content('#paper').rstrip()=='На улице шёл сне☕'
        print(w,'LLM ordering, preview, noise, code and exact recovery verified')
    assert not errors,errors
    browser.close()
