import {loadEdition,pack,width} from './order2.mjs'
const $=id=>document.getElementById(id)
const slider=document.querySelector('input')
const digits=String(1n<<32768n)
$('digits').textContent=digits
let timer
function draw(n){
  const exp=n*8*Math.log10(2)
  slider.value=n
  $('power').textContent=n
  $('mantissa').textContent=(10**(exp-Math.floor(exp))).toFixed(2).replace('.',',')
  $('exponent').textContent=Math.floor(exp)
  $('caption').textContent=n<34?'Меньше, чем атомов в наблюдаемой Вселенной':n===34?'Примерно в 76 раз больше, чем атомов в наблюдаемой Вселенной':'Атомов в наблюдаемой Вселенной около 10⁸⁰'
  $('sky').textContent=String(1n<<BigInt(8*n)).slice(0,2200)
}
function stop(){
  clearInterval(timer);timer=null
  $('play').textContent='▶ Продолжить'
}
function play(){
  $('play').textContent='Пауза'
  let n=+slider.value,wait=0
  if(n===4096)n=1
  timer=setInterval(()=>{
    if(wait-->0)return
    draw(n)
    if(n===34)wait=25
    if(n===4096){stop();$('play').textContent='↺ Повторить'}
    n=Math.min(4096,n<34?n+1:Math.ceil(n*1.065))
  },65)
}
$('play').onclick=()=>timer?stop():play()
slider.oninput=()=>{stop();draw(+slider.value)}
for(const b of document.querySelectorAll('[data-n]'))b.onclick=()=>{stop();draw(+b.dataset.n)}
if(matchMedia('(prefers-reduced-motion: reduce)').matches){stop();draw(4096)}
else{
  draw(34)
  const watch=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){watch.disconnect();slider.value=1;play()}
  })
  watch.observe(slider)
}
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting)entry.target.classList.add('show')
})
document.querySelectorAll('.timeline').forEach(t=>observer.observe(t))
const options=['КР','ОИ','ТМ']
const word=m=>options.map((pair,i)=>pair[(m>>i)&1]).join('')
const weight=m=>m.toString(2).replaceAll('0','').length
let mask=0,steps
function refresh(){
  $('word').replaceChildren()
  for(const [i,c] of [...word(mask)].entries()){
    const b=document.createElement('button')
    b.textContent=c
    b.className=mask&(1<<i)?'changed':''
    b.onclick=()=>{clearInterval(steps);mask^=1<<i;refresh()}
    $('word').append(b)
  }
  $('shelves').replaceChildren()
  let number=0
  for(let k=0;k<4;k++){
    const row=document.createElement('div')
    row.append(k+' '+['замен','замена','замены','замены'][k]+' ')
    for(let i=0;i<8;i++)if(weight(i)===k){
      const item=document.createElement('span')
      item.textContent=word(i)
      item.dataset.number=number
      if(i===mask){
        item.className='chosen'
        $('count').textContent='«'+word(mask)+'» · № '+number+' · всего 8 слов'
      }
      number++
      row.append(item)
    }
    $('shelves').append(row)
  }
}
$('again').onclick=()=>{
  clearInterval(steps);mask=0;refresh()
  steps=setInterval(()=>{mask=mask*2+1;refresh();if(mask===7)clearInterval(steps)},950)
}
refresh()

function choose(container,current){
  for(const button of container.children)button.setAttribute('aria-pressed',String(button===current))
}
const rowButtons=$('rowButtons')
function pickRow(k){
  choose(rowButtons,rowButtons.children[k])
  const sums=$('sums')
  sums.replaceChildren()
  let size=128n
  for(let i=0;i<=k;i++){
    const row=document.createElement('div')
    const n=document.createElement('span')
    n.textContent=size.toLocaleString('ru')
    row.append('Ряд '+i+(i===k?' · здесь':' · пропускаем'),n)
    sums.append(row)
    size=size*BigInt(width-i)/BigInt(i+1)
  }
  // With the ones at the far right the mask is first in lexicographic order.
  const bits=new Uint8Array(width)
  bits.fill(1,width-k)
  const rank=128n*pack(bits)
  $('rowStart').href='./#v2-'+rank
  $('rowStart').querySelector('output').textContent='№ '+rank.toLocaleString('ru')
}
for(const [i,b] of [...rowButtons.children].entries())b.onclick=()=>pickRow(i)
pickRow(2)

loadEdition().then(book=>{
  const examples=book.trace('На улице шёл сне',['г','ж','д','☕'])
  for(const sample of examples){
    const button=document.createElement('button')
    button.textContent=sample.char
    $('letterButtons').append(button)
    button.onclick=()=>{
      choose($('letterButtons'),button)
      $('ending').textContent=sample.char
      $('bitCells').replaceChildren()
      for(const bit of sample.bits){
        const cell=document.createElement('b')
        cell.textContent=bit
        if(bit==='1')cell.className='lit'
        $('bitCells').append(cell)
      }
      $('ones').textContent=sample.k
      $('marks').replaceChildren()
      for(let i=0;i<sample.k;i++){
        const mark=document.createElement('i')
        if(i>=examples[0].k)mark.className='extra'
        $('marks').append(mark)
      }
      $('demoRank').textContent=String(sample.rank)
      $('realPage').href='./#v2-'+sample.rank
      const extra=sample.k-examples[0].k
      $('verdict').textContent=extra?'У «снег» было '+examples[0].k+'. Теперь '+sample.k+'. Чем больше единиц, тем дальше страница.':
        'Модель угадала «г». Все восемь бит равны нулю. Выберите другой знак.'
    }
  }
  $('letterButtons').firstChild.click()
}).catch(error=>$('verdict').textContent=error.message)
