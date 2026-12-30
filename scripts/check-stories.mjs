import assert from 'node:assert/strict'
import {contextText,allowed,complete} from '../site/assets/stories.mjs'
import {measure} from '../site/assets/neural.mjs'
const input='Это первая часть.\n\nЗдесь я пишу'
assert.equal(contextText(input,'page'),input)
assert.equal(contextText(input,'paragraph'),'Здесь я пишу')
assert.equal(contextText(input+'\n\n','paragraph'),'Здесь я пишу\n\n')
assert.equal(allowed('😂А🪐б',new Set(['😂','А','б'])), '😂А б')
const prompts=[]
let clear=0
const model={
 tokenize:async text=>{prompts.push(text);return [2,3]},
 getBOS:()=>1, kvClear:async()=>clear++,
 decode:async()=>{},getLogits:async()=>[{token:2,p:.25},{token:3,p:.5}],
 samplingInit:async()=>{},samplingAccept:async()=>{},isTokenEOG:()=>false,
 samplingSample:async()=>({token:4,piece:new TextEncoder().encode(' 😂')}),
 getLoadedContextInfo:()=>({n_ctx:4096})
}
assert.equal((await measure(model,input)).bits,3)
assert.equal(clear,1)
assert.equal((await measure(model,input,undefined,undefined,'paragraph')).bits,6)
assert.equal(clear,3)
const prefix='а'.repeat(4090)+'\n\nЯ'
const opts={prefix,scope:'paragraph',alphabet:new Set(' 😂Яа\n'),signal:new AbortController().signal}
const suffix=await complete(model,opts)
assert.equal(prompts.at(-1),'Я')
assert.equal([...(prefix+suffix)].length,4096)
assert(suffix.startsWith(' 😂'))
assert.equal(await complete(model,{...opts,prefix:'а'.repeat(4096)}),'')
await assert.rejects(complete(model,{...opts,signal:AbortSignal.abort()}),{name:'AbortError'})
console.log('context selection, full page vs paragraphs, Unicode fitting, abort OK')
const cache={},decodes=[]
model.decode=async tokens=>decodes.push(tokens.slice())
model.kvRemove=async (n,discard)=>{assert.equal(n,2);assert.equal(discard,-1)}
for(let i=0;i<2;i++)await complete(model,{...opts,cache})
assert.equal(decodes.filter(d=>d.length===3).length,1)
const shifted=[]
await measure({...model,tokenize:async()=>Array(12).fill(2),getLoadedContextInfo:()=>({n_ctx:6}),
  decode:async(tokens,opts)=>{if(opts.skipLogits)shifted.push(tokens)}},input)
assert.deepEqual(shifted,[[2,2,2],[2,2,2]])
console.log('common prefix reuse, overlapping windows OK')
const contexts=[]
const qwen={...model,getBOS:()=>11,getEOS:()=>248044,
  getModelMetadata:()=>({meta:{'general.architecture':'qwen35'}}),
  decode:async t=>contexts.push(t.slice())}
const branches={}
for(let i=0;i<2;i++)await complete(qwen,{...opts,cache:branches})
assert.deepEqual(contexts,[[2,3],[4],[2,3],[4]])
contexts.length=0
await measure(qwen,input)
assert.deepEqual(contexts,[[248044],[2]])
console.log('Qwen3.5 starts at a document boundary and replays each branch')
