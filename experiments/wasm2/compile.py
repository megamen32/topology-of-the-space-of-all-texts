"""Freeze the conditional symbol order. Training is offline, integer inference in WASM."""
from pathlib import Path
from collections import Counter, defaultdict
import sys, re, math, json, gzip

assets=Path('site/assets')
alphabet=json.loads((assets/'letters.json').read_text())
index={c:i for i,c in enumerate(alphabet)}
def encode(text):
    return bytes(index.get(c,0) for c in text)

def literature():
    # Hold out [5300000,7000000) for independent Russian prose tests.
    with open('datasets/cache_v1/normalized.txt') as f:
        text=encode(f.read(5300000))
    for size,cutoff in [(0,1),(1,1),(2,1),(3,3),(4,9),(5,16),(6,24)]:
        counts=Counter(text[i:i+size+1] for i in range(len(text)-size))
        rows=defaultdict(Counter)
        for seq,n in counts.items():
            if n>=cutoff: rows[seq[:-1]][seq[-1]]=n
        for key,row in rows.items():
            # Preserve the highest probability alternatives for each suffix.
            yield key,bytes(sorted(row,key=lambda x:(-row[x],x))[:24])

def compile_literature(file):
    with gzip.open(file,'wb') as f:
        for key,choices in literature():
            f.write(bytes([len(key)])+key+bytes([len(choices)])+choices)

def unpack(file):
    data=gzip.open(file,'rb').read()
    i=0
    while i<len(data):
        n=data[i]
        k=data[i+1:i+1+n]
        i+=n+1
        m=data[i]
        yield k,data[i+1:i+1+m]
        i+=m+1

def samples(folder):
    for f in sorted(folder.glob('*.json'),key=lambda f:int(f.stem)):
        result=json.loads(f.read_text())
        text=result['text'].strip()
        clean=' '.join(text.split())
        last=max(clean.rfind(c) for c in '.!?…»')
        if last<100 or '<' in text or not text.startswith(result['idea']): continue
        if re.search('[a-zA-Z]|[0-9]{3}|\*',clean[:last+1]): continue
        words=clean[:last+1].lower().split()
        if len(set(zip(words,words[1:])))<len(words)*0.86:continue
        clean=clean[:last+1]
        page=encode(clean)
        if len(set(page[i:i+16] for i in range(len(page)-15)))!=len(page)-15:continue
        if clean.count('«')!=clean.count('»') or clean.count('(')!=clean.count(')'):continue
        if clean.count('...')>1 or clean.count(' - ')>3:continue
        if b'\x00\x00' in page:continue
        probs=result['probs']
        # Use byte offsets so that a split UTF-8 token never shifts a later target.
        raw=text.encode()
        off=len(result['idea'].encode())
        observations=[]
        for token in probs:
            if off>=len(raw):break
            piece=bytes(token['bytes'] or [])
            if not raw.startswith(piece,off):break
            try:
                pos=len(re.sub(r'\s+',' ',raw[:off].decode()))
                for alt in token['top_logprobs']:
                    word=bytes(alt['bytes'] or []).decode(errors='ignore')
                    if word and word[0] in index:
                        observations.append((pos,index[word[0]],math.exp(alt['logprob'])))
            except UnicodeDecodeError:pass
            off+=len(piece)
        if not observations:continue
        cost=-sum(t['logprob'] for t in probs)/len(probs)
        yield cost,page,observations

def build(base,sources,out):
    table=dict(unpack(base))
    # Keep the modal continuation and the teacher's alternative probabilities.
    counts=defaultdict(Counter)
    beginnings={}
    for cost,page,observations in sorted(sources,key=lambda x:x[0]):
        beginnings.setdefault(page[:8],cost)
        seq=page+bytes([33,33])
        for i in range(8,len(seq)):
            for size in (8,12,18,24):
                if i>=size:counts[seq[i-size:i]][seq[i]]+=1
        for i,symbol,weight in observations:
            for size in (8,12,18,24):
                if size<=i<len(page):counts[seq[i-size:i]][symbol]+=weight
    print('usable openings',len(beginnings))
    if len(beginnings)<128:raise ValueError('need more distinct prefixes')
    for key,row in counts.items():
        table[key]=bytes(sorted(row,key=lambda x:(-row[x],x))[:16])
    with out.open('wb') as f:
        f.write(b'BB\x02\x00')
        f.write(b''.join(list(beginnings)[:128]))
        for k,v in sorted(table.items()):
            f.write(bytes([len(k)])+k+bytes([len(v)])+v)
    print(len(table),'rows',out.stat().st_size,'bytes')

if __name__=='__main__':
    base=Path(sys.argv[1])
    if not base.exists():compile_literature(base)
    if len(sys.argv)>2:
        build(base,list(samples(Path(sys.argv[2]))),assets/'language.bin')
