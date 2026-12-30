from pathlib import Path
import tempfile,sys
from flask import Flask
sys.path.insert(0,'experiments')
from reader_pool import bind
with tempfile.TemporaryDirectory() as tmp:
    path=Path(tmp)/'pool.db'
    app=Flask(__name__)
    pool=bind(app,Path('site/assets'),path,60)
    c=app.test_client()
    url='/api/pages/v2/'
    def put(i):
        data=pool.decode(i)
        r=c.put(url+str(i),data=data,content_type='application/octet-stream')
        assert r.status_code==204,r.data
        return data
    assert c.get(url+'0').status_code==204
    assert c.put(url+'0',data=b'0'*4096,content_type='application/octet-stream').status_code==422
    for i in range(25):put(i)
    for _ in range(8):assert c.get(url+'0').data==pool.decode(0)
    for i in range(25,160):put(i)
    assert c.get(url+'0').data==pool.decode(0)
    assert c.get(url+'20').status_code==204
    assert c.get(url+'159').data==pool.decode(159)
    assert c.get(url+str(2**63)).status_code==404
    assert path.stat().st_size<=60*4096
    print('verified writes, eviction, hot keys and hard disk cap')
