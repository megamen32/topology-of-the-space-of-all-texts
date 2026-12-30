const $=id=>document.getElementById(id)
const chars=text=>Array.from(text)
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function reveal(el){
  if(!reduced())el.animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],300)
}
export function examples(book,display,randomRank){
  let random,first
  const stack=$('letterStack')
  async function exhibit(){
    const response=await fetch(new URL('letters-demo.json',import.meta.url))
    if(!response.ok)throw Error('Не удалось открыть примеры.')
    // Fixed dpp-gpt measurements of the three excerpts, before right-padding.
    const samples=await response.json()
    const cards=samples.map(sample=>{
      const button=document.createElement('button')
      const line=document.createElement('span')
      line.className='stripText'
      line.textContent=sample.text
      button.append(line)
      button.title='Открыть в книге · dpp-gpt · '+sample.bits.toLocaleString('ru')+' бит'
      button.onclick=()=>display(book.find(sample.text).rank)
      return {button,bits:sample.bits}
    })
    let timer,manual=false
    function arrange(sorted){
      clearTimeout(timer)
      const focus=document.activeElement
      const old=cards.map(({button})=>button.isConnected?button.getBoundingClientRect().top:null)
      const order=sorted?[...cards].sort((a,b)=>a.bits-b.bits):cards
      stack.replaceChildren(...order.map(c=>c.button))
      $('sortLetters').setAttribute('aria-pressed',String(sorted))
      $('scatter').setAttribute('aria-pressed',String(!sorted))
      if(cards.some(c=>c.button===focus))focus.focus({preventScroll:true})
      const top=cards.map(({button})=>button.getBoundingClientRect().top)
      if(!reduced())cards.forEach(({button},i)=>{
        if(old[i]===null)return
        const dy=old[i]-top[i]
        if(!dy)return
        button.animate([
          {transform:'translateY('+dy+'px)'},
          {transform:'translate('+Math.sign(dy)*12+'%, '+dy*.5+'px) rotate('+Math.sign(dy)*5+'deg)'},
          {transform:'none'}
        ],{duration:880,easing:'cubic-bezier(.36,.02,.22,1)'})
      })
    }
    $('sortLetters').onclick=()=>{manual=true;arrange(true)}
    $('scatter').onclick=()=>{manual=true;arrange(false)}
    const auto=!reduced()&&!$('menu').hidden
    arrange(!auto)
    if(!auto)return
    await document.fonts.ready
    await Promise.allSettled($('editionDemo').getAnimations().map(animation=>animation.finished))
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    if(!manual)timer=setTimeout(()=>arrange(true),1850)
  }
  exhibit().catch(error=>stack.textContent=error.message)

  function excerpt(el,result,button){
    el.textContent=chars(result.text).slice(0,240).join('')
    const rank=String(result.rank)
    const count=rank.length
    const unit=new Intl.PluralRules('ru').select(count)
    $(button.id==='readRandom'?'randomDigits':'firstDigits').textContent=
      count.toLocaleString('ru')+' '+({one:'цифра',few:'цифры',many:'цифр'}[unit])+' в номере'
    button.textContent='Открыть № '+(rank.length>20?rank.slice(0,5)+'…'+rank.slice(-5):rank)+' →'
    button.onclick=()=>display(result.rank)
    reveal(el)
  }
  $('switch').onclick=()=>{
    random=book.open(randomRank())
    excerpt($('randomExcerpt'),random,$('readRandom'))
  }
  const early=rank=>{
    first=rank
    excerpt($('firstExcerpt'),book.open(BigInt(rank)),$('readFirst'))
  }
  $('nextExcerpt').onclick=()=>early((first+1)%100)

  let timer
  function preview(input){
    clearTimeout(timer)
    $('addressPreview').hidden=true
    $('previewRank').textContent=''
    if(!input||chars(input).length>4096)return
    timer=setTimeout(()=>{
      if($('search').hidden)return
      try{
        const result=book.find(input)
        $('previewRank').textContent=String(result.rank)
        $('addressPreview').hidden=false
        reveal($('previewRank'))
      }catch(error){$('searchError').textContent=error.message}
    },250)
  }
  function compare(){
    const phrase=$('phrase').value
    const out=$('outcome')
    out.replaceChildren()
    try{
      if(!phrase)throw Error('Введите фразу для сравнения.')
      const lines=[phrase,chars(phrase).reverse().join('')]
      const pair=lines.map(t=>book.find(t))
      for(const [i,result] of pair.entries()){
        const b=document.createElement('button')
        const text=document.createElement('span'),number=document.createElement('span')
        text.textContent=lines[i]
        const rank=String(result.rank)
        number.textContent='№ '+(rank.length>25?rank.slice(0,10)+'…'+rank.slice(-10):rank)+' ↗'
        b.append(text,number)
        b.onclick=()=>display(result.rank)
        const line=document.createElement('div')
        line.style.setProperty('--extent',100*result.k/Math.max(1,pair[0].k,pair[1].k)+'%')
        const note=document.createElement('span')
        note.textContent='Единиц в коде страницы — '+result.k
        out.append(b,note,line)
      }
      out.append(pair[0].rank===pair[1].rank?'Одинаковый текст. Номер один и тот же.':
        pair[0].rank<pair[1].rank?'Исходная фраза стоит раньше.':'Перевёрнутый текст стоит раньше. Здесь модель ошиблась.')
    }catch(error){out.textContent=error.message}
  }
  $('compare').onclick=compare
  $('counter').onclick=()=>{$('phrase').value='снег';compare()}
  $('phrase').oninput=()=>$('outcome').replaceChildren()
  function show(id){
    if(id==='idea'&&!random){$('switch').click();early(0)}
    if(id==='challenge')compare()
  }
  return {show,preview}
}
