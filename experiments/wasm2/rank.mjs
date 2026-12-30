import {readFileSync as read, writeFileSync as write, readdirSync} from 'node:fs'
import {engine} from '../../site/assets/order2.mjs'
const folder='site/assets/'
const abc=JSON.parse(read(folder+'letters.json'))
const book=await engine(read(folder+'language.wasm'),read(folder+'language.bin'),abc)
const pages=Array.from({length:128},(_,i)=>book.open(BigInt(i)).text)
const parts=[...new Set(pages.flatMap(t=>t.split('\n\n')).filter(Boolean))]
if(!process.argv[2]){
  write('scoretext.json',JSON.stringify(parts))
  process.exit()
}
const scores=new Map()
for(const file of readdirSync(process.argv[2]).filter(x=>x.endsWith('.json'))){
 const {text,costs}=JSON.parse(read(process.argv[2]+'/'+file))
 if(!costs.length||costs.some(x=>!Number.isFinite(x)||x<0))throw Error(file)
 scores.set(text,costs.reduce((a,b)=>a+b,0))
}
const order=pages.map((page,branch)=>{
 let cost=0
 for(const part of page.split('\n\n').filter(Boolean)){
  if(!scores.has(part))throw Error('Missing paragraph '+part.slice(0,20))
  cost+=scores.get(part)
 }
 return {branch,bits:Math.round(cost*100)/100}
}).sort((a,b)=>a.bits-b.bits||a.branch-b.branch)
write(folder+'neural-order.json',JSON.stringify(order)+'\n')
console.log('Scored paragraphs',parts.length,order.slice(0,3))
