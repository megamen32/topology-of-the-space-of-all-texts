const length=4096, n=length-2
export const limit=1n<<32768n

// Each shell has C(n,k) position sets and 255^k nonzero values.
function shell(size,k=0,address=null){
  let base=0n,count=1n,ways=1n,weight=0
  while(address===null ? weight<k : address>=base+count){
    if(weight>=size) throw RangeError('Адрес вне библиотеки')
    base+=count
    const a=BigInt(size-weight), b=BigInt(++weight)
    ways=ways*a/b
    count=count*a*255n/b
  }
  return {weight,base,ways}
}

// Lexicographic split by the next position being empty or occupied.
// Skip whole subtrees with Pascal's identity, never enumerate pages.
function positions(bytes,remaining,ways,index=null){
  const writing=index===null
  let offset=index??0n
  for(let i=0;i<bytes.length && remaining;i++){
    const total=bytes.length-i
    const zero=ways*BigInt(total-remaining)/BigInt(total)
    if(writing ? bytes[i]!==0 : offset>=zero){
      if(writing) offset+=zero
      else {offset-=zero; bytes[i]=1}
      ways-=zero
      remaining--
    }else ways=zero
  }
  return offset
}
export function pack(bytes){
  let values=0n,k=0
  for(const x of bytes) if(x){values=values*255n+BigInt(x-1); k++}
  const {base,ways}=shell(bytes.length,k)
  return base+values*ways+positions(bytes,k,ways)
}
export function unpack(address,size=n){
  const {weight,base,ways}=shell(size,0,address)
  let values=(address-base)/ways
  const bytes=new Uint8Array(size)
  positions(bytes,weight,ways,(address-base)%ways)
  for(let i=size-1;i>=0;i--) if(bytes[i]){
    bytes[i]+=Number(values%255n)
    values/=255n
  }
  return bytes
}

export async function engine(binary,data,alphabet){
  if(data.byteLength!==101*length || new Set(alphabet).size!==256) throw Error('Ошибка данных издания')
  const {instance:{exports:m}}=await WebAssembly.instantiate(binary)
  new Uint8Array(m.memory.buffer,m.corpus(),data.byteLength).set(new Uint8Array(data))
  m.train()
  const page=new Uint8Array(m.memory.buffer,m.buffer(),length)
  const indices=new Map(alphabet.map((a,i)=>[a,i]))
  function open(rank){
    if(rank<0n || rank>=limit) throw RangeError('Номер должен быть от 0 до 2³²⁷⁶⁸ − 1')
    const corrections=unpack(rank>>16n)
    page.set(corrections.subarray(0,87))
    page.set(corrections.subarray(87),88)
    m.transduce(0,Number(rank&65535n))
    return {text:Array.from(page,i=>alphabet[i]).join(''),rank,k:corrections.filter(Boolean).length}
  }
  function find(input){
    const chars=[...input]
    if(chars.length>length) throw RangeError('На странице помещается 4096 знаков')
    const bad=chars.findIndex(c=>!indices.has(c))
    if(bad>=0) throw Error('В алфавите нет знака «'+chars[bad]+'» на позиции '+(bad+1))
    page.fill(0)
    page.set(chars.map(c=>indices.get(c)))
    const key=m.transduce(1,0)
    const corrections=new Uint8Array(n)
    corrections.set(page.subarray(0,87))
    corrections.set(page.subarray(88,4095),87)
    return {text:input+' '.repeat(length-chars.length),rank:pack(corrections)*65536n+BigInt(key),k:corrections.filter(Boolean).length}
  }
  // Walk a reproducible path through every shell with the same anchor.
  function layer(k,seed){
    const changes=new Uint8Array(n)
    for(let i=0;i<k;i++) changes[(i*1583+31)%n]=1+(i*137)%255
    return open(pack(changes)*65536n+BigInt(seed))
  }
  return {open,find,alphabet,layer}
}
