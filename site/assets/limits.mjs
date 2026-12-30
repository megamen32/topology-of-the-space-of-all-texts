// Extensive quantities stay in base-10 logarithms, including times in seconds.
const log=Math.log10
export const year=log(31557600)
export const targets={second:0,year,age:year+log(13.8e9),holes:year+100}
export const objects=[
  {id:'atom',name:'Атом',d:1e-10,label:'0,1 нм'},
  {id:'apple',name:'Яблоко',d:.08,label:'8 см'},
  {id:'city',name:'Город',d:2e4,label:'20 км'},
  {id:'moon',name:'Луна',d:3474800,label:'3475 км'},
  {id:'earth',name:'Земля',d:12742000,label:'12 742 км'},
  {id:'sun',name:'Солнце',d:1.3927e9,label:'1,39 млн км'},
  {id:'galaxy',name:'Галактика',d:946073047258080000000,label:'100 тыс. св. лет'}
]
const c=299792458,h=6.62607015e-34,G=6.67430e-11
const T=300,k=1.380649e-23,sigma=5.670374419e-8
const bit=log(k*T*Math.LN2)
const cooling=bit-log(Math.PI*sigma*T**4)
const collapse=log(G*h/c**4)
export function rateFor(obj){
  const d=log(obj.d)
  return Math.min(2*d-cooling,d-collapse)
}
const span=4096*log(256)
export function speed(x){
  return x<=72?x:72*(span/72)**((x-72)/28)
}
export function position(rate){
  return rate<=72?rate:72+28*log(rate/72)/log(span/72)
}
export function estimate(n,rate,deadline){
  const total=n*log(256),seconds=total-rate
  const heat=(rate+cooling)/2,gravity=rate+collapse
  const diameter=Math.max(heat,gravity)
  const fit=Math.max(0,Math.min(n,Math.floor((deadline+rate)/log(256)+1e-10)))
  const transit=diameter-log(2*c)
  return {seconds,fit,needed:total-deadline,diameter,volume:log(Math.PI/6)+3*diameter,
    heat,gravity,energy:rate+log(h/4),power:rate+bit,transit,impossible:transit>seconds}
}
