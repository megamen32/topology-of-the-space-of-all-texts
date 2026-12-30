// The same teacher-forcing pass is used in the reader and to break ties in the first shell.
export async function measure(model,text,progress=()=>{},signal,scope='page'){
  let bits=0,count=0,done=0
  const whole=scope==='page'
  const info=model.getLoadedContextInfo?.()
  const windowSize=whole?Math.min(info?.n_ctx??4096,info?.n_ctx_train||4096):512
  const keep=whole?Math.floor(windowSize/2):128
  const stride=windowSize-keep
  for(const part of whole?[text]:text.split('\n\n')){
    if(!part)continue
    const tokens=await model.tokenize(part,false)
    for(let i=0;i<tokens.length;i++){
      signal?.throwIfAborted()
      if(!i)await model.kvClear()
      // Preserve historical 384-token strides for the published paragraph scores.
      if(i && (whole ? i>=windowSize && !((i-windowSize)%stride) : !(i%stride))){
        await model.kvClear()
        await model.decode(tokens.slice(i-keep-1,i-1),{skipLogits:true,abortSignal:signal})
      }
      await model.decode([i?tokens[i-1]:model.getBOS()],{})
      let actual=(await model.getLogits(512)).find(it=>it.token===tokens[i])
      if(!actual)actual=(await model.getLogits(-1)).find(it=>it.token===tokens[i])
      if(!(actual?.p>0))throw Error('Не удалось вычислить вероятность токена')
      bits-=Math.log2(actual.p)
      count++
      if(i%3===0)progress(Math.floor((done+part.length*i/tokens.length)*100/text.length),count,bits)
    }
    done+=part.length+2
  }
  return {bits,count}
}
const $=id=>document.getElementById(id)
const url=name=>new URL(name,import.meta.url).href
let loaded,controller,activeFile
async function start(file,report,signal){
  const {Wllama}=await import('./wllama-2.4.js')
  const m=new Wllama({'single-thread/wllama.wasm':url('wllama-2.4.wasm')})
  if(file&&(!file.name.toLowerCase().endsWith('.gguf')||file.size>1000000000))throw Error('Выберите GGUF до 1 ГБ')
  const weights=file||await (await import('./preload.mjs')).ready()
  signal.throwIfAborted()
  report('Запускаем модель в WebAssembly…')
  try{
    await m.loadModel([weights],{n_ctx:4096,n_threads:1,n_batch:64})
  }catch(e){
    await m.exit().catch(()=>{})
    throw Error('Не удалось открыть модель. Проверьте совместимость GGUF и доступную память.')
  }
  activeFile=file
  return m
}
// Only one operation may mutate the WASM decoder and its KV cache at a time.
let queue=Promise.resolve()
export function withModel(signal,report,run){
  const file=$('gguf').files[0]
  const job=queue.then(async()=>{
    signal.throwIfAborted()
    if(loaded&&file!==activeFile){
      await loaded.exit()
      loaded=null
    }
    if(!loaded){
      report('Готовим модель…')
      loaded=await start(file,report,signal)
    }
    signal.throwIfAborted()
    return run(loaded,file?.name||'dpp-gpt V2.25 Base')
  })
  queue=job.catch(()=>{})
  return job
}
export async function analyze(text,label){
  if(controller)return
  const stop=$('stop'),output=$('progress')
  controller=new AbortController()
  const signal=controller.signal
  $('evaluate').disabled=$('analyzePage').disabled=true
  $('analysisScope').disabled=$('gguf').disabled=$('resetModel').disabled=true
  stop.hidden=false
  stop.onclick=()=>controller.abort()
  output.textContent='Подготовка модели…'
  try{
    $('neuralChart').replaceChildren()
    if(!text.trim())throw Error('Введите фразу для оценки')
    if([...text].length>4096)throw Error('Введите не более 4096 знаков')
    const scope=$('analysisScope').value
    await withModel(signal,msg=>output.textContent=msg,async (m,modelName)=>{
      const format=value=>value.toLocaleString('ru',{maximumFractionDigits:2})
      const parts=label?[text]:[text,text.split(/(\s+)/).map((w,i,a)=>i%2?w:a[a.length-i-1]).join('')]
      const result=[modelName+' · '+(scope==='page'?'единый текст':'по абзацам')]
      const bars=parts.map(t=>{
        const row=document.createElement('div')
        const line=document.createElement('div'),excerpt=document.createElement('span')
        excerpt.textContent=t
        row.append(excerpt,line)
        $('neuralChart').append(row)
        return line
      })
      const costs=parts.map(()=>0)
      function draw(i,bits){
        costs[i]=bits
        const max=Math.max(1,...costs)
        for(const [j,line] of bars.entries()){
          line.style.setProperty('--extent',100*costs[j]/max+'%')
          line.textContent=costs[j]?format(costs[j])+' бит':''
        }
      }
      for(const [i,t] of parts.entries()){
        const name=label||(i?'Слова в обратном порядке':'Ваша фраза')
        const {bits,count}=await measure(m,t,(pc,n,b)=>{
          draw(i,b)
          output.textContent=[...result,name+' · '+pc+'% · токенов '+n+' · '+format(b)+' бит'].join('\n')
        },signal,scope)
        draw(i,bits)
        result.push(name+' · '+format(bits)+' бит · токенов '+count)
      }
      output.textContent=result.join('\n')
    })
  }catch(e){output.textContent=signal.aborted?'Оценка остановлена':e.message}
  finally{$('analysisScope').disabled=$('gguf').disabled=$('resetModel').disabled=false;controller=null;stop.hidden=true;$('evaluate').disabled=$('analyzePage').disabled=false}
}
