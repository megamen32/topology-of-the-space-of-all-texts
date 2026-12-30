// The 128 equally priced initial choices occupy the seven low bits.
export const limit=1n<<32768n
export const width=32768-7
function binomial(n,k,rank=null){
  let base=0n,ways=1n,i=0
  while(rank===null?i<k:rank>=base+ways){
    if(i===n)throw RangeError('Номер за пределами издания')
    base+=ways
    ways=ways*BigInt(n-i)/BigInt(++i)
  }
  return {base,ways,k:i}
}
// Count masks by splitting at the next zero or one. At each split the
// zero subtree contains C(n-1,k) = C(n,k)*(n-k)/n leaves.
function walk(bits,k,ways,index=null){
  const encoding=index===null
  let offset=index??0n
  for(let i=0;k;i++){
    const n=bits.length-i
    const zero=ways*BigInt(n-k)/BigInt(n)
    if(encoding?bits[i]:offset>=zero){
      if(encoding)offset+=zero
      else {bits[i]=1;offset-=zero}
      ways-=zero
      k--
    }else ways=zero
  }
  return offset
}
export function pack(bits){
  const k=bits.reduce((a,b)=>a+b,0)
  const {base,ways}=binomial(bits.length,k)
  return base+walk(bits,k,ways)
}
export function unpack(rank,n=width){
  const {base,ways,k}=binomial(n,0,rank)
  const bits=new Uint8Array(n)
  walk(bits,k,ways,rank-base)
  return bits
}
export async function engine(binary,data,alphabet,order=null){
  const {instance:{exports:m}}=await WebAssembly.instantiate(binary)
  if(data.byteLength>m.capacity()||new Set(alphabet).size!==256)throw Error('Ошибка данных издания')
  new Uint8Array(m.memory.buffer,m.corpus(),data.byteLength).set(new Uint8Array(data))
  if(!m.train(data.byteLength))throw Error('Модель не загружена')
  const keys=order?.map(x=>x.branch)??Array.from({length:128},(_,i)=>i)
  if(keys.length!==128||new Set(keys).size!==128||keys.some(x=>!Number.isInteger(x)||x<0||x>127))throw Error('Повреждён индекс')
  const page=new Uint8Array(m.memory.buffer,m.buffer(),4096)
  const code=new Uint8Array(m.memory.buffer,m.code(),32768)
  const bits=code.subarray(7)
  const indices=new Map(alphabet.map((a,i)=>[a,i]))
  function read(rank){
    m.transduce(0)
    return {neural:rank<128n?order?.[Number(rank)].bits:null,text:Array.from(page,i=>alphabet[i]).join(''),rank,k:bits.reduce((a,b)=>a+b,0)}
  }
  function open(rank){
    if(rank<0n||rank>=limit)throw RangeError('Номер должен быть от 0 до 2³²⁷⁶⁸ − 1')
    const key=keys[Number(rank&127n)]
    for(let i=0;i<7;i++)code[i]=(key>>i)&1
    bits.set(unpack(rank>>7n))
    return read(rank)
  }
  function encode(input){
    const chars=[...input]
    if(chars.length>4096)throw RangeError('На странице помещается 4096 знаков')
    page.fill(0)
    chars.forEach((c,i)=>{
      if(!indices.has(c))throw Error('В алфавите нет знака «'+c+'» на позиции '+(i+1))
      page[i]=indices.get(c)
    })
    m.transduce(1)
    return input+' '.repeat(4096-chars.length)
  }
  function rank(){
    let key=0
    for(let i=0;i<7;i++)key|=code[i]<<i
    return pack(bits)*128n+BigInt(keys.indexOf(key))
  }
  function find(input){
    const text=encode(input)
    return {text,rank:rank(),k:bits.reduce((a,b)=>a+b,0)}
  }
  // The opening eight characters have a separate permutation. Later positions
  // can be inspected directly by decoding their all-zero (first choice) byte.
  function trace(prefix,variants){
    const i=[...prefix].length
    if(i<8||i>=4096)throw RangeError('Выберите от 8 до 4095 знаков.')
    encode(prefix)
    code.fill(0,8*i,8*i+8)
    m.transduce(0)
    const predicted=alphabet[page[i]]
    return [...new Set([predicted,...variants])].map(char=>{
      if(!indices.has(char))throw RangeError('Выберите знак из алфавита.')
      const result=find(prefix+char)
      const binary=code.slice(8*i,8*i+8).reverse().join('')
      return {...result,char,bits:binary}
    })
  }
  function score(input){
    encode(input)
    return bits.reduce((a,b)=>a+b,0)
  }
  function layer(k,seed){
    if(!Number.isInteger(k)||k<0||k>width)throw RangeError()
    code.fill(0)
    for(let i=0;i<7;i++)code[i]=(keys[seed]>>i)&1
    for(let i=0;i<k;i++)bits[(i*8192+83)%width]=1
    return read(rank())
  }
  function cached(rank,bytes){
    const {k}=binomial(width,0,rank>>7n)
    return {text:Array.from(bytes,i=>alphabet[i]).join(''),rank,k,neural:order[Number(rank)]?.bits,cached:true}
  }
  const encodePage=text=>Uint8Array.from([...text],c=>indices.get(c))
  return {open,find,trace,score,layer,alphabet,cached,encodePage}
}

export async function loadEdition(){
  const files=await Promise.all(['language.wasm','language.bin','letters.json','neural-order.json'].map(async file=>{
    const r=await fetch(new URL(file,import.meta.url))
    if(!r.ok)throw Error('Не удалось загрузить библиотеку. Обновите страницу.')
    return file.endsWith('json')?r.json():r.arrayBuffer()
  }))
  return engine(...files)
}
