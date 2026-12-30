import {reader} from './book.mjs'
import {suggestions} from './suggestions.mjs'
import {publicPage,warm} from './pool.mjs'
import './preload.mjs'
import {engine,limit} from './order2.mjs'
const $=id=>document.getElementById(id)
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const status=$('notice'), input=document.querySelector('textarea')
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
function preferences(){
  const storageKey='babel-reader-options'
  const controls=['typeSize','automatic','storyScope','analysisScope'].map($)
  function save(){
    const values={}
    for(const c of controls)values[c.id]=c.type==='checkbox'?c.checked:c.value
    try{localStorage.setItem(storageKey,JSON.stringify(values))}catch{}
  }
  let saved={}
  try{saved=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
  for(const c of controls){
    const value=saved[c.id]
    if(c.type==='checkbox'){
      if(typeof value==='boolean')c.checked=value
    }else if([...c.options].some(o=>o.value===value))c.value=value
    c.addEventListener('change',save)
  }
  for(const [id,target] of [['automatic','autoPref'],['storyScope','storyPref'],['analysisScope','analysisPref']]){
    const source=$(id),toggle=id==='automatic'
    const mirror=toggle?$(target):source.cloneNode(true)
    if(!toggle){
      mirror.id=target+'Select'
      $(target).replaceChildren(mirror)
    }
    const field=toggle?'checked':'value'
    const sync=()=>{mirror[field]=source[field];mirror.disabled=source.disabled}
    sync()
    source.addEventListener('change',sync)
    new MutationObserver(sync).observe(source,{attributes:true,attributeFilter:['disabled']})
    mirror.onchange=()=>{
      source[field]=mirror[field]
      source.dispatchEvent(new Event('change'))
    }
  }
  const size=()=>document.body.dataset.size=$('typeSize').value
  $('typeSize').onchange=size
  size()
  const file=$('gguf')
  function selected(){
    const name=file.files[0]?.name||'dpp-gpt V2.25 Base'
    for(const label of document.querySelectorAll('[data-model]'))label.textContent=name
    $('weights').hidden=!!file.files.length
    $('customModel').textContent=file.files.length?name:''
  }
  file.addEventListener('change',selected)
  $('resetModel').onclick=()=>{file.value='';selected()}
  selected()
}
preferences()
function run(book){
  const pages=reader(),dialog=$('settings')
  let shared=false,current,byText=true,sample=false
  const noise=Array.from(crypto.getRandomValues(new Uint8Array(480)),x=>book.alphabet[x]).join(''), first=book.open(0n).text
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
  function browse(rank){
    const result=publicPage(book,rank)
    display(rank,result.cached?'Открыто из общего кеша · Вавилон II':'',result)
    shared=true
    warm(rank)
  }
  function display(rank,message='',result=book.open(rank)){
    shared=false
    if(current!==undefined){
      stories.stop()
      if(dialog.open)dialog.close()
      if($('library').hidden){
        history.pushState(null,'','#library')
        show('library')
      }
    }
    if(current!==undefined && location.hash.startsWith('#v2-') && location.hash!=='#v2-'+rank)history.replaceState(null,'','#library')
    $('depth').value=result.k
    $('amount').textContent='Штраф · '+result.k
    current=rank
    const s=String(rank)
    $('number').classList.toggle('long',s.length>9)
    $('number').textContent='№ '+(s.length>22?s.slice(0,9)+'…'+s.slice(-8):s)
    $('full').textContent=s
    pages.load(result.text)
    $('prev').disabled=!rank
    $('next').disabled=rank===limit-1n
    $('score').textContent='Штраф · '+result.k+' / 32 761   ·   Цифр в номере · '+s.length
    if(result.neural)$('score').textContent+=' · dpp-gpt · '+result.neural.toLocaleString('ru')+' бит'
    status.textContent=message||'Номер восстановлен локально · Вавилон II'
    return result
  }
  function parse(s){
    if(!/^\d{1,9865}$/.test(s))throw Error('Введите целый неотрицательный номер до 9865 цифр.')
    return BigInt(s)
  }
  function locate(text){
    try{
      if(!text)throw Error('Введите текст для поиска.')
      const found=book.find(text)
      if(display(found.rank).text!==found.text)throw Error('Номер не прошёл обратную проверку')
      status.textContent='Нашли и восстановили по номеру · совпали все 4096 знаков с учётом пробелов.'
    }catch(error){$('searchError').textContent=error.message}
  }
  const stories=suggestions(input,book,locate)
  function mode(text){
    if(!$('search').hidden&&motion)input.animate([{opacity:.15,transform:'translateX(10px)'},{opacity:1,transform:'none'}],230)
    byText=text
    $('stories').hidden=!text
    $('byText').ariaPressed=String(text);$('byRank').ariaPressed=String(!text)
    input.value=''
    input.placeholder=text?'Напишите фразу, которую ещё никто не произносил…':'Введите номер, например 32'
    input.inputMode=text?'text':'numeric'
    $('go').textContent=text?'Найти как есть →':'Открыть →'
    input.oninput()
  }
  input.oninput=()=>{
    $('searchError').textContent=''
    stories.change()
    $('hint').textContent=byText?[...input.value].length+' / 4096 · дополним справа пробелами':'От 0 до 2³²⁷⁶⁸ − 1'
  }
  $('byText').onclick=()=>mode(true)
  $('byRank').onclick=()=>mode(false)
  mode(true)
  document.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    stories.stop()
    try{
      if(byText)locate(input.value)
      else browse(parse(input.value.trim()))
    }catch(error){$('searchError').textContent=error.message}
  }
  function changeLayer(k){
    const result=book.layer(k,Number(current&127n))
    display(result.rank,'Одна из страниц с выбранным штрафом. Расчёт ведётся заново по мере чтения.',result)
  }
  $('depth').onchange=()=>changeLayer(+$('depth').value)
  $('depth').oninput=()=>$('amount').textContent='Штраф · '+$('depth').value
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
        b.textContent=(i?'Задом наперёд':'Исходный текст')+' · штраф '+result.k+' ↗'
        b.onclick=()=>display(result.rank)
        const line=document.createElement('div')
        line.style.setProperty('--extent',100*result.k/Math.max(1,pair[0].k,pair[1].k)+'%')
        out.append(b,line)
      }
      out.append(pair[0].k===pair[1].k?'Поровну. Порядок определяют позиции единиц в коде и номер ветви.':
        pair[0].k<pair[1].k?'Исходная фраза стоит раньше.':'Перевёртыш оказался раньше. Предсказуемость подвела.')
    }catch(error){out.textContent=error.message}
  }
  $('compare').onclick=compare
  $('counter').onclick=()=>{$('phrase').value='снег';compare()}
  $('prev').onclick=()=>(shared?browse:display)(current-1n)
  $('next').onclick=()=>(shared?browse:display)(current+1n)
  $('random').onclick=()=>display(randomRank())
  $('early').onclick=()=>browse(BigInt(Math.floor(Math.random()*100)))
  async function copy(value){
    try{await navigator.clipboard.writeText(value);$('receipt').textContent='Скопировано в буфер обмена'}
    catch{window.prompt('Скопируйте вручную',value)}
  }
  $('copy').onclick=()=>copy(String(current))
  $('share').onclick=()=>copy(location.origin+location.pathname+'#v2-'+current)
  $('save').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([$('paper').textContent],{type:'text/plain;charset=utf-8'}))
    a.download='babel-'+String(current).slice(0,18)+'.txt';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  function list(){
    if($('openings').childElementCount)return
    for(let i=0;i<100;i++){
      const button=document.createElement('button')
      button.textContent='№ '+i+'  ·  '+book.open(BigInt(i)).text.slice(0,62)+'…'
      button.onclick=()=>browse(BigInt(i))
      $('openings').append(button)
    }
  }
  $('options').onclick=()=>{
    $('receipt').textContent=''
    dialog.showModal()
  }
  $('closeOptions').onclick=()=>dialog.close()
  dialog.onclick=e=>{
    if(e.target!==dialog)return
    const box=dialog.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
  }
  const screens=[...document.querySelectorAll('[data-screen]')]
  function show(id){
    if(dialog.open)dialog.close()
    if(id!=='search')stories.stop()
    const screen=screens.find(el=>el.id===id)||$('menu')
    document.body.dataset.view=screen.id
    for(const el of screens)el.hidden=el!==screen
    if(screen.id==='hundred')list()
    if(screen.id==='library')pages.layout()
    document.title=screen.id==='menu'?'Вавилон · Библиотека всех текстов':
      (screen.querySelector('h2')?.textContent||'Читальный зал')+' · Вавилон'
    window.scrollTo({top:0,behavior:'instant'})
    screen.tabIndex=-1
    screen.focus({preventScroll:true})
  }
  function linked(){
    const route=location.hash.slice(1)
    if(!route.startsWith('v2-'))return show(route)
    show('library')
    try{
      const rank=parse(route.slice(3))
      if(rank!==current)display(rank)
      shared=false
    }catch(e){status.textContent=e.message}
  }
  if(!location.hash.startsWith('#v2-'))browse(0n)
  linked()
  if(current===undefined)display(0n,status.textContent)
  document.body.classList.remove('opening')
  addEventListener('hashchange',()=>{
    if(motion&&document.startViewTransition){
      // Resizing during a transition cancels its snapshot, not navigation.
      const transition=document.startViewTransition(linked)
      transition.ready.catch(()=>{})
    }
    else linked()
  })
}
document.querySelector('form').onsubmit=e=>e.preventDefault()
Promise.all(['language.wasm','language.bin','letters.json','neural-order.json'].map(fetchAsset))
  .then(files=>engine(...files)).then(run).catch(e=>{
    document.body.classList.remove('opening')
    const error=document.createElement('p')
    error.role='alert'
    error.textContent=e.message
    document.querySelector('header').after(error)
  })
async function evaluate(page){
  $('progress').textContent='Подготовка расчёта…'
  $('evaluate').disabled=$('analyzePage').disabled=true
  try{
    const {analyze}=await import('./neural.mjs')
    const text=page?$('paper').textContent:$('neuralText').value
    await analyze(text,page?$('number').textContent:'')
  }catch(e){$('progress').textContent=e.message}
  finally{$('evaluate').disabled=$('analyzePage').disabled=false}
}
$('evaluate').onclick=()=>evaluate(false)
$('analyzePage').onclick=()=>evaluate(true)
