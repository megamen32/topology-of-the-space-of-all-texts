// Fixed textures. Only the two display diameters change during playback.
function globe(canvas,amber){
  let seed=amber?127:31
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const c=canvas.getContext('2d')
  canvas.width=canvas.height=540
  c.translate(270,270)
  const tau=Math.PI*2
  const tint=amber?'255,176,77':'91,201,255'
  const light=amber?'255,236,177':'199,247,255'
  const color=(rgb,opacity)=>'rgba('+rgb+','+opacity+')'
  function circle(x,y,r,fill){
    c.fillStyle=fill
    c.beginPath()
    c.arc(x,y,r,0,tau)
    c.fill()
  }
  function mist(x,y,r,rgb,a){
    const glow=c.createRadialGradient(x,y,0,x,y,r)
    glow.addColorStop(0,color(rgb,a))
    glow.addColorStop(1,color(rgb,0))
    circle(x,y,r,glow)
  }
  const shade=c.createRadialGradient(-82,-103,10,0,0,269)
  const colors=amber?['#a26225','#512407','#211409','#7d390a','#ffb956']:
    ['#306999','#123053','#061325','#105985','#71daff']
  ;[0,.43,.83,.975,1].forEach((stop,i)=>shade.addColorStop(stop,colors[i]))
  circle(0,0,269,shade)
  c.clip()
  c.globalCompositeOperation='lighter'
  // Filaments and individual glints give the blue sphere a star field.
  for(let i=0;i<320;i++){
    const x=rand()*540-270,y=rand()*540-270
    const band=Math.exp(-(((y+.52*x-27*Math.sin(x/70))/82)**2))
    mist(x,y,rand()*60+8,tint,(.025+.075*band)*rand())
  }
  for(let i=0;i<5600;i++){
    const x=rand()*540-270,y=rand()*540-270
    const band=Math.abs(y+.51*x-28*Math.sin(x/70))<42
    const r=rand()**6*(amber?1.1:1.75)+.35
    circle(x,y,r,color(rand()<.4?tint:light,rand()*(band?.85:.52)))
    if(r>1.82&&rand()<.35){
      mist(x,y,r*6,tint,.48)
      c.fillStyle=color(light,.85)
      c.fillRect(x-7,y-.45,14,.9)
      c.fillRect(x-.45,y-7,.9,14)
    }
  }
  if(amber){
    const alphabet=Array.from('ВавилоняпрочиталписьмокотороеещёненаписалАБВГДЖЗЯ')
    c.textAlign='center'
    c.textBaseline='middle'
    // Project rings of type onto the visible hemisphere.
    for(let i=-11;i<=11;i++){
      const lat=i*.13, r=260*Math.cos(lat)
      for(let j=-15;j<=15;j++){
        const lon=j*.101+(i%2)*.045, z=Math.cos(lon)*Math.cos(lat)
        c.save()
        c.rotate(-.27)
        c.translate(r*Math.sin(lon),260*Math.sin(lat)+z*33)
        c.transform(Math.cos(lon),-Math.sin(lon)*.13,0,Math.cos(lat),0,0)
        c.font=(21+rand()*12)+'px Georgia,serif'
        c.fillStyle=color(light,.16+rand()*.63)
        c.fillText(alphabet[Math.floor(rand()*alphabet.length)],0,0)
        c.restore()
      }
    }
  }
  mist(-132,-211,130,light,.36)
  mist(115,228,70,tint,.42)
  c.lineWidth=4
  c.strokeStyle=color(light,.65)
  c.beginPath()
  c.arc(0,0,267,0,tau)
  c.stroke()
}

function sphere(id){
  const root=document.getElementById(id)
  const ball=root.querySelector('.sphere'),lens=root.querySelector('.inset canvas')
  globe(ball,id==='texts')
  lens.width=lens.height=200
  lens.getContext('2d').drawImage(ball,0,0,200,200)
  return fraction=>{
    ball.style.transform='scale('+fraction+')'
    root.classList.toggle('tiny',fraction*ball.offsetWidth<1)
  }
}

function number(log){
  let exponent=Math.floor(log)
  let rounded=Math.round(100*10**(log-exponent))/100
  if(rounded>=10){rounded=1;exponent++}
  return {mantissa:rounded.toLocaleString('ru',{maximumFractionDigits:2}),exponent}
}
function chars(n){
  const last=n%10
  if(n%100>=11&&n%100<=14)return 'знаков'
  return last===1?'знак':last>=2&&last<=4?'знака':'знаков'
}

export function cosmos(){
  const $=id=>document.getElementById(id)
  const slider=$('length'),play=$('play'),caption=$('caption')
  const atoms=sphere('atoms'),texts=sphere('texts')
  const keys=[...document.querySelectorAll('#scale [data-n]')]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  $('digits').textContent=String(1n<<32768n)
  let timer,watch
  function draw(n){
    slider.value=n
    slider.setAttribute('aria-valuetext',n+' '+chars(n))
    const log=n*Math.log10(256)
    const delta=log-80
    const value=number(log),ratio=number(Math.abs(delta))
    // Normalize both diameters by the larger one before exponentiating.
    // Even when the ratio overflows Number, the larger sphere stays at scale 1.
    atoms(10**(-Math.max(0,delta)/3))
    texts(10**(Math.min(0,delta)/3))
    $('power').textContent=n
    $('unit').textContent=chars(n)
    $('mantissa').textContent=value.mantissa
    $('exponent').textContent=value.exponent
    caption.replaceChildren(delta<0?'Атомов в ':n===4096?'Страниц в ':'Текстов в ')
    const factor=document.createElement('em')
    if(n===33||n===34){
      factor.textContent=n===33?ratio.mantissa:Math.round(10**delta)
    }else{
      const sup=document.createElement('sup')
      sup.textContent=ratio.exponent
      factor.append(ratio.mantissa+' × 10',sup)
    }
    caption.append(factor,n===33?' раза больше':' раз больше')
    for(const b of keys)b.setAttribute('aria-pressed',String(n===+b.dataset.n))
    if(!timer)play.textContent=n===4096?'↻ Повторить':'▶ Продолжить'
  }
  function stop(){
    watch?.disconnect()
    clearTimeout(timer)
    timer=null
    play.textContent=+slider.value===4096?'↻ Повторить':'▶ Продолжить'
  }
  function start(){
    watch?.disconnect()
    play.textContent='Ⅱ Пауза'
    function step(n){
      draw(n)
      if(n===4096){stop();return}
      const next=n<35?n+1:Math.min(4096,Math.ceil(n*1.065))
      const delay=n===32?1100:n===33?2000:n===34?2800:n===35?950:60
      timer=setTimeout(()=>step(next),delay)
    }
    timer=setTimeout(()=>step(+slider.value===4096?32:+slider.value),0)
  }
  play.onclick=()=>timer?stop():start()
  slider.oninput=()=>{stop();draw(+slider.value)}
  slider.onpointerdown=stop
  for(const key of keys)key.onclick=()=>{stop();draw(+key.dataset.n)}
  draw(reduced?4096:32)
  new ResizeObserver(()=>draw(+slider.value)).observe($('atoms'))
  if(!reduced){
    watch=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting))start()
    },{threshold:.35})
    watch.observe($('cosmos'))
  }
}
