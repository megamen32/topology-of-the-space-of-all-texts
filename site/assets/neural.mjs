// The same teacher-forcing pass is used in the reader and to break ties in the first shell.
export async function measure(model,text,progress=()=>{},signal){
  let bits=0,count=0,done=0
  for(const part of text.split('\n\n')){
    if(!part)continue
    const tokens=await model.tokenize(part,false)
    for(let i=0;i<tokens.length;i++){
      signal?.throwIfAborted()
      if(!i)await model.kvClear()
      // Long user paragraphs keep the last 128 tokens on context rollover.
      if(i && !(i%384)){
        await model.kvClear()
        await model.decode(tokens.slice(i-129,i-1),{skipLogits:true})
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
async function start(signal){
  const {Wllama}=await import('./wllama-2.4.js')
  const m=new Wllama({'single-thread/wllama.wasm':url('wllama-2.4.wasm')})
  const file=$('gguf').files[0]
  if(file&&(!file.name.toLowerCase().endsWith('.gguf')||file.size>1000000000))throw Error('Выберите GGUF до 1 ГБ')
  const weights=file||await (await import('./preload.mjs')).ready()
  signal.throwIfAborted()
  $('progress').textContent='Запускаем модель в WebAssembly…'
  try{
    await m.loadModel([weights],{n_ctx:512,n_threads:1})
  }catch(e){
    await m.exit().catch(()=>{})
    throw Error('Не удалось открыть модель. Проверьте совместимость GGUF и доступную память.')
  }
  activeFile=file
  return m
}
export async function analyze(text,label){
  if(controller)return
  const stop=$('stop'),output=$('progress')
  controller=new AbortController()
  const signal=controller.signal
  $('evaluate').disabled=$('analyzePage').disabled=true
  $('gguf').disabled=$('resetModel').disabled=true
  stop.hidden=false
  stop.onclick=()=>controller.abort()
  output.textContent='Подготовка модели…'
  try{
    if(!text.trim())throw Error('Введите фразу для оценки')
    if([...text].length>4096)throw Error('Введите не более 4096 знаков')
    if(loaded&&activeFile!==$('gguf').files[0]){
      await loaded.exit()
      loaded=null
    }
    const m=loaded??=await start(signal)
    const format=value=>value.toLocaleString('ru',{maximumFractionDigits:2})
    const parts=label?[text]:[text,text.split(/(\s+)/).map((w,i,a)=>i%2?w:a[a.length-i-1]).join('')]
    const result=[activeFile?.name||'dpp-gpt V2.25 Base']
    for(const [i,t] of parts.entries()){
      const name=label||(i?'Слова в обратном порядке':'Ваша фраза')
      const {bits,count}=await measure(m,t,(pc,n,b)=>{
        output.textContent=[...result,name+' · '+pc+'% · токенов '+n+' · '+format(b)+' бит'].join('\n')
      },signal)
      result.push(name+' · '+format(bits)+' бит · токенов '+count)
    }
    output.textContent=result.join('\n')
  }catch(e){output.textContent=signal.aborted?'Оценка остановлена':e.message}
  finally{$('gguf').disabled=$('resetModel').disabled=false;controller=null;stop.hidden=true;$('evaluate').disabled=$('analyzePage').disabled=false}
}
