"""Reproduce the three dpp-gpt measurements shown on the front page."""
from playwright.sync_api import sync_playwright
import json
import sys
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page()
    page.goto(sys.argv[1]+'#neural',wait_until='domcontentloaded')
    page.wait_for_selector('#neural:visible')
    result=page.evaluate("""async()=>{
      const {withModel,measure}=await import('./assets/neural.mjs')
      const original='Я прочитал письмо, которое ещё не написал.'
      const words='Я написал ещё письмо, прочитал которое не.'
      let seed=127
      const letters=Array.from(original)
      for(let i=letters.length-1;i>0;i--){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0
        const j=seed%(i+1)
        ;[letters[i],letters[j]]=[letters[j],letters[i]]
      }
      return withModel(new AbortController().signal,()=>{},async model=>{
        const data=[]
        for(const text of [letters.join(''),words,original]){
          const {bits,count}=await measure(model,text)
          data.push({text,bits:Number(bits.toFixed(2)),count})
        }
        return data
      })
    }""")
    assert len({''.join(sorted(row['text'])) for row in result})==1
    print(json.dumps(result,ensure_ascii=False,indent=2))
    browser.close()
