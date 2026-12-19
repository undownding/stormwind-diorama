// Inspect the current Sculta GLB with node check-ground.mjs [assets/full.glb] [--json].
// Use --districts to test the newest district exports before the combined build.
// Coordinates in the report are local metres, Z up, exactly as in Sculta.
// Normal contacts (an upper object's underside touching the lower object's
// upper face), edge-only touches and narrow mortar lines are not double faces.
import {readFileSync} from 'node:fs'
import {Vector3,Quaternion,Matrix4} from 'three'
const path=process.argv.slice(2).find(s=>!s.startsWith('--'))||'assets/full.glb'
const files=process.argv.includes('--districts')?['city','dwarves','gate','harbor','landmarks','oldtown','trade','tram'].map(n=>'assets/'+n+'.glb'):[path]
const report={path:files.join(' '),units:'metres, Sculta +Z up',bridge:[],streets:[],shore:[],foundations:[],coplanar:[],near:[],vertical:[]}
const round=v=>Math.round(v*10000)/10000
const trace=process.argv.includes('--all')
const parts=[],grid=new Map(),flat=[],sides=[]
const terrain=/^city_(districts|citadel|valley|quays|basalt)_/
const nonfloor=/^(grove_|harbor_(ships|canvas)|tram_(fish|tail|train|returnTrain)|gate_(Marshal|Hammer|Ranger|Sage))/
const key=(u,v)=>u*512+v
function index(t){
  for(let u=Math.floor(t.x0);u<=Math.floor(t.x1);u++)for(let v=Math.floor(t.y0);v<=Math.floor(t.y1);v++){
    const k=key(u,v)
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(t)
  }
}
function surface(p,a,b,c,dest) {
  const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x),y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y)
  const u=b.x-a.x,v=b.y-a.y,w=c.x-a.x,q=c.y-a.y,det=u*q-w*v
  if(Math.abs(det)<1e-8)return
  const t={a,b,c,x0,x1,y0,y1,u,v,w,q,det,p,z:(a.z+b.z+c.z)/3}
  if(dest){
    if(Math.abs(det)>.0008)dest.push(t)
    return
  }
  if(det>1e-8)index(t)
  if(det>1e-8 && Math.abs(a.z-b.z)+Math.abs(b.z-c.z)<1e-5 && det>.0008 && a.z> -12.6 && a.z<5.4){
    flat.push(t);p.faces.push(t)
  }
}
function rotated(v,k){return k?{x:v.y,y:v.z,z:v.x}:{x:v.z,y:v.x,z:v.y}}
for(const file of files){
const b=readFileSync(file),end=20+b.readUInt32LE(12),doc=JSON.parse(b.subarray(20,end))
const read=id=>{
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
  if(v.byteStride)throw Error('Use the tightly packed Sculta export.')
  return new T(b.buffer,b.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
for(const n of doc.nodes){
  if(n.mesh===undefined||nonfloor.test(n.name))continue
  const f=doc.meshes[n.mesh].primitives[0],pos=read(f.attributes.POSITION),idx=read(f.indices)
  const matrix=new Matrix4().compose(new Vector3(...n.translation||[0,0,0]),new Quaternion(...n.rotation||[0,0,0,1]),new Vector3(...n.scale||[1,1,1]))
  const p={name:n.name,mat:doc.materials[f.material].name,zone:n.name.split('_').slice(0,2).join('_'),x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity,z0:Infinity,z1:-Infinity,faces:[]}
  const vertices=[]
  for(let j=0;j<pos.length;j+=3){
    const v=new Vector3().fromArray(pos,j).applyMatrix4(matrix)
    const x=v.x,y=-v.z,z=v.y
    vertices.push({x,y,z})
    if(x<p.x0)p.x0=x;if(x>p.x1)p.x1=x
    if(y<p.y0)p.y0=y;if(y>p.y1)p.y1=y
    if(z<p.z0)p.z0=z;if(z>p.z1)p.z1=z
  }
  p.w=p.x1-p.x0;p.d=p.y1-p.y0;p.h=p.z1-p.z0
  p.x=(p.x0+p.x1)/2;p.y=(p.y0+p.y1)/2
  if(p.z0>5.4)continue
  parts.push(p)
  for(let i=0;i<idx.length;i+=3){
    const a=vertices[idx[i]],b=vertices[idx[i+1]],c=vertices[idx[i+2]]
    surface(p,a,b,c)
    if(p.z0<1.2 && p.z1> -12.45 && Math.max(a.z,b.z,c.z)<5.4)for(let k=0;k<2;k++){
      const axis=k?'x':'y'
      if(Math.abs(a[axis]-b[axis])+Math.abs(b[axis]-c[axis])<1e-5){
        const q=sides.length
        surface(p,rotated(a,k),rotated(b,k),rotated(c,k),sides)
        if(sides[q])sides[q].axis=axis
      }
    }
  }
}}
function height(x,y,upper=5.4,exclude=null,select=null){
  let z=-Infinity,part=null
  for(const t of grid.get(key(Math.floor(x),Math.floor(y)))||[]){
    if(x<t.x0-1e-6||x>t.x1+1e-6||y<t.y0-1e-6||y>t.y1+1e-6||exclude===t.p||t.p.z1<z||t.p.z0>upper)continue
    if(select&&!select(t.p))continue
    const m=x-t.a.x,n=y-t.a.y,v=(m*t.q-n*t.w)/t.det,w=(n*t.u-m*t.v)/t.det
    if(v< -1e-6||w< -1e-6||v+w>1.000001)continue
    const h=t.a.z+v*(t.b.z-t.a.z)+w*(t.c.z-t.a.z)
    if(h<=upper&&h>z){z=h;part=t.p}
  }
  return {z,part}
}
// A 0.48 m wide path must fit both 1 m landing aprons. Probe walkable
// surfaces separately from obstructions so a building can't pass as a road.
function lane(x,y,top=1.33){
  const h=height(x,y,top)
  if(h.z<.812)return 'void'
  const o=height(x,y,3.2)
  if(o.z>top+.15)return o.part.name
  // For uninterrupted tall walls the roof may be above the ray origin.
  for(const t of grid.get(key(Math.floor(x),Math.floor(y)))||[]){
    const p=t.p
    if(p.z0>2.71||p.z1<1.46||x<p.x0||x>p.x1||y<p.y0||y>p.y1)continue
    if(p.z1>3.2 && p.w*p.d>.04&&p.w*p.d<70 && p.zone!=='gate_lodge' && p.zone!=='gate_outerArches'){
      if(height(x,y,100,null,q=>q===p).z>1.49)return p.name
    }
  }
  return null
}
const bridges=parts.filter(p=>p.zone==='city_citadel'&&p.mat==='stone'&&Math.abs(p.z1-1.14)<.002&&p.w>2&&p.d>2)
for(const p of bridges){
  // The 21 m and 14.35 m crossings are wider than their lengths. Infer
  // direction from the parapets rather than from the deck's longer side.
  const axis=parts.some(k=>k.zone===p.zone&&k.mat==='trim'&&Math.abs(k.z1-1.525)<.008&&Math.abs(k.x-p.x)<.07&&Math.abs(Math.abs(k.y-p.y)-.49*p.d)<.04)?'x':'y'
  const len=axis==='x'?p.w:p.d,width=axis==='x'?p.d:p.w
  const r={center:[round(p.x),round(p.y)],axis,id:p.name,width:round(width),length:round(len),ends:[]}
  for(const sign of [-1,1]){
    const pt=(a,d)=>[p.x+(axis==='x'?sign*(len/2+d):a),p.y+(axis==='y'?sign*(len/2+d):a)]
    let missed=0,clear=0,widest=0,short=0,bestShort=0,blocked={},probes=0,voids=0
    for(let a=-width/2+.34;a<width/2-.33;a+=.06){
      const ground=height(...pt(a,-.018),1.133,p,q=>terrain.test(q.name)&&q.mat!=='water'&&!bridges.includes(q))
      if(ground.z<.79)missed++
      probes++
      let reason=null,depth=1
      for(let d=.033;d<1.01;d+=.085){
        const issue=lane(...pt(a,d))
        if(issue){reason=issue;depth=d;break}
      }
      if(depth>.48){short+=.06;bestShort=Math.max(bestShort,short)}else short=0
      if(!reason){clear+=.06;widest=Math.max(clear,widest)}
      else {clear=0;blocked[reason]=(blocked[reason]||0)+1;if(reason==='void')voids++}
    }
    r.ends.push({sign,unbacked:round(missed/probes),landing:round(widest),apron:round(bestShort),voids,blockers:Object.entries(blocked).sort((a,b)=>b[1]-a[1]).slice(0,4)})
  }
  report.bridge.push(r)
}
for(const [name,a,b] of [['Trade',[-25.5,-5.96],[12.9,-5.96]],['Old Town',[15.7,-6],[29.43,-6]],['Old Town N',[21,-5.9],[21,4.4]],['North forge',[-9.33,35.9],[10.2,35.9]],['Dock',[-18.46,21],[-18.46,37.5]],['Tram',[-35.9,-31.675],[11.88,-31.675]],['Gateway',[0,-35.8],[0,-31]]]){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.036),gaps=[],jumps=[]
  let min=1e4,max=-1e4,prev
  for(let j=0;j<=n;j++){
    const x=a[0]+(b[0]-a[0])*j/n,y=a[1]+(b[1]-a[1])*j/n
    const h=height(x,y,name==='Tram'?-8.678:1.332)
    min=Math.min(h.z,min);max=Math.max(h.z,max)
    if(h.z<(name==='Tram'?-9.42:name==='Gateway'?.35:.73))gaps.push([round(x),round(y),round(h.z)])
    if(prev&&Math.abs(prev.z-h.z)>.22)jumps.push([round(x),round(y),prev.part?.name,h.part?.name])
    prev=h
  }
  report.streets.push({name,min:round(min),max:round(max),gapSamples:gaps.length,first:gaps[0],jumps:jumps.slice(0,6)})
}
if(process.argv.includes('--quick')){console.log(JSON.stringify(report));process.exit(0)}
// Clip projected triangles, summing overlap for each pair of nodes. This
// handles rotated paving and notches which bounding boxes cannot distinguish.
function clip(a,b){
  let r=[a.a,a.b,a.c],sign=Math.sign(b.det)
  for(const [u,v] of [[b.a,b.b],[b.b,b.c],[b.c,b.a]]){
    if(r.length<3)return
    const side=p=>sign*((v.x-u.x)*(p.y-u.y)-(v.y-u.y)*(p.x-u.x))
    let prev=r.at(-1),a=side(prev),next=[]
    for(const q of r){
      const h=side(q)
      if((a<0)!==(h<0)){
        const t=a/(a-h)
        next.push({x:prev.x+(q.x-prev.x)*t,y:prev.y+(q.y-prev.y)*t})
      }
      if(h>=0)next.push(q)
      prev=q;a=h
    }
    r=next
  }
  if(r.length<3)return
  let area=0,x=0,y=0
  for(let i=0;i<r.length;i++){
    const p=r[i],q=r[(i+1)%r.length]
    area+=p.x*q.y-p.y*q.x;x+=p.x;y+=p.y
  }
  if(Math.abs(area)<.0002)return
  return {x:x/r.length,y:y/r.length,area:Math.abs(area)*.5}
}
function doubles(tris,vertical){
  const overlaps=new Map(),epsilon=vertical?.00004:.0016
  tris.sort((a,b)=>a.z-b.z)
  for(let i=0;i<tris.length;i++) {
    const a=tris[i]
    for(let j=i+1;j<tris.length;j++){
      const b=tris[j],delta=b.z-a.z
      if(delta>epsilon)break
      if(a.p===b.p||a.axis!==b.axis||a.det*b.det<0)continue
      if(b.x0>=a.x1-1e-6||b.y0>=a.y1-1e-6||a.x0>=b.x1-1e-6||a.y0>=b.y1-1e-6)continue
      const q=clip(a,b)
      if(!q)continue
      const ids=[a.p.name,b.p.name].sort()
      const xyz=!vertical?[q.x,q.y,b.z]:a.axis==='x'?[b.z,q.x,q.y]:[q.y,b.z,q.x]
      const k=ids.join('/')+(a.axis||'z')
      let e=overlaps.get(k)
      if(!e){
        e={ids,at:xyz.map(round),area:0,visible:0,delta:round(delta),axis:a.axis||'z',peak:0,materials:[a.p.mat,b.p.mat]}
        overlaps.set(k,e)
      }
      e.area+=q.area
      if(vertical||height(...xyz.slice(0,2),b.z< -1?-3:100).z<b.z+.001){
        e.visible+=q.area
        if(q.area>e.peak){e.at=xyz.map(round);e.peak=q.area}
      }
    }
  }
  const all=[...overlaps.values()].sort((a,b)=>b.visible-a.visible)
  let rows=0
  for(const e of all){
    if(e.area<.001)continue
    if(e.visible<.001&&!trace)continue
    if(vertical&&e.area<.055&&!trace)continue
    rows++
    delete e.peak
    e.area=round(e.area);e.visible=round(e.visible)
    if(vertical) {delete e.visible;report.vertical.push(e)}
    else if(e.delta<=.00005)report.coplanar.push(e)
    else report.near.push(e)
  }
  return {testedFaces:tris.length,overlapPairs:all.length,reported:rows}
}
report.horizontalTest=doubles(flat,false)
report.wallTest=doubles(sides,true)
// A shore slit is defined only where a thin water stripe is flanked by
// elevated shore on both sides and extends for at least half a metre.
const N=1600,M=1700,water=new Uint8Array(N*M)
const isShore=p=>p.mat!=='water'&&(p.zone==='city_districts'||p.zone==='city_valley'||p.zone==='city_quays'||p.zone==='harbor_harbor'||p.zone==='city_citadel'||p.zone==='gate_crossCourt'||p.zone==='gate_Guardians'||p.zone==='city_spires')
for(const t of flat)if(t.z>.285&&t.z<=1.15&&isShore(t.p)){
  const x0=Math.max(0,Math.floor((t.x0+40)*20)),x1=Math.min(N-1,Math.ceil((t.x1+40)*20))
  const y0=Math.max(0,Math.floor((t.y0+36)*20)),y1=Math.min(M-1,Math.ceil((t.y1+36)*20))
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
    const m=(i+.5)/20-40-t.a.x,n=(j+.5)/20-36-t.a.y
    const v=(m*t.q-n*t.w)/t.det,w=(n*t.u-m*t.v)/t.det
    if(v>=-1e-6&&w>=-1e-6&&v+w<=1.000001)water[j*N+i]=1
  }
}
for(const vertical of [true,false]){
  let prev=[]
  for(let i=0;i<(vertical?N:M);i++){
    let last=-1,runs=[]
    for(let k=0;k<(vertical?M:N);k++){
      if(!water[vertical?k*N+i:i*N+k]) continue
      if(last>=0 && k>last+1&&k-last<=8){
        const mid=(k+last+1)*.5
        const r=prev.find(a=>Math.abs(a.mid-mid)<=2)||{a:i,mid,maxWidth:0}
        r.b=i;r.mid=mid;r.maxWidth=Math.max(r.maxWidth,k-last-1)
        runs.push(r)
      }
      last=k
    }
    for(const r of prev){
      if(r.b-r.a<10||runs.includes(r))continue
      const x=(vertical?r.b:r.mid)/20-40,y=(vertical?r.mid:r.b)/20-36
      const probe=height(x,y,6.1)
      // Filter out deliberate gaps between the pier's timber planks, and
      // the edges of the retaining walls which cover the narrow water strip.
      const intended=(x< -20&&y>21&&r.maxWidth<=2)||probe.z>.06
      if(!intended||trace)report.shore.push({end:[round(x),round(y)],length:round((r.b-r.a+1)/20),width:round(r.maxWidth/20),axis:vertical?'x':'y',coveredOrTimber:intended})
    }
    prev=runs
  }
}
report.shore.sort((a,b)=>b.length-a.length)
// Sample supports beneath broad ground-floor foundations, including the
// independent base slabs in the elevated keep. Skip intended spans and docks.
function supported(x,y,base){
  for(const t of grid.get(key(Math.floor(x),Math.floor(y)))||[]){
    if(t.p===base||t.p.z0>base.z0+.03||t.p.z1<base.z0-.114||t.p.mat==='water')continue
    const m=x-t.a.x,n=y-t.a.y,v=(m*t.q-n*t.w)/t.det,w=(n*t.u-m*t.v)/t.det
    if(v< -1e-6||w< -1e-6||v+w>1.000001)continue
    const h=t.a.z+v*(t.b.z-t.a.z)+w*(t.c.z-t.a.z)
    if(h>=base.z0-.114)return true
  }
  return false
}
for(const p of parts){
  if(p.z0<.843||p.z0>4.21||p.w*p.d<2||p.h<.13||!p.faces.length)continue
  if(!/^(landmarks|oldtown|city_(town|trade|citadel)|dwarves|trade)/.test(p.name)||bridges.includes(p))continue
  let samples=0,unsupported=0,point
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
    const x=p.x0+(i+.5)*p.w/10,y=p.y0+(j+.5)*p.d/10
    if(!Number.isFinite(height(x,y,15,null,k=>k===p).z))continue
    samples++
    if(!supported(x,y,p)){unsupported++;point=[x,y,p.z0].map(round)}
  }
  if(unsupported>samples*.58)report.foundations.push({part:p.name,at:point,ratio:round(unsupported/samples)})
}
// Individual paving flags and platform panels are much thinner than a base
// slab. Check their coverage separately, allowing mortar and paving lips.
report.flags={tested:0,byZone:{},unsupported:[]}
for(const p of parts){
  const district=['city_piazza','trade_Court','oldtown_lanes','gate_crossCourt','gate_Guardians','dwarves_pavers'].includes(p.zone)
  const pavement=district && p.z1>1.04 && p.z1<1.16 && p.h<.125
  const platform=p.zone==='tram_station' && Math.abs(p.z1+8.92)<.01 && p.mat==='steel'
  if(!(pavement||platform)||p.w*p.d<.151||p.faces.length===0)continue
  report.flags.tested++
  report.flags.byZone[p.zone]=(report.flags.byZone[p.zone]||0)+1
  let supportedCount=0
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    if(supported(p.x0+(i+.5)*p.w/5,p.y0+(j+.5)*p.d/5,p))supportedCount++
  }
  if(supportedCount<15)report.flags.unsupported.push({name:p.name,at:[p.x,p.y,p.z0].map(round),coverage:round(supportedCount/25)})
}
report.counts={parts:parts.length,bridgeDecks:report.bridge.length,shore:report.shore.length,coplanar:report.coplanar.length,near:report.near.length,vertical:report.vertical.length,foundations:report.foundations.length,paving:report.flags.tested,unsupportedPaving:report.flags.unsupported.length}
if(process.argv.includes('--json'))console.log(JSON.stringify(report))
else {
  console.log(report.path,report.counts)
  console.log('Sculta metres. Straight bridge clearance measured 0.48 m / 1.00 m beyond each end, without turns. End order is W/E or S/N.')
  for(const b of report.bridge)console.log(b.center.join(','),b.axis,b.ends.map(e=>'width '+e.apron+'/'+e.landing+' unsupported '+round(100*e.unbacked)+'% '+(e.blockers[0]?.[0]||'')).join(' | '))
  console.log('Road, quay, platform and gateway profiles')
  for(const r of report.streets)console.log(r.name,r.min,r.max,'missing',r.gapSamples,'steps >22 cm',r.jumps.length)
  console.log('Slabs with less than 60% support',JSON.stringify(report.flags.unsupported))
  for(const list of ['shore','coplanar','near','vertical','foundations']){
    console.log(list+' candidates',report[list].length)
    console.log(report[list].slice(0,trace?undefined:12).map(o=>JSON.stringify(o)).join('\n'))
  }
  console.log('Run with --json for machine-readable evidence, --all for additional covered contact pairs. Vertical overlaps include hidden surfaces.')
}
