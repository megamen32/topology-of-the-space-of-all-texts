import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {engine, pack, unpack} from '../site/assets/order.mjs'
const folder = 'site/assets/'
const {open,find,alphabet,layer}=await engine(read(folder+'predict.wasm'),read(folder+'edition.bin'),JSON.parse(read(folder+'letters.json')))
for(let n=1;n<=2;n++){
 let k=-1
 for(let r=0n;r<256n**BigInt(n);r++){
  let a=unpack(r,n)
  assert.equal(pack(a),r)
  let d=a.filter(Boolean).length
  assert(d>=k)
  k=d
 }
}
for(const r of [0n,1n,32n,100n,101n,65535n,65536n,9999999999n,2n**32767n,2n**32768n-1n]){
 let {text,k}=open(r)
 assert.equal([...text].length,4096)
 assert.equal(find(text).rank,r)
 console.log(String(r).slice(0,12),k,text.slice(0,32))
}
for(let t of [alphabet.join('').repeat(16),'Завтра я напишу эту строку.','😂 hello',' '.repeat(4096)]){
 let {rank,text}=find(t)
 assert.equal(open(rank).text,text)
 assert.equal(text,t+' '.repeat(4096-[...t].length))
}
assert.throws(()=>open(2n**32768n))
assert.throws(()=>find('а'.repeat(4097)))
assert.throws(()=>find('🦉'))

for(const k of [0,1,16,4094]){
 const result=layer(k,32)
 assert.equal(result.k,k)
 assert.equal(find(result.text).rank,result.rank)
}
const corpus=read(folder+'edition.bin')
for(let i=0;i<101;i++){
 const page=Array.from(corpus.subarray(i*4096,(i+1)*4096),v=>alphabet[v]).join('')
 assert.equal(open(BigInt(i)).text,page)
 assert.equal(find(page).rank,BigInt(i))
}
