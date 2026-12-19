import {Vector3} from 'three'

// Sculta uses (east, north, up). Both standards fly west, as do the square sails.
// The anchor and size are shared across the individual GLB cloth and trim meshes.
const {sin,cos,PI}=Math
const s=1.934*.648
const flags={
  flagKeep:{x:25+2.206*sin(52*PI/180),top:4+20.154+3.053+3.958*1.046+1.95*s,
    length:2.63*s,height:s,notch:.15,phase:.22,hz24:[16,33],material:'lionCloth'},
  flagCommand:{x:26.23,top:11.866,length:1.734,height:.667,notch:.232,
    phase:2.53,hz24:[24,49],material:'red'}
}
const gap=.106
const clamp=x=>Math.max(0,Math.min(1,x))
const sag=u=>.083*u**1.49+.026*sin(PI*u)
const taper=u=>1-.24*u
const vec=p=>'('+p.map(v=>+v.toFixed(6))+')'
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// at(across, out from the rod, height above the rod) uses the local wall
// frame. Four loops hold each rectangular banner. The pleats run all the
// way down the cloth, with the lower hem level across its full width.
const bannerAspect=1.76
export function wallBanner(g,at,w,reach){
  const cloth='#0d3071'
  const rod=(m,a,b,r)=>g.beam(m,at(...a),at(...b),r,12)
  const sheet=(m,rows,t)=>g.raw(m,'sheet(['+rows.map(row=>'['+row.map(vec)+']')+'],t='+t+') | smooth(angle=60)')
  rod('brass',[-.605*w,0,0],[.605*w,0,0],.023*w)
  for(const side of [-1,1]){
    const x=side*.554*w
    rod('iron',[x,-reach,0],[x,0,0],.031*w)
    rod('gold',[x-.017*w,0,0],[x+.017*w,0,0],.038*w)
    g.ball('gold',...at(side*.614*w,0,0),.045*w,.043*w,.043*w,12)
  }
  for(const x of [-.43,-.143,.143,.43]){
    const loop=[[.012,-.146],[.029,-.048],...samples(10,t=>[.03*cos(PI*t),.03*sin(PI*t)]),[-.03,-.048],[-.004,-.146]]
    sheet(cloth,loop.map(([d,z])=>[-.07,.07].map(u=>at((x+u)*w,d*w,z*w))),.014)
  }
  const rows=samples(20,t=>samples(40,u=>{
    const a=u-.5,drop=t*bannerAspect
    const pleats=.023*sin(6*PI*u+drop)+.01*sin(14*PI*u-.76*drop)
    const fold=(1-Math.exp(-6*drop))*(.045+.026*sin(2*drop)+pleats)
    const sag=.018*sin(3.5*PI*(u-.07))**2*(1-t)
    return at(w*a,w*(.005+fold),-w*(.13+drop+sag))
  }))
  sheet('lionCloth',rows,.016)
}

// One square print per sheet. Measure the hanging cloth in its rest pose
// and undo the keep flag's sag and taper before it starts to flutter.
export function lionUV(name,positions,matrix){
  const uv=new Float32Array(positions.length/3*2)
  const {x,top,length:L,height:H}=flags.flagKeep
  const keep=flagFor(name)==='flagKeep'
  const point=new Vector3()
  let left=Infinity,right=-Infinity,high=-Infinity
  for(let i=0,j=0;i<positions.length;i+=3,j+=2){
    const {x:east,y:up}=point.fromArray(positions,i).applyMatrix4(matrix)
    if(keep){
      // The thickened leading edge extends slightly past the anchor.
      const u=clamp((x-gap-east)/L)
      uv[j]=.5+(.32-u)*L/(.84*H)
      uv[j+1]=.5+((top-up-L*sag(u))/(H*taper(u))-.5)/.91
    }else{
      left=Math.min(left,east);right=Math.max(right,east);high=Math.max(high,up)
      uv[j]=east;uv[j+1]=up
    }
  }
  if(!keep)for(let j=0;j<uv.length;j+=2){
    uv[j]=(uv[j]-left)/(right-left)
    // Position the square print just above the centre of the full panel.
    uv[j+1]=(high-uv[j+1])/(right-left)-bannerAspect*.47+.5
  }
  return uv
}

export function flagFor(name){
  return /^(?:landmarks|oldtown)_(flagKeep|flagCommand)_\d+$/.exec(name)?.[1]??null
}

// Up to six distinct materials/trim pieces can share the same pinned frame.
export function roofFlag(g,id,[x,y,top],parent){
  const {length:L,height:H,notch,phase,material}=flags[id]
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
