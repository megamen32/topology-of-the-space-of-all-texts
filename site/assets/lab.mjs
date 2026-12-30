import {estimate,targets,year,objects,rateFor,position,speed} from './limits.mjs'
import {illustration} from './objects.mjs'
const $=id=>document.getElementById(id)
const log=Math.log10
const fixed=n=>Number(n.toPrecision(3)).toLocaleString('ru',{maximumSignificantDigits:3})
function fmt(logValue){
  let k=Math.floor(logValue+1e-10)
  let m=Number((10**(logValue-k)).toPrecision(3))
  if(m>=10){m=1;k++}
  if(k>=-2&&k<=5)return fixed(10**logValue)
  return (m===1?'':fixed(m)+' × ')+'10<sup>'+String(k).replace('-','−')+'</sup>'
}
function distance(d){
  if(d>=-11&&d< -6)return fmt(d+9)+' нм'
  if(d>=-6&&d< -3)return fmt(d+6)+' мкм'
  if(d>=-3&&d<0)return fmt(d+2)+' см'
  if(d>=3&&d<15)return fmt(d-3)+' км'
  if(d>=15&&d<27)return fmt(d-log(9.4607304725808e15))+' св. лет'
  return fmt(d)+' м'
}
function duration(t){
  if(t<year-1e-8)return fmt(t)+' с'
  if(Math.abs(t-year)<1e-8)return '1 год'
  if(Math.abs(t-targets.age)<1e-8)return '13,8 млрд лет'
  return fmt(t-year)+' лет'
}
const sizeLog=objects.map(obj=>log(obj.d))
function scalePosition(d){
  if(d<=sizeLog[0])return 0
  const i=sizeLog.findIndex(v=>d<=v)
  if(i<0)return 100
  return (i-1+(d-sizeLog[i-1])/(sizeLog[i]-sizeLog[i-1]))/(objects.length-1)*100
}
function makeGrid(){
  const canvas=$('squares'),ctx=canvas.getContext('2d')
  let current=0,target=0,frame
  function paint(value){
    const cols=matchMedia('(max-width:680px)').matches?64:128
    const w=canvas.width/cols,h=canvas.height*cols/4096
    const r=Math.min(w,h)*.36
    ctx.clearRect(0,0,canvas.width,canvas.height)
    for(let i=0;i<4096;i++){
      const x=(i%cols+.5)*w,y=(Math.floor(i/cols)+.5)*h
      ctx.fillStyle=i<value?'#ffc070':'#354953'
      ctx.fillRect(x-r,y-r,2*r,2*r)
    }
  }
  new ResizeObserver(()=>{
    const dpr=Math.min(devicePixelRatio,2)
    canvas.width=Math.round(canvas.clientWidth*dpr)
    canvas.height=Math.round(canvas.clientHeight*dpr)
    paint(current)
  }).observe(canvas)
  return count=>{
    if(count===target)return
    target=count
    cancelAnimationFrame(frame)
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){
      current=count;paint(count);return
    }
    const before=current,start=performance.now()
    function advance(now){
      const t=Math.max(0,Math.min(1,(now-start)/440))
      current=Math.round(before+(count-before)*(1-(1-t)**3))
      paint(current)
      if(t<1)frame=requestAnimationFrame(advance)
    }
    frame=requestAnimationFrame(advance)
  }
}
const periods={second:'За секунду',year:'За год',age:'За возраст Вселенной',holes:'За 10<sup>100</sup> лет'}
export function lab(){
  let rate=6,key='age'
  const sliders=[...document.querySelectorAll('.ops')],machine=$('benchmarks'),cells=makeGrid()
  const deadlines=[...document.querySelectorAll('[data-time]')]
  for(const obj of objects){
    const button=document.createElement('button')
    button.dataset.size=obj.id
    button.title='Диаметр · '+obj.label
    button.innerHTML=illustration(obj.id)+obj.name
    button.onclick=()=>update(rateFor(obj))
    machine.append(button)
  }
  function update(f){
    rate=Math.max(0,Math.min(speed(100),f))
    const result=estimate(4096,rate,targets[key])
    const {seconds,diameter:d,volume,fit,needed,impossible}=result
    const exact=objects.findIndex((o,i)=>Math.abs(sizeLog[i]-d)<1e-8)
    const rateText=rate===6?'1 000 000':fmt(rate)
    for(const id of ['rate','machineRate'])$(id).innerHTML=rateText
    for(const slider of sliders){
      slider.value=position(rate)
      slider.setAttribute('aria-valuetext',rateText.replace('<sup>',' в степени ').replace('</sup>','')+' операций в секунду')
    }
    for(const id of ['duration','machineTime'])$(id).innerHTML=duration(seconds)
    for(const button of deadlines)button.setAttribute('aria-pressed',String(button.dataset.time===key))
    $('finish').innerHTML='Успеть '+periods[key].replace('За','за')
    $('budget').textContent=fit+' из 4096'
    $('capacity').innerHTML=periods[key]
    $('horizon').innerHTML=key==='age'?'13,8 млрд лет':key==='holes'?'Эпоха чёрных дыр':'256 вариантов на знак'
    $('causality').hidden=!impossible
    $('causality').textContent='Такую скорость можно подставить в формулу, но собрать ответ за это время невозможно. Даже свет не успеет дойти от края компьютера до центра.'
    cells(fit)
    for(const [i,b] of [...machine.children].entries())b.setAttribute('aria-pressed',String(i===exact))
    $('sizeTrack').style.setProperty('--point',scalePosition(d)+'%')
    $('diameter').innerHTML=distance(d)
    $('volume').innerHTML=fmt(volume)+' м³'
    const note=$('sizeNote')
    note.classList.toggle('impossible',impossible)
    if(impossible){
      note.innerHTML='По объёму это '+fmt(3*(d-sizeLog.at(-1)))+' шаров диаметром с галактику. Чтобы свет успел дойти до центра, диаметр должен быть не больше '+distance(seconds+log(2*299792458))+'. Условия несовместимы.'
    }else if(exact>=0){
      const fitAge=estimate(4096,rate,targets.age).fit
      const unit=fitAge%10>=2&&fitAge%10<=4?'знака':'знаков'
      note.innerHTML='При диаметре '+objects[exact].label+' за возраст Вселенной хватит времени на все тексты длиной '+fitAge+' '+unit+'.'
    }else{
      const nearest=sizeLog.reduce((best,value,i)=>Math.abs(value-d)<Math.abs(sizeLog[best]-d)?i:best,0)
      const delta=d-sizeLog[nearest]
      const object=['атом','яблоко','город','Луну','Землю','Солнце','галактику'][nearest]
      const factor=fmt(Math.abs(3*delta))
      note.innerHTML='Шар диаметром с '+object+' занял бы в '+factor+' раз '+(delta<0?'больше':'меньше')+' места.'
    }
    const units={energy:' Дж',gravity:' м',power:' Вт',heat:' м',transit:' с'}
    const labels={energy:'Энергия ≥ ',gravity:'Диаметр > ',power:'Мощность ≥ ',heat:'Диаметр ≥ ',transit:'Время связи ≥ '}
    for(const id of Object.keys(units))$(id==='power'?'thermalPower':id).innerHTML=labels[id]+fmt(result[id])+units[id]
    $('finish').onclick=()=>update(needed)
  }
  for(const b of deadlines)b.onclick=()=>{key=b.dataset.time;update(rate)}
  for(const id of ['million','resetMachine'])$(id).onclick=()=>update(6)
  $('ageMachine').onclick=()=>{key='age';update(estimate(4096,rate,targets.age).needed)}
  for(const slider of sliders){
    slider.oninput=()=>update(speed(+slider.value))
    slider.onkeydown=e=>{
      if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return
      e.preventDefault()
      update(rate+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1))
    }
  }
  update(rate)
}
