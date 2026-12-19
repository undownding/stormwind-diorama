// Run with "node normals.mjs". Units in relief functions are millimetres.
// PNG scanlines run down the slope. Three's normal TextureLoader flipY means
// increasing texture v goes up the roof. The alpha channel is a linear tone map.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { deflateSync, inflateSync } from 'node:zlib'
import assert from 'node:assert/strict'
import {normalMaps} from './normal-maps.mjs'
import {lionFabric} from './lion.mjs'

const clamp = x => Math.max(0, Math.min(1,x))
const mix = (a,b,u) => a+(b-a)*u
const smooth = t => t*t*(3-2*t)
const ss = (a,b,x) => smooth(clamp((x-a)/(b-a)))
const mod = (x,k) => (x%k+k)%k
function hash(x,y,k=0) {
  let a=Math.imul(x,0x7feb352d)^Math.imul(y,0x846ca68b)^Math.imul(k,0x38120119)
  a=Math.imul(a^(a>>>16),0x7feb352d)
  a=Math.imul(a^(a>>>15),0x846ca68b)
  return ((a^(a>>>16))>>>0)/2147483648-1
}
function noise(x,y,w,h,k=0) {
  const u=x*w,v=y*h,i=Math.floor(u),j=Math.floor(v)
  const a=mod(i,w),b=mod(j,h),c=(a+1)%w,d=(b+1)%h
  const t=smooth(u-i)
  return mix(mix(hash(a,b,k),hash(c,b,k),t),mix(hash(a,d,k),hash(c,d,k),t),smooth(v-j))
}

