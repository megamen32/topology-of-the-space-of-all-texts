import {chromium} from 'playwright-core'
import http from 'node:http'
import fs from 'node:fs'
fs.mkdirSync('runs',{recursive:true})
const s=http.createServer((req,res)=>{
 const path='.'+req.url
 if(req.url!=='/' && !['/dpp.gguf','/node_modules/@wllama/wllama/esm/index.min.js','/node_modules/@wllama/wllama/esm/wasm/wllama.wasm'].includes(req.url))return res.writeHead(404).end()
 res.setHeader('Cross-Origin-Opener-Policy','same-origin')
 res.setHeader('Cross-Origin-Embedder-Policy','require-corp')
 if(req.url==='/')return res.end('<!doctype html>')
 if(!fs.existsSync(path))return res.writeHead(404).end()
 res.writeHead(200,{'content-type':path.endsWith('js')?'text/javascript':path.endsWith('.wasm')?'application/wasm':'application/octet-stream','Content-Length':fs.statSync(path).size})
 fs.createReadStream(path).pipe(res)
}).listen(0,'127.0.0.1')
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('BABEL'))console.log(m.text().slice(0,850))})
 p.on('pageerror',e=>console.log(String(e).slice(0,300)))
 await p.goto('http://127.0.0.1:'+s.address().port+'/')
 await p.evaluate(()=>{document.body.innerHTML='<input type=file>'})
 await p.setInputFiles('input','dpp.gguf')
 await p.exposeFunction('store',o=>{
  const data=JSON.stringify(o)
  fs.writeFileSync('runs/'+o.id+'.json.tmp',data)
  fs.renameSync('runs/'+o.id+'.json.tmp','runs/'+o.id+'.json')
  console.log(o.id,o.ms,o.tokens,o.text.slice(0,75))
 })
 const work=fs.readFileSync('prompts.txt','utf8').trim().split('\n').map((idea,id)=>({idea,id})).filter(x=>!fs.existsSync('runs/'+x.id+'.json'))
 await p.evaluate(async(work)=>{
  const base=location.origin+'/node_modules/@wllama/wllama/esm/'
  const {Wllama}=await import(base+'index.min.js')
  const m=new Wllama({default:base+'wasm/wllama.wasm'})
  await m.loadModel([document.querySelector('input').files[0]],{n_ctx:512,n_threads:4,n_gpu_layers:0})
  console.log('BABEL loaded')
  for(const {id,idea} of work){
    const start=performance.now()
    const r=await m.createCompletion({prompt:idea,temperature:0.68,top_p:0.89,top_k:32,repeat_penalty:1.13,seed:41000+id,logprobs:6,max_tokens:82})
    await window.store({id,idea,text:idea+r.choices[0].text,probs:r.choices[0].logprobs?.content,tokens:r.usage.completion_tokens,ms:Math.round(performance.now()-start)})
  }
 },work)
}finally{await b.close();s.close()}
