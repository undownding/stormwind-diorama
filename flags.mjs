// Sculta uses (east, north, up). Both standards fly west, as do the square sails.
// The anchor and size are shared across the individual GLB cloth and trim meshes.
const {sin,cos,PI}=Math
const s=1.934*.648
const flags={
  flagKeep:{x:25+2.206*sin(52*PI/180),top:4+20.154+3.053+3.958*1.046+1.95*s,
    length:2.63*s,height:s,notch:.15,phase:.22,hz24:[16,33],material:'blue'},
  flagCommand:{x:26.23,top:11.866,length:1.734,height:.667,notch:.232,
    phase:2.53,hz24:[24,49],material:'red'}
}
const gap=.106
const sag=u=>.083*u**1.49+.026*sin(PI*u)
const taper=u=>1-.24*u

export function flagFor(name){
  return /^(?:landmarks|oldtown)_(flagKeep|flagCommand)_\d+$/.exec(name)?.[1]??null
}

// Up to six distinct materials/trim pieces can share the same pinned frame.
export function roofFlag(g,id,[x,y,top],parent){
  const {length:L,height:H,notch,phase,material}=flags[id]
  const vec=p=>'('+p.map(v=>+v.toFixed(6))+')'
  const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
  const end=v=>1-notch*(1-Math.abs(2*v-1))
  function point(u,v){
    const crease=.021*sin(8*u+phase+.56*v)+.005*sin(19*u+2.5*v)
    return [x-gap-L*u,y+L*u*crease,top-H*v*taper(u)-L*sag(u)]
  }
  // Two rings on the halyard bridge the clearance from mast to reinforced hoist.
  for(const v of [.08,.92]){
    const z=top-v*H
    g.cyl('brass',x,y,z,.075,.037,12)
    g.beam('gold',[x-.058,y,z],[x-gap,y,z],.015,8)
  }
  g.group(id)
  const sheet=(m,rows,thickness)=>{
    const grid=rows.map(r=>'['+r.map(vec)+']')
    g.raw(m,'sheet(['+grid+'],t='+thickness+') | smooth(angle=62)')
  }
  const edge=(pts,r)=>g.raw('gold','tube(['+pts.map(vec)+'],r='+r+',segs=8) | smooth(angle=60)')
  // Keep a common row through the reentrant corner of the swallowtail.
  sheet(material,samples(16,v=>samples(36,u=>point(u*end(v),v))),.013)
  if(id==='flagKeep'){
    for(const v of [0,1]){
      edge(samples(36,u=>point(u,v)),.026)
      edge(samples(8,t=>{const w=v+(.5-v)*t;return point(end(w),w)}),.024)
    }
  }else{
    // The diamond is inlaid into the cloth, with the same motion on both faces.
    sheet('gold',samples(12,t=>{
      const width=.004+.124*(1-Math.abs(2*t-1))
      return samples(10,u=>point(.249+width*(u*2-1),.16+.68*t))
    }),.024)
  }
  g.group(parent)
}

// The two sine/cosine pairs are travelling waves, sampled identically in
// the live viewer and GLB clip. The shorter flag flutters at a higher rate.
export function flagWeights(id,t){
  const [p,q]=flags[id].hz24,a=(t%24)*PI/12
  // Both roofs share a prevailing wind. The free hem lags the gust,
  // with the small pennant responding more quickly than the tower flag.
  const response=id==='flagCommand'?.31:.52
  const gust=.16*sin(3*a-response)+.079*sin(7*a-response*2)
  const drive=p*a+1.15*sin(3*a-response)+.24*sin(7*a-response*2)
  const flutter=q*a+1.61*sin(3*a-1.4*response)
  const billow=.79+gust,ripple=.71+gust+.08*cos(9*a)
  return [billow*cos(drive),billow*sin(drive),ripple*cos(flutter),ripple*sin(flutter)]
}

export function flagDeltas(id,pts){
  const {x,top,length:L,height:H,phase}=flags[id]
  const out=Array.from({length:4},()=>new Float32Array(pts.length))
  const clamp=x=>Math.max(0,Math.min(1,x))
  for(let i=0;i<pts.length;i+=3){
    // glTF basis: X east, Y up, Z south. Recover material coordinates from
    // the resting surface, independent of the mesh's tessellation or material.
    const u=clamp((x-gap-pts[i])/L)
    if(u<.013)continue
    const v=clamp((top-pts[i+1]-L*sag(u))/(H*taper(u)))
    const free=(u-.013)/.987
    const wave=(j,p,amp,lift,draw)=>{
      const a=sin(p)*amp,b=cos(p)*amp
      out[j][i]=draw*b
      out[j+1][i]=draw*a
      out[j][i+1]=lift*b
      out[j+1][i+1]=lift*a
      out[j][i+2]=a
      out[j+1][i+2]=-b
    }
    // A slight shortening as the fabric rises keeps the free tips from
    // moving like a rigid sheet. The lower trailing point flaps more freely.
    wave(0,6.34*u+.42*v+phase,L*.102*free**1.12,.316,.084)
    wave(2,13.42*u-.87*v+phase*2.12,L*(.017+.015*v)*free**1.57,-.46,-.078)
  }
  return out
}