// Rounded joint, positive on the inside of the block.
function corner(x,y,r) {
  x=r-x;y=r-y
  return r-Math.min(0,Math.max(x,y))-Math.hypot(Math.max(x,0),Math.max(y,0))
}
function mortar(u,v) {
  const cloud=noise(u,v,13,14,17)
  const cut=noise(u,v,67,63,7)
  const tooth=noise(u,v,226,202,23)
  const grain=noise(u,v,425,437,14)
  const x=7040*u+3.3*cut+1.85*tooth+1.13*grain
  const y=6800*v+4.3*noise(u,v,19,21,83)+2.2*noise(u,v,116,126,72)+grain
  // Each mortar bed is shared by both neighbours, including across repeat edges.
  const bed=j=>j*425+hash(50,mod(j,16),7)*10
  let j=Math.floor(y/425)
  if(y<bed(j)) j--
  else if(y>=bed(j+1)) j++
  const top=bed(j),bottom=bed(j+1),row=mod(j,16)
  const offset=(row%2)*440+hash(row,243)*26
  const seam=i=>880*i+offset+hash(mod(i,8),row,32)*64
  let i=Math.floor((x-offset)/880)
  if(x<seam(i)) i--
  else if(x>=seam(i+1)) i++
  const l=seam(i),r=seam(i+1),id=k=>hash(mod(i,8),row,k)
  const a=(x-l)/(r-l)-.5,b=(y-top)/(bottom-top)-.5
  const joint=corner(Math.min(x-l,r-x),Math.min(y-top,bottom-y),22+12*id(43))
  const scars=ss(.27,.9,noise(u,v,114,128,81)+.27*tooth+.14*grain)
  const nib=ss(.12,.83,cut+.32*tooth)
  const d=joint-5.8-scars*9.6-nib*3.8
  const rim=ss(-1.8,13,d)
  const face=ss(.35,24+5*id(8),d)
  const patina=noise(u,v,37,53,19)
  const pores=ss(.49,.89,-tooth+.25*grain)
  const layer=noise(u+.03*cloud,v+.0032*cut+.007*cloud,24,128,16)
  const tilt=3.7*id(56)*a+2.9*id(29)*b
  const chisel=patina*1.98+layer*.67+cut*1.13+tooth*.5+grain*.26-pores*1.22
  const outcrop=(1-.32*(4*a*a+4*b*b))*2.6
  const edgeloss=(1-ss(0,57,joint))*scars
  const h=(11+3*id(54))*rim+(7.4+tilt+outcrop+chisel+1.94*id(10))*face+
    mix(.84*grain+.88*tooth,-5.3*edgeloss,rim)
  const tone=.598+.077*id(67)+.026*cloud+.03*patina+.017*cut+.016*layer+
    .011*grain-.059*pores-.074*edgeloss-.043*ss(.48,.98,noise(u,v,8,30,52))
  const gray=mix(.229+.047*tooth+.027*grain,tone,.52*rim+.48*face)
  return [h,gray]
}
// Dressed stone has tool marks, mineral flecks and small pits but no joints.
function block(u,v) {
  const cloud=noise(u,v,9,11,17),cut=noise(u,v,39,46,7)
  const layer=noise(u+.02*cloud,v+.008*cut,16,82,16)
  const tooth=noise(u,v,119,133,23),grain=noise(u,v,213,227,14)
  const pits=ss(.51,.92,-tooth+.32*grain)
  const height=2.2*cloud+1.25*cut+.74*layer+.51*tooth+.26*grain-1.35*pits
  const tone=.565+.036*cloud+.027*cut+.018*layer+.012*grain-.066*pits
  return [height,tone]
}
function slate(u,v) {
  const cloud=noise(u,v,21,23,15)
  const cleft=noise(u,v,43,96,16)
  const fine=noise(u,v,186,241,71)
  const chips=noise(u,v,372,411,19)
  const x=4320*u+1.1*cleft+.76*fine+.34*chips
  const y=3680*v+1.7*noise(u,v,57,48,72)+.88*fine+.51*chips
  const locate=j=>{
    const row=mod(j,16),offset=(row%2)*180+hash(row,178)*5
    const seam=i=>360*i+offset+hash(mod(i,12),row,43)*6
    let i=Math.floor((x-offset)/360)
    if(x<seam(i)) i--
    else if(x>=seam(i+1)) i++
    const id=k=>hash(mod(i,12),row,k)
    const left=seam(i),right=seam(i+1),a=(x-left)/(right-left)-.5
    const side=Math.min(x-left,right-x)
    const radius=43+id(17)*9
    const fall=(10+id(8)*5)*a*a*4+id(83)*a*5
    const lip=(j+1)*230+id(62)*5-fall
    const d=corner(side,lip-y,radius)
    return {d,a,side,id,lip}
  }
  // Reveal the tile of the course below at clipped corners. The same edge
  // supplies the contact-shadow distance for its neighbour underneath.
  let j=Math.floor(y/230)
  let t=locate(j)
  if(y-j*230<16 && locate(j-1).d>=0) t=locate(--j)
  else if(t.d<0) t=locate(++j)
  const {d,a,id,lip}=t
  const previous=locate(j-1)
  const overhang=Math.max(0,Math.max(-previous.d,y-previous.lip))
  const fractured=ss(.38,.88,fine+.26*chips+.31*cleft)
  const edge=d-1.15-fractured*2.77
  const bevel=ss(-1,8.6,edge)
  const slope=clamp(1-(lip-y)/284)
  const streaks=noise(u+.004*cloud,v+.007*cleft+.004*cloud,48,156,63)
  const split=ss(-.09,.11,cleft+.46*streaks+.14*fine)
  const flake=cloud*.56+cleft*.36+fine*.225+chips*.124+streaks*.237+split*.36
  const h=(1.18+id(26)*1.04+slope*9.7+1.15*(1-4*a*a)+flake+
    id(66)*a*1.31)*(.32+.68*bevel)-fractured*(1-ss(1,24,d))*1.51
  const shade=1-ss(-3,43,overhang)
  const gray=.572+.103*id(2)+.035*cloud+.012*streaks+.024*cleft+.01*chips+
    .015*split-.229*shade-.281*(1-bevel)-.081*fractured*(1-ss(1,19,d))
  return [h,gray]
}

