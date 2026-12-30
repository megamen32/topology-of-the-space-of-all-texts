const target=new URL('dpp-2505e7bc.gguf',import.meta.url).href
let pending
const message=s=>{
  for(const label of document.querySelectorAll('[data-weights]'))label.textContent=s
}
async function weights(){
  const cache=await globalThis.caches?.open('babel-model-2505e7bc').catch(()=>null)
  const local=await cache?.match(target).catch(()=>null)
  if(local){
    const file=await local.blob()
    if(file.size===182821568){message('dpp-gpt · уже на устройстве');return file}
  }
  const response=await fetch(target,{priority:'low',cache:'force-cache'})
  if(!response.ok)throw Error('Не удалось скачать модель')
  const reader=response.body.getReader(),chunks=[]
  let size=0
  while(true){
    const {value,done}=await reader.read()
    if(done)break
    chunks.push(value)
    size+=value.length
    message('dpp-gpt · '+Math.floor(size/1e6)+' / 183 МБ')
  }
  if(size!==182821568)throw Error('Неполная загрузка модели')
  const file=new Blob(chunks)
  await cache?.put(target,new Response(file)).catch(()=>{})
  message('dpp-gpt · модель загружена')
  return file
}
export function ready(){
  return pending??=weights().catch(error=>{
    message('Загрузка прервалась · повторим при запуске оценки')
    pending=null
    throw error
  })
}
ready().catch(()=>{})
