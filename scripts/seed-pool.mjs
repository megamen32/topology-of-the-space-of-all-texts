import {readFileSync as read} from 'node:fs'
import {engine} from '../site/assets/order2.mjs'
import assert from 'node:assert/strict'
const folder='site/assets/'
const abc=JSON.parse(read(folder+'letters.json'))
const order=JSON.parse(read(folder+'neural-order.json'))
const book=await engine(read(folder+'language.wasm'),read(folder+'language.bin'),abc,order)
const origin=process.argv[2]||'http://127.0.0.1:8090'
const keys=process.argv.length>3?process.argv.slice(3).map(BigInt):Array.from({length:100},(_,i)=>BigInt(i))
for(const rank of keys){
 const page=book.open(rank)
 const bytes=Uint8Array.from([...page.text],c=>abc.indexOf(c))
 const url=origin+'/api/pages/v2/'+rank
 let response=await fetch(url)
 if(response.status===204){
   const sent=await fetch(url,{method:'PUT',body:bytes,headers:{'Content-Type':'application/octet-stream'}})
   assert.equal(sent.status,204,String(rank))
   response=await fetch(url)
 }
 assert.equal(response.status,200)
 assert.deepEqual(new Uint8Array(await response.arrayBuffer()),bytes)
}
console.log('Public cache full byte matches',keys.length)
