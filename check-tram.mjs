// Trains only translate along X. Overlap of the projected YZ triangles
// therefore tests the entire journey, including both ends, between frames.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Matrix4,Quaternion,Vector3} from 'three'
import {railEnd} from './tram.mjs'

const data=readFileSync('assets/full.glb'),end=20+data.readUInt32LE(12)
const doc=JSON.parse(data.subarray(20,end)),fixed=[],moving=[]
function attribute(id){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView]
  const Type={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType]
  return new Type(data.buffer,data.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
// Tangency at the running surface of the rail is intentional.
const eps=.0001
function overlap(a,b){
  return a.min.y+eps<b.max.y && b.min.y+eps<a.max.y && a.min.z+eps<b.max.z && b.min.z+eps<a.max.z
}
function separated(a,b){
  for(let i=0;i<3;i++){
    const p=a[i],q=a[(i+1)%3],u=p.z-q.z,v=q.y-p.y
    const dot=t=>t.y*u+t.z*v
    const s=a.map(dot),t=b.map(dot),margin=eps*Math.hypot(u,v)
    if(Math.min(...s)+margin>=Math.max(...t)||Math.min(...t)+margin>=Math.max(...s))return true
  }
  return false
}
function intersects(a,b){
  return overlap(a.box,b.box) && !separated(a.points,b.points) && !separated(b.points,a.points)
}
for(const node of doc.nodes){
  if(node.mesh===undefined||!/^(city_basalt|tram_(station|train|returnTrain))_/.test(node.name))continue
  const pr=doc.meshes[node.mesh].primitives[0],V=attribute(pr.attributes.POSITION),I=attribute(pr.indices)
  const m=new Matrix4().compose(new Vector3(...node.translation||[0,0,0]),
    new Quaternion(...node.rotation||[0,0,0,1]),new Vector3(...node.scale||[1,1,1]))
  const vertices=[]
  for(let j=0;j<V.length;j+=3)vertices.push(new Vector3().fromArray(V,j).applyMatrix4(m))
  const box=new Box3().setFromPoints(vertices),faces=[]
  for(let j=0;j<I.length;j+=3){
    const points=[vertices[I[j]],vertices[I[j+1]],vertices[I[j+2]]]
    const [a,b,c]=points
    if(Math.abs((a.y-c.y)*(b.z-c.z)-(a.z-c.z)*(b.y-c.y))<1e-8)continue
    faces.push({points,box:new Box3().setFromPoints(points)})
  }
  const parts=/^tram_(train|returnTrain)_/.test(node.name)?moving:fixed
  parts.push({box,faces,name:node.name,material:doc.materials[pr.material].name})
}
for(const [name,z] of [['train',34.1],['returnTrain',29.25]]){
  const cars=moving.filter(p=>p.name.startsWith('tram_'+name+'_'))
  assert.ok(cars.length,name+' missing')
  // Each wheel pair rides both sides of the same continuous lower flange.
  assert.ok(fixed.some(({box:{min,max},material})=>material==='steel' &&
    min.x<=-railEnd+eps && max.x>=railEnd-eps && Math.abs(max.y+3.958)<eps &&
    min.z<z-.43 && max.z>z+.43),name+' rail incomplete')
  for(const car of cars)for(const part of fixed){
    if(!overlap(car.box,part.box))continue
    assert.ok(!part.faces.some(a=>car.faces.some(b=>intersects(a,b))),car.name+' intersects '+part.name)
  }
  console.log(name,cars.length,'parts clear over',2*railEnd,'metres')
}
