import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {engine} from '../site/assets/order2.mjs'
const abc=JSON.parse(read('site/assets/letters.json'))
const book=await engine(read('site/assets/language.wasm'),read('site/assets/language.bin'),abc)
const corpus=read('datasets/cache_v1/normalized.txt','utf8').slice(5300000,7000000)
const alphabet=new Set(abc)
const normalize=text=>Array.from(text,c=>alphabet.has(c)?c:' ').join('')
let seed=4321
const draw=n=>{
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 return Math.floor(n*(seed/4294967296))
}
function shuffled(s){
 for(let i=s.length-1;i>0;i--){
  const j=draw(i+1)
  ;[s[i],s[j]]=[s[j],s[i]]
 }
 return s
}
const rows=[]
for(let i=0;i<100;i++){
 const t=normalize(corpus.slice(16000*i,16000*i+4096))
 const words=t.split(' ')
 const variants=[t,shuffled([...words]).join(' '),shuffled([...t]).join(''),Array.from(t,()=>abc[draw(256)]).join('')]
 const scores=variants.map(x=>book.score(x))
 rows.push(scores)
}
const stats=rows[0].map((_,j)=>({
  mean:rows.reduce((sum,row)=>sum+row[j],0)/rows.length,
  originalEarlier:rows.filter(row=>row[0]<row[j]).length,
  tied:rows.filter(row=>row[0]===row[j]).length
}))
console.log(stats)
if(process.argv[2])write(process.argv[2],JSON.stringify({seed:4321,columns:['original','words','letters','uniform'],stats,rows})+'\n')
const pages=Array.from({length:100},(_,i)=>book.open(BigInt(i)).text)
console.log('paragraphs',Math.min(...pages.map(p=>new Set(p.split('\n\n')).size)), 'min',Math.min(...pages.map(t=>t.trim().length)))
console.log(pages[0].slice(0,580))
for(const t of ['Сегодня за окном тихо падал снег. В доме напротив погас свет.','Завтра я стану морем.','Я','дом','привет','жил был','луна','час','Лес','река','папа','ветер','небо','я здесь','Море.']){
 const a=book.score(t),b=book.score([...t].reverse().join(''))
 if(b<a || t.startsWith('Сегодня'))console.log(t,a,b)
}
