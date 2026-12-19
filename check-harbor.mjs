// Run "node build.mjs city harbor" then "node check-harbor.mjs".
// Check glTF world geometry after Sculta instancing. Each cloth triangle is
// enclosed by its full ±8 cm wind envelope, including the tied edges.
import fs from 'node:fs'
import { Box3, Vector3, Quaternion, Matrix4, Triangle } from 'three'

function load(name) {
  const file=fs.readFileSync('assets/'+name+'.glb')
  const end=20+file.readUInt32LE(12),doc=JSON.parse(file.subarray(20,end).toString())
  function read(i) {
    const a=doc.accessors[i],v=doc.bufferViews[a.bufferView]
    const Type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
    return new Type(file.buffer,file.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
  }
  return doc.nodes.filter(n=>n.mesh!==undefined).map(n=>{
    const p=doc.meshes[n.mesh].primitives[0],positions=read(p.attributes.POSITION),idx=read(p.indices)
    const tx=new Matrix4().compose(new Vector3(...(n.translation||[0,0,0])),new Quaternion(...(n.rotation||[0,0,0,1])),new Vector3(...(n.scale||[1,1,1])))
    const vertices=Array.from({length:positions.length/3},(_,i)=>new Vector3().fromArray(positions,3*i).applyMatrix4(tx))
    const box=new Box3().setFromPoints(vertices)
    const sail=n.name.match(/^harbor_canvas(\d+)_/)
    return {name:n.name,id:Number(n.name.split('_').at(-1)),mat:doc.materials[p.material].name,box,vertices,idx,sail:sail?+sail[1]:-1}
  }).sort((a,b)=>a.id-b.id)
}
const harbor=load('harbor'), shore=load('city').filter(n=>n.mat!=='water'&&n.box.max.y>-.6)
const docks=harbor.filter(n=>n.name.startsWith('harbor_harbor_'))
const ships=harbor.filter(n=>!docks.includes(n))
const heading=[-.022,.023,-.212,.051]
if(ships.length%4||ships.filter(n=>n.sail>=0).length!==24)throw Error('Expected four matching ship assemblies and 24 sail panels')
const boats=heading.map((ang,i)=>ships.slice(i*ships.length/4,(i+1)*ships.length/4))
function triangles(part) {
  if(!part.tris){
    part.tris=[]
    for(let i=0;i<part.idx.length;i+=3){
      part.tris.push(new Triangle(...[0,1,2].map(j=>part.vertices[part.idx[i+j]])))
    }
  }
  return part.tris
}
function envelope(part){
  if(!part.cells){
    const ang=heading[part.sail>>1]
    const d=part.sail<0?new Vector3():new Vector3(.08*Math.abs(Math.cos(ang)),0,.08*Math.abs(Math.sin(ang)))
    part.cells=triangles(part).map(t=>new Box3().setFromPoints([t.a,t.b,t.c]).expandByVector(d))
    part.outer=part.box.clone().expandByVector(d)
  }
  return part
}
function separation(a,b) {
  return Math.hypot(...['x','y','z'].map(k=>Math.max(0,a.min[k]-b.max[k],b.min[k]-a.max[k])))
}
// A nonzero minimum of enclosing-box separations is a conservative certificate.
// For close approaches subdivide to triangle boxes and, if necessary, use SAT.
function compare(label,A,B) {
  let min=Infinity,near=[],fail=0
  for(let a of A)for(let b of B){
    const guard=(a.sail>=0?.08:0)+(b.sail>=0?.08:0)
    if(separation(a.box,b.box)>guard+min)continue
    const p=envelope(a),q=envelope(b)
    const gap=separation(p.outer,q.outer)
    if(gap>min)continue
    if(gap>.01){min=gap;continue}
    let hit=false
    for(let cell of p.cells){
      if(separation(cell,q.outer)>min)continue
      for(let j=0;j<q.cells.length;j++){
        const d=separation(cell,q.cells[j])
        if(d>min)continue
        if(d>0){min=d;continue}
        if(b.sail<0&&!cell.intersectsTriangle(q.tris[j]))continue
        hit=true
        break
      }
      if(hit)break
    }
    if(hit){
      if(fail++<6)near.push([a.name,b.name])
      process.exitCode=1
    }
  }
  console.log(label,fail?'overlapping bounds: '+fail:'clear',near.length?near:'')
}
for(let i=0;i<4;i++){
  const boat=boats[i]
  const cloth=boat.filter(n=>n.sail>=0)
  if(cloth.length!==6||cloth.some(p=>(p.sail>>1)!==i))throw Error('Sail group order changed')
  compare('Ship '+(i+1)+' sails vs standing rigging and hull',cloth,boat.filter(n=>n.sail<0))
  compare('Ship '+(i+1)+' fore vs aft canvas',cloth.slice(0,3),cloth.slice(3))
  compare('Ship '+(i+1)+' vs quay, piers and cranes',boat,docks)
  compare('Ship '+(i+1)+' vs island and coast',boat,shore)
  for(let j=i+1;j<4;j++)compare('Ships '+(i+1)+' vs '+(j+1),boat,boats[j])
}
