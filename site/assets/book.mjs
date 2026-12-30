const $=id=>document.getElementById(id)
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches

// A single text node flows through fixed-height columns. Only the viewport moves.
export function reader(){
  const book=$('spread'),paper=$('paper'),frame=paper.parentElement
  const back=$('leafBack'),next=$('leafNext')
  let anchor=0,first=0,total=1,columns=1,pitch=0,shift=0,gesture
  function columnAt(index){
    const range=document.createRange(),node=paper.firstChild
    if(!node?.length)return 0
    range.setStart(node,index)
    range.setEnd(node,index+1)
    const x=range.getBoundingClientRect().left-paper.getBoundingClientRect().left
    return Math.max(0,Math.floor((x+1)/pitch))
  }
  function mark(){
    // Find the first character in view so reflow keeps the reader's place.
    let lo=0,hi=paper.firstChild.length
    while(lo<hi){
      const mid=(lo+hi)>>1
      if(columnAt(mid)<first)lo=mid+1
      else hi=mid
    }
    return Math.min(lo,Math.max(0,paper.firstChild.length-1))
  }
  function clean(){
    book.querySelectorAll('.flight').forEach(el=>el.remove())
  }
  function paint(){
    shift=first*pitch
    paper.style.transform='translateX(-'+shift+'px)'
    back.disabled=first===0
    next.disabled=first+columns>=total
    $('leftFolio').textContent=first+1
    $('rightFolio').textContent=first+1<total?first+2:''
    const range=columns===2&&first+1<total?(first+1)+'–'+(first+2):String(first+1)
    $('position').textContent=range+' из '+total
  }
  function layout(){
    if(!frame.clientWidth||!paper.firstChild)return
    clean()
    const style=getComputedStyle(paper)
    columns=Number(style.columnCount)
    const gap=parseFloat(style.columnGap)
    pitch=(frame.getBoundingClientRect().width+gap)/columns
    const node=paper.firstChild
    total=node.length?columnAt(node.length-1)+1:1
    first=Math.floor(Math.min(total-1,columnAt(anchor))/columns)*columns
    book.dataset.columns=columns
    paint()
  }
  function load(text){
    // Omit invisible right padding from layout only. Keep the full exact text for sharing.
    const body=text.replace(/ +$/,'')
    const padding=document.createElement('span')
    padding.hidden=true
    padding.textContent=text.slice(body.length)
    paper.replaceChildren(document.createTextNode(body),padding)
    anchor=0
    layout()
    if(frame.clientWidth&&motion())book.animate([
      {opacity:.55,transform:'translateY(12px)'},
      {opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
  }
  // Old and new faces share the book's column geometry. Hold the stationary half
  // until the reverse of the turning leaf covers it.
  function face(side,offset){
    const pane=document.createElement('div')
    pane.className='flight '+side
    pane.setAttribute('aria-hidden','true')
    pane.inert=true
    const copy=frame.cloneNode(true)
    const body=copy.firstElementChild
    body.removeAttribute('id')
    body.className='facsimile'
    copy.style.width=frame.getBoundingClientRect().width+'px'
    body.style.transform='translateX(-'+offset+'px)'
    const heading=book.querySelector('.running').cloneNode(true)
    const numbers=book.querySelector('.folios').cloneNode(true)
    const start=Math.round(offset/pitch)
    for(const [i,n] of [...numbers.children].entries()){
      n.removeAttribute('id')
      n.textContent=start+i<total?start+i+1:''
    }
    pane.append(heading,copy,numbers)
    book.append(pane)
    return pane
  }
  function animate(previous,forward){
    if(!motion())return
    const sign=forward?1:-1
    const timing={duration:530,easing:'cubic-bezier(.36,.1,.24,1)',fill:'forwards'}
    if(columns===1){
      const cover=face('single',previous)
      cover.animate([{transform:'none'},{transform:'translateX('+(-sign*98)+'%)',opacity:0}],timing)
        .onfinish=()=>cover.remove()
      return
    }
    const held=face(forward?'left':'right',previous)
    const front=face(forward?'right':'left',previous)
    const reverse=face(forward?'left':'right',shift)
    const rotate=deg=>'perspective(5200px) rotateY('+deg+'deg)'
    front.animate([{transform:rotate(0)},{transform:rotate(-sign*180),filter:'brightness(.62)'}],timing)
    reverse.animate([{transform:rotate(sign*180),filter:'brightness(.6)'},{transform:rotate(0)}],timing)
      .onfinish=()=>{held.remove();front.remove();reverse.remove()}
  }
  function turn(target){
    const dest=Math.floor(Math.min(total-1,Math.max(0,target))/columns)*columns
    if(first===dest)return
    clean()
    const previous=shift
    first=dest
    anchor=mark()
    paint()
    animate(previous,shift>previous)
  }
  back.onclick=()=>turn(first-columns)
  next.onclick=()=>turn(first+columns)
  document.addEventListener('keydown',e=>{
    if($('library').hidden||$('settings').open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
    const target={ArrowLeft:first-columns,ArrowRight:first+columns,PageUp:first-columns,
      PageDown:first+columns,Home:0,End:total-1}[e.key]
    if(typeof target==='number'){e.preventDefault();turn(target)}
  })
  book.addEventListener('touchcancel',()=>{gesture=null})
  book.addEventListener('touchstart',e=>{gesture=e.touches.length>1?null:e.changedTouches[0]},{passive:true})
  book.addEventListener('touchend',e=>{
    if(!gesture||e.touches.length)return
    const t=e.changedTouches[0],dx=t.clientX-gesture.clientX,dy=t.clientY-gesture.clientY
    if(Math.abs(dx)>Math.max(40,1.4*Math.abs(dy)))turn(first+(dx<0?columns:-columns))
    gesture=null
  },{passive:true})
  new ResizeObserver(layout).observe(frame)
  document.fonts.addEventListener('loadingdone',layout)
  return {layout,load}
}
