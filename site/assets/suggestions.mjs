import {withModel} from './neural.mjs'
import {complete} from './stories.mjs'

const $=id=>document.getElementById(id)
const length=text=>[...text].length
export function suggestions(input,book,locate){
  const alphabet=new Set(book.alphabet)
  const scope=$('storyScope'),auto=$('automatic'),choices=$('choices'),status=$('storyStatus')
  const suggest=$('suggest'),cancel=$('cancelStory')
  const intro=status.textContent
  let timer,active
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
      if(choices.childElementCount)suggest.textContent='Ещё варианты ↗'
      status.textContent=choices.childElementCount?'Остановлено. Можно открыть уже написанное.':'Генерация остановлена.'
    }
    cancel.hidden=true
    suggest.hidden=false
  }
  function change(){
    stop()
    choices.replaceChildren()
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
    if(auto.checked){
      status.textContent='После паузы появятся продолжения…'
      timer=setTimeout(()=>{timer=null;write()},1200)
    }
  }
  function card(prefix,suffix){
    const box=document.createElement('div')
    const heading=document.createElement('small'),text=document.createElement('p')
    const open=document.createElement('button'),fill=document.createElement('button')
    heading.textContent='Вариант '+(choices.childElementCount+1)
    const lead=document.createElement('span'),ending=document.createElement('span')
    lead.textContent=(length(prefix)>38?'…':'')+[...prefix].slice(-38).join('')
    text.append(lead,ending)
    open.textContent='Открыть страницу →'
    fill.textContent='Дописать до 4096'
    function update(value){
      suffix=value
      ending.textContent=value
      text.scrollTop=text.scrollHeight
      fill.hidden=length(prefix+value)>=4096
    }
    open.onclick=()=>{
      stop()
      locate(prefix+suffix)
      document.querySelector('article').scrollIntoView({block:'start'})
    }
    fill.onclick=()=>write({prefix,suffix,box,update,open})
    box.append(heading,text,open,fill)
    choices.append(box)
    update(suffix)
  }
  async function write(target){
    stop()
    if(suggest.disabled)return
    const prefix=target?target.prefix+target.suffix:input.value
    const selected=scope.value
    const previous=new Set([...choices.querySelectorAll('p span:last-child')].map(p=>p.textContent.trim()))
    if(!target)choices.replaceChildren()
    else target.box.classList.add('writing')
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
        if(target){
          const update=value=>{
            if(signal.aborted)return
            target.update(target.suffix+value)
            report(contextLabel+' · '+length(prefix+value)+' / 4096 знаков')
          }
          const extra=await complete(model,{...options,fill:true,progress:update})
          signal.throwIfAborted()
          update(extra)
          if(length(prefix+extra)===4096){
            target.open.click()
            status.textContent='Готово · все 4096 знаков восстановлены по номеру.'
          }else report('Модель закончила раньше. Можно открыть написанное или продолжить.')
          return
        }
        const seen=new Set()
        for(const temp of [0.65,0.82,0.97,0.78,1.04]){
          const suffix=await complete(model,{...options,temp:temp+Math.random()*.05,progress:value=>{
            if(signal.aborted)return
            $('draft').textContent=value
            report(contextLabel+' · пишем вариант '+(seen.size+1)+' из 3…')
          }})
          signal.throwIfAborted()
          $('draft').textContent=''
          const key=suffix.trim()
          if(!key||previous.has(key)||seen.has(key))continue
          seen.add(key)
          card(prefix,suffix)
          if(seen.size===3)break
        }
        report(contextLabel+(seen.size?' · Выберите продолжение. При открытии свободное место займут пробелы.':' · Новых вариантов нет. Попробуйте изменить начало.'))
      })
    }catch(error){
      report(error.message)
    }finally{
      if(!signal.aborted){
        $('draft').textContent=''
        active=null
        cancel.hidden=true
        suggest.hidden=false
      }
      if(target&&!signal.aborted)target.box.classList.remove('writing')
      if(!signal.aborted&&choices.childElementCount)suggest.textContent='Ещё варианты ↗'
    }
  }
  cancel.onclick=stop
  suggest.onclick=()=>write()
  scope.onchange=auto.onchange=$('gguf').onchange=change
  $('resetModel').addEventListener('click',change)
  for(const id of ['evaluate','analyzePage'])$(id).addEventListener('click',stop)
  return {change,stop}
}
