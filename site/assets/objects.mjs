// Miniature silhouettes are dimension presets, not drawn to scale.
export function illustration(id){
  const colors={
    atom:['#c9ffff','#539ddb','#122b72'],apple:['#ffce99','#e25736','#6e101b'],
    city:['#f5d399','#ad8043','#453f48'],moon:['#fffcdc','#b7b2a7','#30313c'],
    earth:['#a4f6fd','#387cb7','#10183b'],sun:['#fff8cd','#ffbe38','#df5520'],
    galaxy:['#fff7dd','#bae3ff','#9681c9']
  }
  const [a,b,c]=colors[id]
  const fill='url(#paint-'+id+')'
  const orb=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
  let seed=127
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  let art=''
  if(id==='atom'){
    art=repeat(3,i=>'<g transform="rotate('+60*i+' 50 50)"><ellipse cx="50" cy="50" rx="43" ry="15" stroke="#8bdafd" fill="none" stroke-width="1.4"/>'+orb(i===0?7:93,50,4)+'</g>')+orb(50,50,12)
  }else if(id==='apple'){
    art='<path d="M50 37Q50 19 42 13" fill="none" stroke="#c89c5b" stroke-width="4"/><path d="M50 27Q53 6 77 9Q72 26 50 27" fill="#9ea356"/><path d="M50 33C9 10 5 64 34 85Q40 90 50 86Q60 90 66 85C94 61 91 9 50 33" fill="'+fill+'"/><path d="M28 52Q28 40 36 39" stroke="#fff1cd99" fill="none" stroke-width="4" stroke-linecap="round"/>'
  }else if(id==='city'){
    art='<path d="M6 81H94M49 10V36" stroke="#edc17a" stroke-width="2"/>'+repeat(6,i=>{
      const h=[27,52,66,34,44,21][i]
      return '<rect width="13" height="'+h+'" x="'+(8+14*i)+'" y="'+(80-h)+'" fill="'+fill+'"/>'+repeat(Math.floor(h/7)*2,j=>'<rect width="3" height="3" x="'+(11+i*14+(j%2)*5)+'" y="'+(73-Math.floor(j/2)*7)+'" fill="'+(random()<.7?'#453829':'#fff4c4')+'"/>')
    })
  }else if(id==='galaxy'){
    art='<g transform="rotate(-32 50 50) translate(50 50) scale(1 .56)">'+repeat(450,i=>{
      const r=random()*46,t=r/9+(i%3)*Math.PI*2/3+random()*.72
      return '<circle cx="'+(r*Math.cos(t)).toFixed(1)+'" cy="'+(r*Math.sin(t)).toFixed(1)+'" r="'+(.4+random()*1.7).toFixed(1)+'" fill="'+[a,b,c][i%3]+'" opacity=".65"/>'
    })+orb(0,0,10)+'</g>'
  }else{
    art=orb(50,50,37)
    if(id==='earth')art+='<path d="M19 30L34 18 42 23 38 32 28 39 29 47 43 50 49 62 38 79 32 63 29 53 19 44Z M53 25L63 16 77 28 74 40 63 35 58 41 70 46 72 56 60 72 54 55 46 50 49 39 59 34Z" fill="#86ac71"/><path d="M34 22Q47 11 63 19L56 25 43 24ZM26 51Q32 57 59 49Q41 58 26 51" fill="#e1fcffbb"/>'
    else if(id==='moon')art+='<g fill="#4a465044">'+repeat(28,()=>{const r=random()*31,t=random()*6.28;return '<circle cx="'+(50+r*Math.cos(t)).toFixed(1)+'" cy="'+(50+r*Math.sin(t)).toFixed(1)+'" r="'+(1+random()*4).toFixed(1)+'"/>'})+'</g>'
    else art+=repeat(30,i=>'<path transform="rotate('+i*12+' 50 50)" d="M50 10V'+(i%2?7:3)+'" stroke="#ffb33a" stroke-width="2"/>')
  }
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="paint-'+id+'" cx=".34" cy=".29" r=".72"><stop stop-color="'+a+'"/><stop offset=".54" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient></defs>'+art+'</svg>'
}
