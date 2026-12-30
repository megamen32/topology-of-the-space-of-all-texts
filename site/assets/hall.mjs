import {engine,limit} from './order.mjs'
const $=id=>document.getElementById(id)
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const status=document.querySelector('[role=status]'), input=document.querySelector('textarea')
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
let active=false
function glow(t){
  if(!active)return
  canvas.width=canvas.clientWidth
  canvas.height=canvas.clientHeight
  const w=canvas.width,h=canvas.height
  for(let i=1;i<76;i++){
    const x=(.48+((i*73)%97)/185+.018*Math.sin(i+t/3500))*w
    const y=h*(1-(i*.618+t/50000)%1)
    ctx.fillStyle='rgba(255,195,102,'+(.34+.29*Math.sin(i+t/1170))+')'
    ctx.beginPath();ctx.arc(x,y,i%3*.55+.45,0,7);ctx.fill()
  }
  requestAnimationFrame(glow)
}
const obs=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.target===canvas){
      active=entry.isIntersecting&&motion
      if(active)requestAnimationFrame(glow)
    }else if(entry.isIntersecting) entry.target.classList.add('show')
  }
})
obs.observe(canvas);obs.observe(document.querySelector('.scale'))
const fetchAsset=async file=>{
  const r=await fetch(new URL(file,import.meta.url))
  if(!r.ok)throw Error('Не удалось загрузить модель. Обновите страницу.')
  return file.endsWith('json')?r.json():r.arrayBuffer()
}
function randomRank(){
  const data=crypto.getRandomValues(new Uint8Array(4096))
  return BigInt('0x'+Array.from(data,x=>x.toString(16).padStart(2,'0')).join(''))
}
function run(book){
  let current,byText=true,sample=false
  const noise=book.open(randomRank()).text, first=book.open(0n).text
  $('noise').textContent=noise.slice(0,480)
  $('switch').onclick=()=>{
    sample=!sample
    $('sampleLabel').textContent=sample?'Начало библиотеки · № 0':'Случайная страница'
    $('switch').textContent=sample?'Вернуть шум ↺':'Показать начало библиотеки →'
    const target=Array.from(sample?first:noise).slice(0,450)
    const old=Array.from($('noise').textContent)
    const start=performance.now()
    const showing=sample
    const frame=now=>{
      if(showing!==sample)return
      const i=motion?Math.round((now-start)*.35):450
      $('noise').textContent=target.slice(0,i).concat(old.slice(i,450)).join('')
      if(i<450)requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  $('letters').textContent='Алфавит · пробел и перенос строки показаны как ␣ и ↵\n'+book.alphabet.join('').replace(' ','␣').replace('\n','↵')
  function display(rank,message='',result=book.open(rank)){
    if(current!==undefined && location.hash.startsWith('#v1-') && location.hash!=='#v1-'+rank)history.replaceState(null,'','#library')
    $('depth').value=result.k
    $('amount').textContent='Поправок · '+result.k
    current=rank
    const s=String(rank)
    $('number').textContent='№ '+(s.length>22?s.slice(0,9)+'…'+s.slice(-8):s)
    $('full').textContent=s
    $('paper').textContent=result.text
    $('paper').scrollTop=0
    $('prev').disabled=!rank
    $('next').disabled=rank===limit-1n
    $('score').textContent='Промахи · '+result.k+' / 4094   ·   Цифр в номере · '+s.length
    status.textContent=message||(rank<=100n?'Учебная страница Qwen3.5 · локальная копия':'Восстановлено из номера в браузере')
    return result
  }
  function parse(s){
    if(!/^\d{1,9865}$/.test(s))throw Error('Введите целый неотрицательный номер до 9865 цифр.')
    return BigInt(s)
  }
  function mode(text){
    byText=text
    $('byText').ariaPressed=String(text);$('byRank').ariaPressed=String(!text)
    input.value=''
    input.placeholder=text?'Напишите фразу, которую ещё никто не произносил…':'Введите номер, например 32'
    input.inputMode=text?'text':'numeric'
    $('go').textContent=text?'Найти страницу →':'Открыть →'
    input.oninput()
  }
  input.oninput=()=>{$('hint').textContent=byText?[...input.value].length+' / 4096 · дополним справа пробелами':'От 0 до 2³²⁷⁶⁸ − 1'}
  $('byText').onclick=()=>mode(true)
  $('byRank').onclick=()=>mode(false)
  mode(true)
  document.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    try{
      if(byText){
        if(!input.value)throw Error('Введите текст для поиска.')
        const found=book.find(input.value)
        if(display(found.rank).text!==found.text)throw Error('Номер не прошёл обратную проверку')
        status.textContent='Нашли и восстановили по номеру · совпали все 4096 знаков с учётом пробелов.'
      }else display(parse(input.value.trim()))
    }catch(error){status.textContent=error.message}
  }
  function changeLayer(k){
    const result=book.layer(k,Number(current&65535n))
    display(result.rank,'Пример из выбранного ряда. Ключ сохранён, места поправок заданы заранее.',result)
  }
  $('depth').onchange=()=>changeLayer(+$('depth').value)
  $('depth').oninput=()=>$('amount').textContent='Поправок · '+$('depth').value
  for(const button of document.querySelectorAll('[data-k]'))button.onclick=()=>changeLayer(+button.dataset.k)
  function compare(){
    const phrase=$('phrase').value
    const out=$('outcome')
    out.replaceChildren()
    try{
      if(!phrase)throw Error('Введите фразу для сравнения.')
      const pair=[phrase,[...phrase].reverse().join('')].map(t=>book.find(t))
      for(const [i,result] of pair.entries()){
        const b=document.createElement('button')
        b.textContent=(i?'Задом наперёд':'Исходный текст')+' · промахов '+result.k+' ↗'
        b.onclick=()=>{display(result.rank);$('paper').scrollIntoView({block:'center'})}
        const line=document.createElement('div')
        line.style.setProperty('--extent',100*result.k/Math.max(1,pair[0].k,pair[1].k)+'%')
        out.append(b,line)
      }
      out.append(pair[0].k===pair[1].k?'Поровну. Номер решают сами поправки, их позиции и ключ.':
        pair[0].k<pair[1].k?'Исходная фраза стоит раньше.':'Перевёртыш оказался раньше. Предсказуемость подвела.')
    }catch(error){out.textContent=error.message}
  }
  $('compare').onclick=compare
  $('counter').onclick=()=>{$('phrase').value='Завтра я стану морем.';compare()}
  $('prev').onclick=()=>display(current-1n)
  $('next').onclick=()=>display(current+1n)
  $('random').onclick=()=>display(randomRank())
  $('early').onclick=()=>display(BigInt(Math.floor(Math.random()*101)))
  async function copy(value){
    try{await navigator.clipboard.writeText(value);status.textContent='Скопировано в буфер обмена'}
    catch{window.prompt('Скопируйте вручную',value)}
  }
  $('copy').onclick=()=>copy(String(current))
  $('share').onclick=()=>copy(location.origin+location.pathname+'#v1-'+current)
  $('save').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([$('paper').textContent],{type:'text/plain;charset=utf-8'}))
    a.download='babel-'+String(current).slice(0,18)+'.txt';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  function linked(){
    if(location.hash==='#challenge')$('challenge').open=true
    if(!location.hash.startsWith('#v1-'))return
    try{display(parse(location.hash.slice(4)))}catch(e){status.textContent=e.message}
    $('library').scrollIntoView({behavior:'instant'})
  }
  if(!location.hash.startsWith('#v1-'))display(32n)
  linked()
  addEventListener('hashchange',linked)
}
document.querySelector('form').onsubmit=e=>e.preventDefault()
Promise.all(['predict.wasm','edition.bin','letters.json'].map(fetchAsset))
  .then(files=>engine(...files)).then(run).catch(e=>status.textContent=e.message)
