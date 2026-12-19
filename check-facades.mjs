// Inspect the exported geometry, including instanced meshes with non-uniform scales.
// Sculta coordinates in metres. The pipe supplies primitive type and local axes.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {Matrix4,Quaternion,Vector3,Box3,Ray} from 'three'
import assert from 'node:assert/strict'

const bytes=readFileSync('assets/full.glb'),end=20+bytes.readUInt32LE(12)
const doc=JSON.parse(bytes.subarray(20,end)),parts=[],pipes={},rows=[],issues=[]
const groups=JSON.parse(execFileSync(process.execPath,['check-buildings.mjs','--members'],{maxBuffer:4e6}))
const building=new Map(groups.flatMap(b=>b.ids.map(id=>[id,b.name])))
function data(i){
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView]
  const T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
  assert.ok(!v.byteStride)
  return new T(bytes.buffer,bytes.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
for(const n of doc.nodes){
  if(n.mesh===undefined)continue
  const prim=doc.meshes[n.mesh].primitives[0],mat=doc.materials[prim.material]
  if(mat.extras?.sculpture)continue
  const [zone,group,id]=n.name.split('_')
  const lines=pipes[zone]??=readFileSync('assets/'+zone+'.pipe','utf8').split(/\r?\n/)
  const line=lines[id]
  assert.ok(line?.startsWith(n.name+' = ')&&line.includes('mat("'+mat.name+'"'), 'Stale export '+n.name)
  const world=new Matrix4().compose(new Vector3(...n.translation||[0,0,0]),
    new Quaternion(...n.rotation||[0,0,0,1]),new Vector3(...n.scale||[1,1,1]))
  const pos=data(prim.attributes.POSITION),v=[]
  for(let i=0;i<pos.length;i+=3){
    const p=new Vector3().fromArray(pos,i).applyMatrix4(world)
    v.push(p.set(p.x,-p.z,p.y))
  }
  const box=new Box3().setFromPoints(v)
  parts.push({name:n.name,zone,group,line,mat:mat.name,v,idx:data(prim.indices),box,center:box.getCenter(new Vector3())})
}
const vec=(x,y,z=0)=>new Vector3(x,y,z)
const round=v=>+v.toFixed(4)
const xyz=p=>p.toArray().map(round)
const point=vec(),ray=new Ray()
// Find the near and far side of each solid on this line. Also catches panes
// completely buried inside a wall, even when the wall is much thicker than the recess.
function spans(list,at,normal){
  ray.origin.copy(at).addScaledVector(normal,-100)
  ray.direction.copy(normal)
  const hits=[]
  for(const part of list){
    if(!ray.intersectsBox(part.box))continue
    const crossings=[]
    const {idx,v}=part
    for(let i=0;i<idx.length;i+=3){
      if(!ray.intersectTriangle(v[idx[i]],v[idx[i+1]],v[idx[i+2]],false,point))continue
      crossings.push(point.sub(at).dot(normal))
    }
    // A complete ring has two separated intersections on a diameter.
    // Merge shared-edge hits before pairing solid intervals.
    crossings.sort((a,b)=>a-b)
    const z=crossings.filter((v,i)=>!i||v-crossings[i-1]>.000001)
    for(let i=0;i<z.length;i+=2)hits.push({part,lo:z[i],hi:z[i+1]??z[i]})
  }
  return hits
}
// Distinguish door boards from other timber by their section in the source
// profile. Count them per building below, so a missing leaf cannot pass silently.
function classify({mat,zone,group,line}){
  if(['wood','hex835236','hex774a2e','hex79472d'].includes(mat)){
    if(zone==='city'&&line.includes('box(0.132,0.033,1.549)'))return 'door'
    if(['spires','harbor'].includes(group)&&line.includes('box(0.046,0.108,'))return 'door'
    if(zone==='trade'&&/box\([.\d]+,0\.076,/.test(line))return 'door'
    if(group==='housing'&&line.includes('box(0.132,0.051,1.489)'))return 'door'
    if(group==='command'&&line.includes('box(0.129,0.056,'))return 'door'
    if(group==='makers'&&line.includes('box(0.216,0.039,1.92)'))return 'door'
    if(group==='threshold'&&line.includes('box(0.035,0.099,0.693)'))return 'door'
    if(zone==='landmarks'&&/box\([.\d]+,0\.059,/.test(line))return 'door'
  }
  if(group==='smelter'&&line.includes('box(0.624,0.059,0.928)'))return 'door'
  if(group==='eaves'&&line.includes('box(0.18,0.05,1.1)'))return 'slit'
  if(group==='smelter'&&mat==='lamp'&&line.includes('extrude2d'))return 'vent'
  if(group==='makers'&&mat==='lamp'&&line.includes('box(1.988,'))return 'transom'
  if(group==='harbor'&&mat==='lamp')return 'beacon'
  if(group==='ships'&&mat==='dark')return 'porthole'
  if(zone==='landmarks'&&line.includes('extrude2d')){
    if(line.includes(',-0.035,0.035)')&&['lamp','aqua'].includes(mat))return 'rose'
    if(line.includes(',-0.024,0.024)')&&['navy','glass','lamp','dark'].includes(mat))return 'lancet'
  }
  if(group==='spires'&&mat==='aqua'&&line.includes('box('))return 'rect'
  if(mat==='lantern')return 'lantern'
  if(mat!=='glass')return
  if(line.includes('box('))return 'rect'
  if(line.includes('cyl(')&&line.includes('rot('))return 'round'
  throw Error('Unclassified glass '+line)
}
const seen=new Map()
for(const part of parts){
  const type=classify(part)
  if(!type)continue
  const {name,line,center,box,mat,zone,group}=part
  const row={name,zone,group,type,mat,at:xyz(center),building:building.get(name)}
  rows.push(row)
  const key=[...row.at,...xyz(box.getSize(vec()))].join(',')
  if(seen.has(key))issues.push({...row,reason:'duplicate',other:seen.get(key)})
  seen.set(key,name)
  const near=box.clone().expandByScalar(.17),list=parts.filter(q=>q.box.intersectsBox(near))
  if(type==='lantern'||type==='beacon'){
    let clear=0
    for(let i=0;i<16;i++){
      const angle=(i+.37)*Math.PI/8
      const hits=spans(list,center,vec(Math.cos(angle),Math.sin(angle)))
      const face=hits.find(t=>t.part===part).hi
      if(!hits.some(t=>t.part!==part&&t.hi>=face&&t.lo<face+.115))clear++
    }
    row.visible=clear/16
    if(clear<6)issues.push({...row,reason:'covered'})
    continue
  }
  const [,ry,rz]=line.match(/rot\(([^)]+)\)/)?.[1].split(',').map(Number)??[0,0,0]
  const [a,b]=line.match(/box\(([^)]+)\)/)?.[1].split(',').map(Number)??[]
  // The narrowest shop door planks are deeper than they are wide.
  const acrossX=a<b&&!(zone==='trade'&&type==='door')
  const angle=(rz+(ry===90||acrossX?90:0))*Math.PI/180
  const n=vec(Math.sin(angle),-Math.cos(angle)),u=vec(-n.y,n.x)
  const w=2*Math.max(...part.v.map(v=>v.clone().sub(center).dot(u))),h=box.max.z-box.min.z
  let total=0
  const directions=(['rect','door','round'].includes(type)?[1,-1]:[1]).map(s=>({s,visible:0,blockers:{}}))
  function sample(x,z){
    const p=center.clone().addScaledVector(u,x)
    p.z+=z
    return spans(list,p,n)
  }
  for(let j=0;j<15;j++)for(let i=0;i<13;i++){
    const hits=sample(w*((i+.47)/13-.5),h*((j+.53)/15-.5))
    const pane=hits.find(t=>t.part===part)
    if(!pane)continue
    total++
    for(const d of directions){
      const {s}=d,face=s>0?pane.hi:-pane.lo
      const block=hits.find(t=>t.part!==part&&(s>0?t.hi:-t.lo)>=face-.0001&&(s>0?t.lo:-t.hi)<face+.115)
      if(block)d.blockers[block.part.name]=(d.blockers[block.part.name]||0)+1
      else d.visible++
    }
  }
  assert.ok(total>0,'No pane samples on '+name)
  const best=directions.sort((a,b)=>b.visible-a.visible)[0]
  row.visible=round(best.visible/total)
  row.blocker=Object.entries(best.blockers).sort((a,b)=>b[1]-a[1])[0]?.[0]
  row.normal=xyz(n.clone().multiplyScalar(best.s))
  if(row.visible<.45)issues.push({...row,reason:'covered'})
  if(['rect','round','porthole','lancet'].includes(type)){
    const frame=['timber','wood','slate','slateBlock','iron','dark','navy','bronze','brass','trim','steel']
    const rim=[1,-1].flatMap(s=>[[s*(w/2+.016),type==='lancet'?-h*.24:0],[0,s*(h/2+.016)]])
    const offsets=type==='rect'?[-.27,0,.27]:[0]
    row.edges=rim.filter(([x,z])=>offsets.every(f=>sample(x+(x?0:w*f),z+(x?h*f:0)).some(t=>
      t.part!==part&&frame.includes(t.part.mat)&&(best.s>0?t.hi:-t.lo)>-.045&&(best.s>0?t.lo:-t.hi)<.15))).length
    if(row.edges<4)issues.push({...row,reason:'frame'})
    if(zone==='city'&&['trade','town'].includes(group)){
      const samples=[[0,h*.31],[0,-h*.31],[-w*.32,h*.092],[w*.32,h*.092]]
      if(!samples.every(([x,z])=>sample(x,z).some(t=>t.part.mat==='timber'&&
        (best.s>0?t.hi:-t.lo)>.014&&(best.s>0?t.lo:-t.hi)<.075)))issues.push({...row,reason:'mullion'})
    }
  }
}
const counts=Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.type)).map(([k,v])=>[k,v.length]))
const byBuilding=Object.groupBy(rows,r=>r.building)
const entrances=[]
for(const {name,zone} of groups){
  const openings=byBuilding[name]||[]
  const boards=openings.filter(r=>r.type==='door')
  const expected=/^(House|WestShop|Cottage)/.test(name)?5:
    /^Mill/.test(name)?8:zone==='trade'&&name!=='Court'?14:
    ({Spire1:7,Spire3:7,Beacon:7,command:11,Lodge:6,Furnace:1,Keep:2,Cathedral:2}[name]||0)
  if(boards.length!==expected)issues.push({name,reason:'doorCount',actual:boards.length,expected})
  if(expected)entrances.push({name,boards:boards.length})
  if(/^(House|WestShop)/.test(name)){
    const windows=openings.filter(r=>r.type==='rect')
    const sides=Object.values(Object.groupBy(windows,r=>r.normal.join(',')))
    if(sides.length!==4||sides.some(s=>s.length!==4))issues.push({name,reason:'facades'})
  }
}
// Census guards catch a dropped loop or material change even when the
// remaining parts still have perfect visibility.
// The five glazed panels above the tram entrance are included in the rectangular panes.
// The two gryphon bays replace two arrow slits on the right curtain.
const inventory={rect:706,round:18,lancet:269,rose:36,porthole:56,transom:4,door:297,
  slit:10,vent:12,lantern:84,beacon:1}
for(const [name,expected] of Object.entries(inventory)){
  if(counts[name]!==expected)issues.push({name,reason:'count',actual:counts[name]||0,expected})
}
if(process.argv.includes('--json'))console.log(JSON.stringify({counts,issues,rows,entrances}))
else{
  console.log(counts,'Door assemblies',entrances.length)
  for(const r of issues)console.log(r.reason,r.name,r.at?.join(',')??r.actual,r.visible??r.expected,r.blocker,r.edges??'',r.other??'')
  console.log('Issues',issues.length)
  if(issues.length)process.exitCode=1
}
