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
  $('caption').textContent=n<34?'Пока меньше числа атомов':n===34?'Больше атомов примерно в 76 раз':'Превышение в порядках · '+(Math.floor(exp)-80)
  $('sky').textContent=digits.slice(0,Math.min(2200,Math.floor(exp)+1))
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
else play()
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
  for(let k=0;k<4;k++){
    const row=document.createElement('div')
    for(let i=0;i<8;i++)if(weight(i)===k){
      const item=document.createElement('span')
      item.textContent=word(i)
      if(i===mask)item.className='chosen'
      row.append(item)
    }
    $('shelves').append(row)
  }
  $('count').textContent='Поправок · '+weight(mask)
}
$('again').onclick=()=>{
  clearInterval(steps);mask=0;refresh()
  steps=setInterval(()=>{mask=mask*2+1;refresh();if(mask===7)clearInterval(steps)},950)
}
refresh()
