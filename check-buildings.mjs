// node check-buildings.mjs [--step=0.05] [--json] [--move=Visitor,-0.4,0]
// Read freshly generated district GLBs and their .pipe part names. Work in
// Sculta metres, Z up. Sample solids, not bounding-box volumes. At every X/Z
// ray, pair crossings of each closed part, union the intervals of one building,
// then measure shared Y intervals. The quadrature can miss details below step.
import fs from 'node:fs'
import {Vector3,Quaternion,Matrix4} from 'three'
const step=Number(process.argv.find(v=>v.startsWith('--step='))?.slice(7)??.05)
if(!(step>=.005&&step<=.5))throw Error('Step must be in [0.005,0.5] metres')
const json=process.argv.includes('--json')
const moves=new Map(process.argv.filter(s=>s.startsWith('--move=')).map(s=>{
  const [key,x,y]=s.slice(7).split(',')
  if(!key||![Number(x),Number(y)].every(Number.isFinite))throw Error('Expected --move=name,dx,dy')
  return [key,[+x,+y]]
}))
const objects=new Map()
const round=v=>+v.toFixed(5)
const fmt=a=>a.map(round).join(',')
const ranges=()=>[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
function add(b,x,y,z){
  b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.min(b[2],z)
  b[3]=Math.max(b[3],x);b[4]=Math.max(b[4],y);b[5]=Math.max(b[5],z)
}
function overlaps(a,b){return a[0]<b[3]&&a[1]<b[4]&&a[2]<b[5]&&a[3]>b[0]&&a[4]>b[1]&&a[5]>b[2]}
const hull=points=>{
  const p=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  function chain(list){
    const q=[]
    for(const c of list){
      while(q.length>1){
        const a=q.at(-2),b=q.at(-1)
        if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>1e-6)break
        q.pop()
      }
      q.push(c)
    }
    return q.slice(0,-1)
  }
  return [...chain(p),...chain(p.reverse())]
}
function load(zone){
  const file=fs.readFileSync('assets/'+zone+'.glb')
  const end=20+file.readUInt32LE(12),doc=JSON.parse(file.subarray(20,end))
  const defs=fs.readFileSync('assets/'+zone+'.pipe','utf8').split(/\r?\n/)
  const matrices=new Map()
  function world(i,parent){
    const n=doc.nodes[i],worldMatrix=parent.clone().multiply(n.matrix?new Matrix4().fromArray(n.matrix):new Matrix4().compose(new Vector3(...(n.translation||[0,0,0])),new Quaternion(...(n.rotation||[0,0,0,1])),new Vector3(...(n.scale||[1,1,1]))))
    matrices.set(n,worldMatrix)
    for(const k of n.children||[])world(k,worldMatrix)
  }
  for(const i of doc.scenes[doc.scene??0].nodes)world(i,new Matrix4())
  function data(i){
    const a=doc.accessors[i],v=doc.bufferViews[a.bufferView]
    const Type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
    if(v.byteStride)throw Error('Unexpected interleaved data')
    return new Type(file.buffer,file.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
  }
  const counters={}
  let active,beacon=false,facade=true
  const next=type=>{counters[type]=(counters[type]||0)+1;return type+counters[type]}
  const nodes=doc.nodes.filter(n=>n.mesh!==undefined).sort((a,b)=>+a.name.split('_').at(-1)-(+b.name.split('_').at(-1)))
  for(const n of nodes){
    const [,key,id]=n.name.split('_'),line=defs[+id]
    if(!line?.startsWith(n.name+' = '))throw Error('Stale .pipe or GLB: '+n.name)
    const tok=line.match(/= (\w+)\(([^)]*)\)/)
    const [a,b,h]=tok?.[2]?.split(',').map(Number)??[]
    const box=tok?.[1]==='box',cone=tok?.[1]==='cone'
    let name
    if(zone==='city'){
      if(['trade','town'].includes(key)){
        if(box&&h===.66&&a>2)active=next(key==='trade'?'WestShop':'House')
        if(!line.includes(' | move(0,7,0)')&&key==='town')continue
        name=active
      }else if(key==='spires'){
        if(cone&&h>3&&b>.7)active=next('Spire')
        if(box&&h>4)active=next('SideWall')
        name=active
      }else if(key==='citadel'){
        if(box&&h===.34&&b>1.5)active=next('Bridge')
        name=active||'KeepBase'
        // Abutments are built after the bridge runs, not always in deck order.
        if(box&&(h===1.27||h===.132)&&a>2&&line.includes('move(0,'))name='Bridge2'
      }else if(key==='piazza'||key.startsWith('fountain'))name='Plaza'
    }else if(zone==='trade'){
      name=key.startsWith('fountain')?'Court':key
    }else if(zone==='landmarks'){
      name=key
    }else if(zone==='gate'){
      if(['crossCourt','sideGates','screenWall','outerArches'].includes(key))name='Barbican'
      if(['lodge','threshold','eaves','Gatehouse'].includes(key)){
        if(cone&&a===b&&a>1.7&&h>1.25&&h<2){facade=false;active=next('Tower')}
        if(box&&a>12&&b>2&&h===2.31)active=next('Curtain')
        name=facade?'Lodge':active
      }
    }else if(zone==='oldtown'){
      if(key==='housing'){
        if(box&&h===.385)active=next('Cottage')
        name=active
      }else if(key!=='lanes')name=key
    }else if(zone==='dwarves'){
      if(['headhouse','drive','pinionL','pinionR'].includes(key))name='Station'
      else if(key==='makers'||key.startsWith('mill')){
        if(box&&a===3.479)active=next('Mill')
        name=active
      }else if(key==='hoists'){
        if(cone&&a===.351)active=null
        name=active==='Extras'?'Extras':'Hoist'
      }else if(['hoistWheel','hoistCable','ladle'].includes(key)){
        name='Hoist'
        if(key==='ladle')active='Extras'
      }else if(['flywheel','ram','hammer'].includes(key))name='Hammer'
      else if(['smelter','pour','bath','firebox'].includes(key))name='Furnace'
      else if(key==='ore')name='Ore'
    }else if(zone==='harbor'&&key==='harbor'){
      if(cone&&a>3)beacon=true
      name=beacon?'Beacon':'Docks'
    }
    if(zone==='grove')name='Planting'
    if(!name)continue
    const prim=doc.meshes[n.mesh].primitives[0],p=data(prim.attributes.POSITION)
    const v=[],tx=matrices.get(n),bnd=ranges(),pt=new Vector3()
    for(let i=0;i<p.length;i+=3){
      pt.fromArray(p,i).applyMatrix4(tx)
      v.push([pt.x,-pt.z,pt.y]);add(bnd,pt.x,-pt.z,pt.y)
    }
    if(zone==='oldtown'&&key==='housing'&&counters.Cottage>=6&&bnd[3]<32){
      // Hanging signs and reliefs follow all six cottages in the source.
      const x=(bnd[0]+bnd[3])/2,y=(bnd[1]+bnd[4])/2
      const buildings=[...objects.values()].filter(o=>o.name.startsWith('Cottage'))
      const distance=o=>{
        const b=o.parts[0].b
        return Math.hypot(Math.max(b[0]-x,x-b[3],0),Math.max(b[1]-y,y-b[4],0))
      }
      name=buildings.sort((a,b)=>distance(a)-distance(b))[0].name
    }
    if(zone==='grove')name='Planting'+Math.floor((bnd[0]+bnd[3])/8)+','+Math.floor((bnd[1]+bnd[4])/8)
    if(moves.has(name)){
      const [dx,dy]=moves.get(name)
      for(const p of v){p[0]+=dx;p[1]+=dy}
      bnd[0]+=dx;bnd[1]+=dy;bnd[3]+=dx;bnd[4]+=dy
    }
    if(!objects.has(name))objects.set(name,{name,zone,b:ranges(),parts:[]})
    const obj=objects.get(name)
    obj.parts.push({v,b:bnd,id:n.name,idx:data(prim.indices)})
    add(obj.b,...bnd.slice(0,3));add(obj.b,...bnd.slice(3))
  }
}
for(const zone of ['city','trade','oldtown','gate','dwarves','landmarks','harbor'])load(zone)
if(process.argv.includes('--grove'))load('grove')
for(const key of moves.keys())if(!objects.has(key))throw Error('Unknown building '+key)
const list=[...objects.values()]
if(process.argv.includes('--members')){
  console.log(JSON.stringify(list.map(o=>({name:o.name,zone:o.zone,bounds:o.b,ids:o.parts.map(p=>p.id)}))))
}else{
const ux=.428619,uz=.396281,serial=200000
function raster(part,clip,intervals){
  const {v,idx}=part,lines=new Map()
  for(let i=0;i<idx.length;i+=3){
    let a=v[idx[i]],b=v[idx[i+1]],c=v[idx[i+2]]
    if(a[2]>b[2])[a,b]=[b,a]
    if(a[2]>c[2])[a,c]=[c,a]
    if(b[2]>c[2])[b,c]=[c,b]
    const lo=Math.max(clip[2],a[2]),hi=Math.min(clip[5],c[2])
    for(let iz=Math.ceil(lo/step-uz);(iz+uz)*step<hi;iz++){
      const z=(iz+uz)*step
      const p=z<b[2]?a:b,q=z<b[2]?b:c,u=(z-a[2])/(c[2]-a[2]),w=(z-p[2])/(q[2]-p[2])
      const x1=a[0]+u*(c[0]-a[0]),y1=a[1]+u*(c[1]-a[1])
      const x2=p[0]+w*(q[0]-p[0]),y2=p[1]+w*(q[1]-p[1])
      const xmin=Math.max(clip[0],Math.min(x1,x2)),xmax=Math.min(clip[3],Math.max(x1,x2))
      for(let ix=Math.ceil(xmin/step-ux);(ix+ux)*step<xmax;ix++){
        const x=(ix+ux)*step,k=iz*serial+ix
        if(!lines.has(k))lines.set(k,[])
        lines.get(k).push(y1+(x-x1)*(y2-y1)/(x2-x1))
      }
    }
  }
  for(const [key,hits] of lines){
    hits.sort((a,b)=>a-b)
    if(hits.length%2)throw Error('Odd ray crossing at '+part.id)
    for(let i=0;i<hits.length;i+=2){
      if(hits[i]>clip[4]||hits[i+1]<clip[1])continue
      if(!intervals.has(key))intervals.set(key,[])
      intervals.get(key).push([hits[i],hits[i+1],part.id])
    }
  }
}
function rays(o,clip){
  const out=new Map()
  for(const part of o.parts)if(overlaps(part.b,clip))raster(part,clip,out)
  return out
}
const hits=[]
for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
  const A=list[i],B=list[j]
  if((A.zone==='grove'&&B.zone==='grove')||!overlaps(A.b,B.b))continue
  const clip=A.b.map((v,k)=>k<3?Math.max(B.b[k],v):Math.min(B.b[k],v))
  const a=rays(A,clip)
  if(!a.size)continue
  const b=rays(B,clip)
  const bounds=ranges()
  let sum=0,depth=0,position,parts,upper=0,highDepth=0,highPoint,highIDs
  const slices=new Map()
  for(const [k,aa] of a){
    const bb=b.get(k)
    if(!bb)continue
    const iz=Math.round(k/serial),x=(k-iz*serial+ux)*step,z=(iz+uz)*step
    const runs=[]
    for(const [a1,a2,aid] of aa)for(const [b1,b2,bid] of bb){
      const start=Math.max(a1,b1),end=Math.min(a2,b2)
      if(end-start<=.00005)continue
      if(end-start>depth){depth=end-start;position=[x,(start+end)*.5,z];parts=[aid,bid]}
      if(z>1.35&&end-start>highDepth){
        highDepth=end-start;highPoint=[x,(start+end)*.5,z];highIDs=[aid,bid]
      }
      runs.push([start,end]);add(bounds,x,start,z);add(bounds,x,end,z)
    }
    let last=-Infinity
    for(const [start,end] of runs.sort((a,b)=>a[0]-b[0])){
      const d=Math.max(0,end-Math.max(start,last))
      sum+=d
      if(z>1.35)upper+=d
      slices.set(iz,(slices.get(iz)||0)+d*step)
      last=Math.max(last,end)
    }
  }
  if(sum>0){
    const fort=/^(Barbican|Curtain|Tower|SideWall|Spire[245])/
    const names=[A.name,B.name]
    const joint=names.every(n=>fort.test(n))||names.includes('Extras')||
      [['KeepBase','Keep'],['Lodge','Barbican'],['Beacon','Docks'],['Hammer','Mill1'],['Hammer','Station'],['Hammer','Furnace']].some(pair=>pair.every(n=>names.includes(n)))
    hits.push({names,joint,volume:round(sum*step*step),above1_35:round(upper*step*step),maxArea:round(Math.max(...slices.values())),longestPartOverlapY:round(depth),bounds:bounds.map(round),position:position.map(round),parts,highPoint:highPoint?.map(round),highIDs})
  }
}
const buildings=list.map(o=>({
  name:o.name,zone:o.zone,bounds:o.b.map(round),height:round(o.b[5]-o.b[2]),parts:o.parts.length,
  xyHull:hull(o.parts.flatMap(p=>hull(p.v))).map(([x,y])=>[round(x),round(y)])
}))
hits.sort((a,b)=>a.joint-b.joint||b.volume-a.volume)
if(json)console.log(JSON.stringify({step,buildings,hits},null,2))
else {
  console.log('Sculta X,Y,Z metres. Outer bounds include all trim. Use --json for projected convex hulls.')
  for(const o of buildings)console.log(o.name,fmt(o.bounds),'height',o.height)
  console.log('Quadrature spacing',step,'m. Volumes (total and above Z=1.35) in m³, peak horizontal section in m², one point and part IDs per pair.')
  for(const h of hits)console.log(h.joint?'joint?':h.highPoint?'check':'low',h.names.join('/'),h.volume,h.above1_35,h.maxArea,fmt(h.highPoint||h.position),(h.highIDs||h.parts).join(' '))
}
}
