import {withModel} from './neural.mjs'
import {complete} from './stories.mjs'

const $=id=>document.getElementById(id)
const length=text=>[...text].length
function button(label,action,style=''){
  const b=document.createElement('button')
  b.textContent=label
  b.className=style
  b.onclick=action
  return b
}
function branch(parent,value){
  const step={parent,value,children:[],index:0}
  if(parent)step.index=parent.children.push(step)
  return step
}
function path(step){
  const steps=[]
  for(let n=step;n;n=n.parent)steps.push(n)
  return steps.reverse()
}
const textOf=step=>path(step).map(n=>n.value).join('')

export function suggestions(input,book,locate){
  const alphabet=new Set(book.alphabet)
  const scope=$('storyScope'),auto=$('automatic'),choices=$('choices'),status=$('storyStatus')
  const suggest=$('suggest'),cancel=$('cancelStory'),trail=$('trail')
  const intro=status.textContent
  let timer,active,current
  function stop(){
    if(timer){
      clearTimeout(timer)
      timer=null
      status.textContent='Можно запросить продолжения кнопкой.'
    }
    $('draft').textContent=''
    choices.querySelector('.writing')?.classList.remove('writing')
    if(active){
      active.abort()
      active=null
      status.textContent=choices.childElementCount?'Остановлено. Можно открыть уже написанное.':'Генерация остановлена.'
    }
    suggest.textContent=choices.childElementCount?'Ещё варианты ↗':'Предложить варианты ↗'
    cancel.hidden=true
    suggest.hidden=false
  }
  function schedule(){
    if(auto.checked&&!$('search').hidden&&!suggest.disabled){
      status.textContent='После паузы появятся продолжения…'
      timer=setTimeout(()=>{timer=null;write()},1200)
    }
  }
  function change(){
    stop()
    choices.replaceChildren()
    current=branch(null,input.value)
    $('fork').hidden=true
    trail.replaceChildren()
    $('selectedPath').textContent=''
    const prefix=input.value,n=length(prefix)
    suggest.textContent='Предложить варианты ↗'
    suggest.disabled=true
    status.textContent=auto.checked?intro:'Запустите продолжение кнопкой, когда будете готовы.'
    if($('stories').hidden||!prefix.trim())return
    if(n>=4096){
      status.textContent=n===4096?'Страница заполнена.':'На странице помещается 4096 знаков.'
      return
    }
    const invalid=[...prefix].find(c=>!alphabet.has(c))
    if(invalid){
      status.textContent='В алфавите нет знака «'+invalid+'». Исправьте текст, чтобы получить продолжения.'
      return
    }
    suggest.disabled=false
    schedule()
  }
  function visit(step,fill=false){
    stop()
    current=step
    const prefix=textOf(current)
    $('fork').hidden=!step.parent
    trail.replaceChildren()
    for(const n of path(step)){
      const b=button(n.parent?'Вариант '+n.index:'Начало',()=>visit(n))
      b.disabled=n===step
      b.title=[...n.value].slice(-70).join('')
      trail.append(b)
    }
    $('selectedPath').textContent=prefix
    $('selectedPath').scrollTop=$('selectedPath').scrollHeight
    $('selectedCount').textContent=length(prefix)+' / 4096'
    $('openPath').onclick=()=>locate(prefix)
    choices.replaceChildren()
    for(const n of step.children)card(n,prefix)
    suggest.textContent=step.children.length?'Ещё варианты ↗':'Предложить варианты ↗'
    status.textContent='Варианты сохранены в этой вкладке. Можно выбрать другую ветку.'
    $('stories').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    if(fill||!step.children.length)write(fill)
  }
  function card(step,prefix){
    const box=document.createElement('div')
    const heading=document.createElement('small'),text=document.createElement('p')
    heading.textContent='Вариант '+step.index
    const lead=document.createElement('span'),ending=document.createElement('span')
    lead.textContent=(length(prefix)>38?'…':'')+[...prefix].slice(-38).join('')
    text.append(lead,ending)
    const open=button('Открыть страницу →',()=>locate(prefix+step.value),'openStory')
    const more=button(step.children.length?'Вернуться к ветке · '+step.children.length:'Продолжить отсюда ↗',()=>visit(step),'branch')
    const fill=button('Дописать до 4096',()=>visit(step,true),'fill')
    function update(value){
      step.value=value
      ending.textContent=value
      more.hidden=fill.hidden=length(prefix+value)>=4096
    }
    box.append(heading,text,more,open,fill)
    choices.append(box)
    update(step.value)
    return {box,update,text}
  }
  async function write(fill=false){
    stop()
    if(suggest.disabled)return
    const step=current,prefix=textOf(step),selected=scope.value
    const previous=new Set(step.children.map(n=>n.value.trim()))
    active=new AbortController()
    const {signal}=active
    cancel.hidden=false
    suggest.hidden=true
    const report=msg=>{if(!signal.aborted)status.textContent=msg}
    report('Ожидание модели…')
    try{
      await withModel(signal,report,async(model,name)=>{
        let contextLabel=''
        const options={prefix,scope:selected,cache:{},alphabet,signal,context:(used,total)=>{
          contextLabel=name+' · в контексте '+used+' из '+total+' токенов'
          report(contextLabel+' · читаем…')
        }}
        if(fill){
          let target
          const update=value=>{
            if(signal.aborted||!value)return
            if(!target){
              target=card(branch(step,value),prefix)
              target.box.classList.add('writing')
              choices.prepend(target.box)
            }
            target.update(value)
            target.text.scrollTop=target.text.scrollHeight
            report(contextLabel+' · '+length(prefix+value)+' / 4096 знаков')
          }
          const extra=await complete(model,{...options,fill:true,progress:update})
          signal.throwIfAborted()
          update(extra)
          if(length(prefix+extra)===4096){
            locate(prefix+extra)
            status.textContent='Готово · все 4096 знаков восстановлены по номеру.'
          }else report('Модель закончила раньше. Можно открыть написанное или продолжить.')
          return
        }
        let count=0
        for(const temp of [0.65,0.82,0.97,0.78,1.04]){
          const suffix=await complete(model,{...options,temp:temp+Math.random()*.05,progress:value=>{
            if(signal.aborted)return
            $('draft').textContent=value
            report(contextLabel+' · пишем вариант '+(count+1)+' из 3…')
          }})
          signal.throwIfAborted()
          $('draft').textContent=''
          const key=suffix.trim()
          if(!key||previous.has(key))continue
          previous.add(key)
          card(branch(step,suffix),prefix)
          if(++count===3)break
        }
        report(contextLabel+(count?' · Продолжите любую ветку или откройте страницу с пробелами справа.':' · Новых вариантов нет. Попробуйте изменить начало.'))
      })
    }catch(error){
      report(error.message)
    }finally{
      if(!signal.aborted){active=null;stop()}
    }
  }
  cancel.onclick=stop
  suggest.onclick=()=>write()
  scope.onchange=()=>{stop();schedule()}
  auto.onchange=()=>{stop();if(!current.children.length)schedule()}
  $('gguf').addEventListener('change',stop)
  for(const id of ['resetModel','evaluate','analyzePage'])$(id).addEventListener('click',stop)
  return {change,stop}
}
