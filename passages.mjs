// Check the built GLB rather than just the intended gate dimensions.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const bytes=readFileSync('assets/full.glb')
const end=20+bytes.readUInt32LE(12),doc=JSON.parse(bytes.subarray(20,end))
const data=id=>{
 const a=doc.accessors[id],b=doc.bufferViews[a.bufferView]
 const Read={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
 return new Read(bytes.buffer,bytes.byteOffset+end+8+b.byteOffset+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
const geometry=new Map(),list=[],mat=new T.MeshBasicMaterial({side:T.DoubleSide})
const area=new T.Box3(new T.Vector3(-9.7,.35,8),new T.Vector3(9.7,3.05,34))
for(const n of doc.nodes){
 if(n.mesh===undefined)continue
 if(!geometry.has(n.mesh)){
   const pr=doc.meshes[n.mesh].primitives[0],g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(data(pr.attributes.POSITION),3))
   g.setIndex(new T.BufferAttribute(data(pr.indices),1))
   g.computeBoundingBox()
   geometry.set(n.mesh,g)
 }
 const obj=new T.Mesh(geometry.get(n.mesh),mat)
 obj.name=n.name
 obj.position.fromArray(n.translation||[0,0,0])
 obj.quaternion.fromArray(n.rotation||[0,0,0,1])
 obj.scale.fromArray(n.scale||[1,1,1])
 obj.updateMatrixWorld()
 if(obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld).intersectsBox(area))list.push(obj)
}
const ray=new T.Raycaster()
function check(u,v,height){
 ray.set(new T.Vector3(u,height,v),new T.Vector3(0,-1,0))
 let hit=ray.intersectObjects(list,false)[0]
 if(!hit||hit.point.y<.89||hit.point.y>1.32)throw new Error(JSON.stringify({u,v,hit:hit?.object?.name,h:hit?.point?.y}))
}
for(const s of [-1,1]){
 const route=[[0,33.2],[0,26.1],[1.44,24.96],[2.56,23.91],[4.09,23.34],[5.88,22.84],[7.04,21.96],[7.21,18.16],[4.54,17.93],[2.68,17.9],[2.68,13.22],[2.26,8.94]]
 for(let i=1;i<route.length;i++){
  for(let k=0;k<14;k++){
   let [x,z]=route[i].map((n,j)=>T.MathUtils.lerp(route[i-1][j],n,k/14))
   for(let dx of [-.22,0,.22])check(x*s+dx,z,2.76)
  }
 }
}
ray.set(new T.Vector3(0,2.1,20.91),new T.Vector3(0,0,-1))
const center=ray.intersectObjects(list,false)[0]
assert.ok(center.distance<.29)
console.log('Both pedestrian routes clear at 924 sample points. Centre closed by',center.object.name)
