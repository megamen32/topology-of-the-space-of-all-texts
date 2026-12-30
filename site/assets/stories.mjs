export function contextText(input,scope='page'){
  if(scope==='page')return input
  // A trailing separator introduces the next paragraph. Retain the last
  // nonempty paragraph as a prompt rather than sending only whitespace.
  const text=input.trimEnd()
  const at=text.lastIndexOf('\n\n')
  return at<0?input:input.slice(at+2)
}
export function allowed(text,alphabet){
  return Array.from(text,c=>alphabet.has(c)?c:' ').join('')
}

// Qwen3.5 Base has no BOS. The hybrid recurrent state cannot be rewound
// to the shared prefix like an ordinary attention cache.
export function isQwen35(model){
  return model.getModelMetadata?.().meta?.['general.architecture']==='qwen35'
}

export async function complete(model,{prefix,scope,alphabet,signal,cache={},fill=false,
  temp=0.76,progress=()=>{},context=()=>{}}){
  signal.throwIfAborted()
  const room=4096-[...prefix].length
  if(room<=0)return ''
  const info=model.getLoadedContextInfo()
  const windowSize=Math.min(info.n_ctx,info.n_ctx_train||info.n_ctx)
  const prompt=contextText(prefix,scope)
  const tokens=await model.tokenize(prompt,false)
  const hybrid=isQwen35(model)
  if(!hybrid&&model.getBOS()>=0)tokens.unshift(model.getBOS())
  const history=tokens.slice(-windowSize)
  if(!history.length)throw Error('Напишите начало текста.')
  context(history.length,tokens.length)
  const options={temp,top_p:0.91,top_k:44,penalty_repeat:1.13,penalty_last_n:80}
  if(fill&&model.getEOS?.()>=0)options.logit_bias=[{token:model.getEOS(),bias:-100}]
  async function prime(){
    signal.throwIfAborted()
    // Within a single job, replay the last shared token to refresh the logits.
    let keep=0
    while(!hybrid&&keep<history.length-1 && cache.tokens?.[keep]===history[keep])keep++
    if(keep){
      try{await model.kvRemove(keep,-1)}catch{keep=0}
    }
    if(!keep)await model.kvClear()
    await model.samplingInit(options)
    await model.samplingAccept(history)
    await model.decode(history.slice(keep),{abortSignal:signal})
    cache.tokens=history.slice()
  }
  await prime()
  const decoder=new TextDecoder()
  let suffix='',size=0,restarts=0
  for(let i=0;i<(fill?room*4+32:76);i++){
    signal.throwIfAborted()
    const {token,piece}=await model.samplingSample()
    signal.throwIfAborted()
    if(model.isTokenEOG(token)){
      if(!fill||++restarts>4)break
      history.push(...await model.tokenize('\n\n',false))
      history.splice(0,Math.max(0,history.length-windowSize))
      const sep='\n\n'.slice(0,room-size)
      suffix+=sep
      size+=sep.length
      if(size>=room)break
      await prime()
      continue
    }
    const emitted=allowed(decoder.decode(piece,{stream:true}),alphabet)
    const chars=[...emitted].slice(0,room-size)
    suffix+=chars.join('')
    size+=chars.length
    if(i%3===0||size===room)progress(suffix)
    if(size===room || (!fill&&size>=55&&/[.!?…][»”"]?\s*$/.test(suffix)))break
    history.push(token)
    if(history.length>windowSize){
      history.splice(0,Math.ceil(windowSize/4))
      await prime()
    }else{
      await model.samplingAccept([token])
      await model.decode([token],{abortSignal:signal})
    }
  }
  return suffix
}
