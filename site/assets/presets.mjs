import {standard,presets,ready,saved,download,store,sizeLabel} from './preload.mjs'
import {selectModel} from './neural.mjs'
const $=id=>document.getElementById(id)
const key='babel-model'

export function modelSettings(){
  const file=$('gguf'),cancel=$('cancelModel'),task=$('modelTask'),error=$('modelError')
  const buttons=new Map(),cached=new Set()
  let current=standard,pending
  for(const model of presets){
    const button=document.createElement('button')
    button.type='button'
    if(model===standard)button.id='resetModel'
    button.dataset.preset=model.id
    const name=document.createElement('strong'),hint=document.createElement('span')
    const action=document.createElement('span')
    name.textContent=model.name
    hint.textContent=model.hint+' · '+sizeLabel(model.size)
    action.className='modelAction'
    button.append(name,hint,action)
    button.onclick=()=>choose(model)
    buttons.set(model,button)
    $('presets').append(button)
  }
  function draw(){
    for(const [model,b] of buttons){
      const on=model===current
      b.setAttribute('aria-pressed',String(on))
      b.disabled=on||!!pending
      b.lastChild.textContent=on?'✓ Выбрана':pending===model?'Загрузка…':
        model===standard||cached.has(model)?'Выбрать':'Скачать ↓'
    }
    file.disabled=!!pending
    cancel.hidden=!pending
    $('modelMessage').hidden=!!pending||current!==standard
    $('modelCurrent').hidden=!!pending||current===standard
    $('weights').hidden=current!==standard
    $('customModel').textContent=current===standard?'':current.name
    for(const el of document.querySelectorAll('[data-model]'))el.textContent=current.name
    $('modelCurrent').textContent=current.name+(cached.has(current)?' · на устройстве':' · до перезагрузки')
  }
  async function choose(model,restore=false){
    if(pending)return
    const controller=new AbortController(),{signal}=controller
    pending=model
    error.textContent=''
    const report=text=>{task.textContent=text}
    report('Подготовка…')
    cancel.onclick=()=>{controller.abort();report('Отмена…')}
    draw()
    try{
      let blob=model.file
      if(blob){
        if(!/\.gguf$/i.test(blob.name)||blob.size>1e9||await blob.slice(0,4).text()!=='GGUF')
          throw Error('Выберите файл GGUF до 1 ГБ.')
      }else if(model!==standard){
        blob=await saved(model)
        if(blob)cached.add(model)
        else{
          cached.delete(model)
          // Never silently re-download an evicted optional model.
          if(restore)throw Error('Модели нет в кеше. Чтобы загрузить её заново, нажмите «Скачать».')
          report('Загрузка '+model.name+'…')
          blob=await download(model,signal,pc=>{
            report(model.name+' · '+pc+'% из '+sizeLabel(model.size))
            buttons.get(model).style.setProperty('--loaded',pc+'%')
          })
        }
      }
      signal.throwIfAborted()
      document.dispatchEvent(new Event('modelchange'))
      await selectModel(blob?{name:model.name,file:blob}:standard,signal,report,restore)
      cancel.hidden=true
      current=model
      if(!model.file)file.value=''
      if(model===standard)ready().catch(()=>{})
      else if(model.url&&!cached.has(model)){
        report('Сохраняем на устройстве…')
        if(await store(model,blob))cached.add(model)
      }
      try{
        if(cached.has(model)&&model!==standard)localStorage.setItem(key,model.id)
        else if(!model.file)localStorage.removeItem(key)
      }catch{}
    }catch(e){
      if(model.file)file.value=''
      if(!signal.aborted)error.textContent=e.name==='TypeError'?'Не удалось скачать модель. Проверьте соединение и попробуйте ещё раз.':e.message
      if(restore){
        try{localStorage.removeItem(key)}catch{}
        ready().catch(()=>{})
      }
    }finally{
      buttons.get(model)?.style.removeProperty('--loaded')
      pending=null
      report('')
      draw()
    }
  }
  file.onchange=()=>{
    const blob=file.files[0]
    if(blob)choose({name:blob.name,file:blob})
  }
  draw()
  let remembered
  try{remembered=presets.find(m=>m.id===localStorage.getItem(key))}catch{}
  if(remembered&&remembered!==standard)choose(remembered,true)
  else ready().catch(()=>{})
  // Opening file handles does not read the weights into memory.
  for(const model of presets.slice(1))saved(model).then(blob=>{
    if(blob){cached.add(model);draw()}
  })
}