// All derivatives sample the other side of the image at boundaries. The
// central gradient is smoothed perpendicular to its axis to anti-alias joints.
function render(sample,width,height,N) {
  const mask=N-1,pixels=N*N
  const H=new Float32Array(pixels),rgba=Buffer.alloc(4*pixels)
  let alpha=0
  for(let i=0;i<pixels;i++){
    const x=i&mask,y=Math.floor(i/N)
    const [h,tone]=sample((x+.5)/N,(y+.5)/N)
    assert.ok(Number.isFinite(h+tone))
    H[i]=h
    // Non-zero floor keeps RGB recoverable in browsers which decode via premultiplied images.
    rgba[4*i+3]=Math.round(Math.max(.14,clamp(tone))*255)
    alpha+=rgba[4*i+3]
  }
  const get=(x,y)=>H[(x&mask)+N*(y&mask)]
  let maxError=0
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
    const tl=get(x-1,y-1),tr=get(x+1,y-1),bl=get(x-1,y+1),br=get(x+1,y+1)
    let a=((tl-tr+bl-br)+4*(get(x-1,y)-get(x+1,y)))*N/(12*width)
    let b=((bl-tl+br-tr)+4*(get(x,y+1)-get(x,y-1)))*N/(12*height)
    const c=1/Math.hypot(a,b,1)
    rgba[4*i]=Math.round((1+a*c)*127.5)
    rgba[4*i+1]=Math.round((1+b*c)*127.5)
    rgba[4*i+2]=Math.round((1+c)*127.5)
    maxError=Math.max(maxError,Math.abs(1-Math.hypot(rgba[4*i]-127.5,rgba[4*i+1]-127.5,rgba[4*i+2]-127.5)/127.5))
  }
  assert.ok(maxError<.007)
  console.log('Mean tone',alpha/(pixels*255),'max normal length error',maxError)
  return rgba
}

function uint32(i) {
  const b=Buffer.alloc(4)
  b.writeUInt32BE(i>>>0)
  return b
}
const crcTable=Uint32Array.from({length:256},(_,a)=>{
  for(let i=0;i<8;i++)a=(a>>>1)^((a&1)?0xedb88320:0)
  return a
})
function chunk(name,data=Buffer.alloc(0)) {
  const tags=Buffer.concat([Buffer.from(name),data])
  let crc=-1
  for(let b of tags)crc=crcTable[(crc^b)&255]^(crc>>>8)
  return Buffer.concat([uint32(data.length),tags,uint32(~crc)])
}
function png(path,rgba,N) {
  const pitch=N*4
  const rows=Buffer.alloc((pitch+1)*N)
  for(let y=0;y<N;y++){
    const row=y*(pitch+1)
    rows[row]=1
    for(let x=0;x<pitch;x++){
      const i=y*pitch+x
      rows[row+x+1]=rgba[i]-(x<4?0:rgba[i-4])
    }
  }
  const header=Buffer.concat([uint32(N),uint32(N),Buffer.from([8,6,0,0,0])])
  const data=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(rows,{level:9})),chunk('IEND')])
  writeFileSync(path,data)
  const file=readFileSync(path)
  assert.ok(rows.equals(inflateSync(file.subarray(41,41+file.readUInt32BE(33)))))
  console.log(path,data.length,'bytes')
}
mkdirSync('assets',{recursive:true})
png('assets/lion.png',lionFabric(512),512)
for(const {name,width,height} of normalMaps){
  const sample={brick:mortar,slate,block}[name],size=name==='block'?512:1024
  for(let i=0;i<257;i++){
    const p=i/256
    const close=(a,b)=>a.every((v,k)=>Math.abs(v-b[k])<1e-8)
    assert.ok(close(sample(p,0),sample(p,1)))
    assert.ok(close(sample(0,p),sample(1,p)))
  }
  png('assets/'+name+'-normal.png',render(sample,width*1000,height*1000,size),size)
}
