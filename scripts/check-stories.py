"""Real model in a cold browser. Searches and local completions must stay private."""
import re
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    p = browser.new_page(viewport=dict(width=1440, height=920), reduced_motion='reduce')
    errors, requests = [], []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('request', lambda r: requests.append(r.url) if '/api/pages/' in r.url else None)
    p.goto(base+'#search', wait_until='domcontentloaded')
    p.wait_for_selector('#search:visible')
    assert p.input_value('#storyScope') == p.input_value('#analysisScope') == 'page'
    prefix = 'Вечером я забыл закрыть окно.\n\nУтром я увидел'
    editor = 'form textarea'
    p.fill(editor, prefix)
    p.wait_for_selector('#draft:not(:empty)', timeout=115000)
    requests.clear()
    p.wait_for_selector('#choices>div:nth-child(2)', timeout=110000)
    p.wait_for_selector('#cancelStory',state='hidden', timeout=90000)
    options = p.locator('#choices p span:last-child').all_text_contents()
    assert 2 <= len(set(options)) == len(options) <= 3 and all(s.strip() for s in options)
    whole = int(re.search(r'в контексте (\d+)', p.inner_text('#storyStatus'))[1])
    print('Page context', whole, 'tokens, choices', [s[:45] for s in options], flush=True)
    for width in [1440, 390]:
        p.set_viewport_size(dict(width=width, height=844))
        assert p.evaluate('document.body.scrollWidth <= innerWidth')
    root = '#trail button:first-child'
    p.click('#choices>div:nth-child(2) .branch')
    assert p.text_content('#selectedPath') == prefix+options[1]
    p.wait_for_selector('#choices>div',timeout=85000)
    child = p.text_content('#choices p span:last-child')
    p.click(root)
    assert p.locator('#choices p span:last-child').all_text_contents() == options
    p.click('#choices>div:first-child .branch')
    p.wait_for_selector('#choices>div',timeout=85000)
    sibling = p.text_content('#choices p span:last-child')
    p.click(root)
    p.click('#choices>div:nth-child(2) .branch')
    assert p.is_hidden('#cancelStory') and p.text_content('#choices p span:last-child') == child
    assert p.evaluate('document.body.scrollWidth <= innerWidth')
    p.click('#choices>div:first-child .openStory')
    expected = (prefix+options[1]+child).ljust(4096)
    assert p.text_content('#paper') == expected
    print('Two separate branches restored without inference. Nested continuation verified.',flush=True)
    number = p.text_content('#full')
    p.click('#next')
    p.goto(base+'#v2-'+number)
    p.wait_for_function('t=>document.querySelector("#paper").textContent===t', arg=expected)
    assert p.input_value(editor) == prefix
    p.click('header a[href="#search"]')
    p.click(root)
    p.select_option('#storyScope', 'paragraph')
    p.wait_for_function("document.querySelector('#storyStatus').textContent.includes('в контексте')")
    last = int(re.search(r'в контексте (\d+)', p.inner_text('#storyStatus'))[1])
    assert 0 < last < whole
    print('Last paragraph',last,'tokens. Share restored',len(expected),'characters.',flush=True)
    p.fill(editor, 'Ввод 🪐')
    assert p.is_disabled('#suggest') and p.is_hidden('#cancelStory')
    p.wait_for_timeout(1400)
    assert p.locator('#choices>div').count() == 0
    p.uncheck('#automatic')
    near_end = 'а'*3870+'\n\nУтром я увидел'
    p.fill(editor,near_end)
    p.click('#suggest')
    p.wait_for_selector('#choices>div',timeout=55000)
    fill = '#choices>div:first-child .fill'
    partial=near_end+p.text_content('#choices p span:last-child')
    if p.is_visible(fill):
        p.click(fill)
        p.wait_for_function("document.querySelector('#storyStatus').textContent.includes('Готово')",timeout=85000)
    else:
        p.click('#choices>div:first-child .openStory')
    complete = p.text_content('#paper')
    from_tree = p.text_content('#selectedPath') + p.text_content('#choices p span:last-child')
    assert complete.startswith(partial) and (complete==from_tree or complete==partial)
    assert len(complete) == 4096 and p.text_content('#paper') == complete
    assert not requests, requests
    print('Filled through character 4096. No shared cache request.',flush=True)
    p.click('header a[href="#search"]')
    p.click('#byRank')
    assert p.is_hidden('#stories')
    p.click('#search a[href="#neural"]')
    p.fill('#neuralText','Я ушёл.\n\nОн остался.')
    scores = []
    for mode in ['page','paragraph']:
        p.select_option('#analysisScope',mode)
        p.click('#evaluate')
        p.wait_for_selector('#evaluate:enabled',timeout=45000)
        score = p.inner_text('#progress')
        print(score,flush=True)
        assert 'обратном' in score
        scores.append(score.splitlines()[1])
    assert scores[0] != scores[1] and not errors, errors
    browser.close()
