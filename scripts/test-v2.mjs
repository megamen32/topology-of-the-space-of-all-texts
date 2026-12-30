import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {engine, pack, unpack,limit} from '../site/assets/order2.mjs'
const folder='site/assets/'
for(let n=1;n<=2;n++){
 let last=-1
 for(let r=0n;r<256n**BigInt(n);r++){
  const bits=unpack(r,n*8)
  assert.equal(pack(bits),r)
  const k=bits.reduce((a,b)=>a+b)
  assert(k>=last)
  last=k
 }
}
const abc=JSON.parse(read(folder+'letters.json'))
const source=process.argv[2]
const get=async name=>source?new Uint8Array(await (await fetch(source+'assets/'+name)).arrayBuffer()):read(folder+name)
const order=JSON.parse(new TextDecoder().decode(await get('neural-order.json')))
assert(order.every((x,i)=>x.bits>0&&(!i||x.bits>=order[i-1].bits)))
const book=await engine(await get('language.wasm'),await get('language.bin'),abc,order)
const starts=new Set(), pages=[]
for(let i=0n;i<100n;i++){
 const page=book.open(i)
 assert.equal(page.k,0)
 assert.equal([...page.text].length,4096)
 assert.equal(book.find(page.text).rank,i)
 starts.add(page.text.slice(0,18))
 pages.push(page.text)
}
console.log('different starts',starts.size,'unique pages',new Set(pages).size)
assert.equal(starts.size,100)
for(const r of [100n,127n,128n,65536n,2n**2000n,limit/2n,limit-1n]){
 const a=book.open(r)
 assert.equal(book.find(a.text).rank,r)
}
for(const text of ['','Завтра я стану морем.','😂 hello',abc.join('').repeat(16),'Часы на станции','Я пошёл домой.']){
 const hit=book.find(text)
 assert.equal(book.open(hit.rank).text,hit.text)
}
assert.throws(()=>book.open(limit))
assert.throws(()=>book.find('🦉'))
assert.throws(()=>book.find('а'.repeat(4097)))
console.log('verified exact inverse')
for(const prefix of ['На улице шёл сне','Сегодня 😂 я купил','Вечерело.\n\n']){
  const rows=book.trace(prefix,['г','ж','☕'])
  assert.equal(rows[0].bits,'00000000')
  assert.equal(new Set(rows.map(r=>r.char)).size,rows.length)
  for(const row of rows){
    const text=prefix+row.char
    assert.equal(book.find(text).rank,row.rank)
    assert.equal(book.open(row.rank).text,row.text)
    assert.match(row.bits,/^[01]{8}$/)
  }
}
assert.throws(()=>book.trace('а',[]))
console.log('real next-character codes verified against page addresses')
