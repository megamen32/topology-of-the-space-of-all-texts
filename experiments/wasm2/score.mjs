// Run from the edition preview. Uses the identical token scorer as the reader.
import {chromium} from 'playwright-core'
import fs from 'node:fs'
fs.mkdirSync('scores',{recursive:true})
const work=JSON.parse(fs.readFileSync('scoretext.json'))
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 await p.goto(process.argv[2],{waitUntil:'domcontentloaded'})
 await p.exposeFunction('store',(id,o)=>fs.writeFileSync('scores/'+id+'.json',JSON.stringify(o)))
 await p.evaluate(async work=>{
  const {Wllama}=await import('./assets/wllama-2.4.js')
  const {measure}=await import('./assets/neural.mjs')
  const m=new Wllama({'single-thread/wllama.wasm':new URL('assets/wllama-2.4.wasm',location).href})
  await m.loadModel([await (await fetch('assets/dpp-2505e7bc.gguf')).blob()],{n_ctx:512,n_threads:1})
  for(const [id,text] of work.entries()){
    const {bits}=await measure(m,text,undefined,undefined,'paragraph')
    await window.store(id,{text,costs:[bits]})
  }
 },work)
}finally{await b.close()}
