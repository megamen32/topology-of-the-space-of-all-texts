"""HTTP and SQLite adapter for the public V2 reader, sharing its WASM predictor."""
import atexit, json, math, sqlite3, threading
from contextlib import closing
from pathlib import Path
from flask import abort, request, Response

# 1,966,080,000 bytes. Reserve space for transient SQLite metadata.
LIMIT=480000
class Pool:
    def __init__(self,assets,path,limit):
        import wasmtime as w
        self.lock=threading.Lock()
        self.path=path
        self.limit=limit
        self.store=w.Store()
        atexit.register(self.store.engine.close)
        atexit.register(self.store.close)
        module=w.Module.from_file(self.store.engine,str(assets/'language.wasm'))
        self.fn=w.Instance(self.store,module,[]).exports(self.store)
        self.memory=self.fn['memory']
        self.keys=[x['branch'] for x in json.loads((assets/'neural-order.json').read_text())]
        data=(assets/'language.bin').read_bytes()
        self.memory.write(self.store,data,self.fn['corpus'](self.store))
        if self.fn['train'](self.store,len(data))!=1: raise ValueError('Invalid edition')
        self.path.parent.mkdir(parents=True,exist_ok=True)
        with closing(self.connect()) as db:
            db.executescript('''CREATE TABLE IF NOT EXISTS pages (
            number INTEGER PRIMARY KEY, content BLOB NOT NULL CHECK(length(content)=4096),
            hits INTEGER NOT NULL DEFAULT 0, touched INTEGER NOT NULL DEFAULT(CAST(strftime('%s','now') AS INTEGER)));
            CREATE INDEX IF NOT EXISTS popular ON pages(hits,touched);''')
    def connect(self):
        db=sqlite3.connect(self.path,timeout=2,isolation_level=None)
        db.execute('PRAGMA page_size=4096')
        db.execute('PRAGMA journal_mode=memory')
        db.execute('PRAGMA temp_store=memory')
        db.execute('PRAGMA max_page_count='+str(self.limit))
        return db
    def decode(self,rank):
        # Unrank the sparse mask by binary search. Signed 63-bit addresses
        # only require a few one bits, regardless of the total page length.
        offset,branch=divmod(rank,128)
        n,k=32761,0
        while offset>=math.comb(n,k):
            offset-=math.comb(n,k)
            k+=1
        mask=bytearray(32768)
        for i in range(7):mask[i]=(self.keys[branch]>>i)&1
        while k:
            lo,hi=k-1,n
            while hi-lo>1:
                mid=(lo+hi)//2
                if math.comb(mid,k)<=offset:lo=mid
                else:hi=mid
            mask[32767-lo]=1
            offset-=math.comb(lo,k)
            n,k=lo,k-1
        with self.lock:
            self.memory.write(self.store,mask,self.fn['code'](self.store))
            self.fn['transduce'](self.store,0)
            start=self.fn['buffer'](self.store)
            return bytes(self.memory.read(self.store,start,start+4096))
    def get(self,number):
        with closing(self.connect()) as db:
            row=db.execute("""UPDATE pages SET hits=min(hits+1,255),
              touched=strftime('%s','now') WHERE number=? RETURNING content""",(number,)).fetchone()
            return row[0] if row else None
    def put(self,number,data):
        if self.decode(number)!=data:return False
        with closing(self.connect()) as db:
            db.execute('BEGIN IMMEDIATE')
            if not db.execute('SELECT 1 FROM pages WHERE number=?',(number,)).fetchone():
                pages=db.execute('PRAGMA page_count').fetchone()[0]
                free=db.execute('PRAGMA freelist_count').fetchone()[0]
                if pages-free>=self.limit-12:
                    db.execute('DELETE FROM pages WHERE number IN (SELECT number FROM pages ORDER BY hits,touched,number LIMIT 8)')
                db.execute('INSERT INTO pages(number,content) VALUES (?,?)',(number,data))
            db.commit()
            return True

def bind(app,assets,path=None,limit=LIMIT):
    p=Pool(assets,path or Path.home()/'.local/state/babel/reader-v2.sqlite3',limit)
    @app.route('/api/pages/v2/<number>',methods=['GET','PUT'])
    def exchange(number):
        if not number.isascii() or not number.isdigit() or len(number)>19 or int(number)>=2**63:abort(404)
        key=int(number)
        if request.method=='PUT':
            if request.content_length!=4096 or request.mimetype!='application/octet-stream':abort(400)
            if not p.put(key,request.get_data()):abort(422)
            return '',204
        data=p.get(key)
        if data is None:return '',204
        return Response(data,mimetype='application/octet-stream',headers={'Cache-Control':'no-store'})
    return p
