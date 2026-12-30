export const standard={
  id:'dpp',name:'dpp-gpt',hint:'Быстрый старт',size:182821568,
  url:new URL('dpp-2505e7bc.gguf',import.meta.url).href
}
export const presets=[standard,{
  id:'llama',name:'Llama 3.2 1B',hint:'Русская версия',size:807690912,
  url:'https://huggingface.co/mradermacher/Llama-3.2-1B-CPT-Russian-GGUF/resolve/1d4ce406d8a148237469519f8f9d2823d49ace35/Llama-3.2-1B-CPT-Russian.Q4_K_M.gguf'
},{
  id:'qwen',name:'Qwen3.5 2B',hint:'RU / EN · медленнее',size:1274396800,
  url:'https://huggingface.co/mradermacher/Qwen3.5-2B-Base-GGUF/resolve/85875686059c8887714b9cfbe4f091efc5484a2d/Qwen3.5-2B-Base.Q4_K_M.gguf'
}]
export function sizeLabel(bytes){
  return bytes>=1e9?(bytes/1e9).toLocaleString('ru',{maximumFractionDigits:2})+' ГБ':Math.round(bytes/1e6)+' МБ'
}
const cache=()=>globalThis.caches?.open('babel-model-2505e7bc').catch(()=>null)
// Chrome can reject a single large Cache entry even with ample quota.
// OPFS commits an entire new file on close, keyed by the exact model revision.
async function handle(model,create=false){
  const root=await navigator.storage.getDirectory()
  const revision=model.url.split('/resolve/')[1].split('/')[0]
  return root.getFileHandle('babel-'+model.id+'-'+revision+'.gguf',{create})
}
export async function saved(model){
  try{
    let file
    if(model===standard){
      const response=await (await cache())?.match(model.url)
      file=await response?.blob()
    }else file=await (await handle(model)).getFile()
    if(file?.size===model.size)return file
  }catch{}
}
export async function download(model,signal,progress){
  // Let the browser spool large weights to a Blob, without a second GB-sized JS buffer.
  const response=await fetch(model.url,{signal,referrerPolicy:'no-referrer',
    priority:model===standard?'low':'auto',cache:model===standard?'force-cache':'no-store'})
  if(!response.ok||!response.body)throw Error('Не удалось скачать модель')
  let size=0,last=-1
  const stream=response.body.pipeThrough(new TransformStream({
    transform(chunk,out){
      size+=chunk.length
      if(size>model.size)throw Error('Неверный размер модели')
      const pc=Math.floor(100*size/model.size)
      if(pc!==last){progress(pc);last=pc}
      out.enqueue(chunk)
    }
  }))
  const file=await new Response(stream).blob()
  signal?.throwIfAborted()
  if(file.size!==model.size||await file.slice(0,4).text()!=='GGUF')throw Error('Файл модели загружен не полностью')
  return file
}
export async function store(model,file){
  try{
    if(model!==standard){
      const target=await handle(model,true)
      await file.stream().pipeTo(await target.createWritable())
      return (await target.getFile()).size===model.size
    }
    const c=await cache()
    if(!c)return false
    await c.put(model.url,new Response(file))
    return true
  }catch{return false}
}
let pending
function message(s){
  for(const label of document.querySelectorAll('[data-weights]'))label.textContent='dpp-gpt · '+s
}
async function base(){
  const local=await saved(standard)
  if(local){message('уже на устройстве');return local}
  const file=await download(standard,undefined,pc=>message(pc+'% из 183 МБ'))
  await store(standard,file)
  message('модель загружена')
  return file
}
export function ready(){
  return pending??=base().catch(error=>{
    message('загрузка прервалась, повторим при запуске')
    pending=null
    throw error
  })
}
