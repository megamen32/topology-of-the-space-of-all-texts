// Public numeric navigation only. Text searches and their neighbours stay local.
const hot=new Map(),loading=new Map()
const url=rank=>'/api/pages/v2/'+rank
const isPublic=rank=>rank>=0n&&rank<2n**63n
function remember(rank,bytes){
  if(hot.size>=12)hot.delete(hot.keys().next().value)
  hot.set(rank,bytes)
}
function load(rank){
  if(!isPublic(rank)||hot.has(rank))return Promise.resolve()
  if(loading.has(rank))return loading.get(rank)
  const read=fetch(url(rank),{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4000)})
    .then(async r=>{
      if(r.status===204)return 'miss'
      if(r.status!==200)return
      const bytes=new Uint8Array(await r.arrayBuffer())
      if(bytes.length===4096)remember(rank,bytes)
    }).catch(()=>{}).finally(()=>loading.delete(rank))
  loading.set(rank,read)
  return read
}
export function publicPage(book,rank){
  if(!isPublic(rank))return book.open(rank)
  const bytes=hot.get(rank)
  if(bytes)return book.cached(rank,bytes)
  const request=load(rank)
  const page=book.open(rank)
  const data=book.encodePage(page.text)
  remember(rank,data)
  request.then(async status=>{
    if(status!=='miss')return
    try{
      const saved=await fetch(url(rank),{method:'PUT',body:data,referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/octet-stream'},signal:AbortSignal.timeout(5000)})
      if(saved.status!==204)throw Error()
    }catch{
      // The immutable key makes repeat submissions safe. Read back first.
      hot.delete(rank)
      await load(rank)
    }
  })
  return page
}
export function warm(rank){
  if(isPublic(rank))for(let i=1n;i<=2n;i++)load(rank+i)
}
load(0n)
warm(0n)
