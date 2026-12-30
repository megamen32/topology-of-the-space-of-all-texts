import assert from 'node:assert/strict'
import {estimate,targets,objects,rateFor,position,speed} from '../site/assets/limits.mjs'
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b)
const million=estimate(4096,6,targets.age)
assert.equal(million.fit,9)
close(million.seconds,4096*Math.log10(256)-6)
close(million.diameter,-8.850608314877018)
close(million.volume,Math.log10(Math.PI/6)+3*million.diameter)
assert.equal(estimate(4096,6,targets.holes).fit,47)
assert.equal(estimate(4096,6,targets.second).fit,2)
assert.equal(estimate(4096,6,targets.year).fit,5)
assert.equal(objects.length,7)
for(const obj of objects){
  const r=rateFor(obj)
  close(estimate(4096,r,targets.age).diameter,Math.log10(obj.d))
  close(speed(position(r)),r)
}
for(const n of [1,9,10,33,34,4096]){
  for(const deadline of Object.values(targets)){
    const r=estimate(n,6,deadline).needed
    const exact=estimate(n,r,deadline)
    close(exact.seconds,deadline)
    assert.equal(exact.fit,n)
    assert.equal(estimate(n,r-.001,deadline).fit,n-1)
    if(n===4096)assert(exact.impossible)
  }
}
for(const f of [0,6,71.9,72,80,900,9864.1])close(speed(position(f)),f)
console.log('Transfer, search horizons, seven sizes and both slider directions OK')
