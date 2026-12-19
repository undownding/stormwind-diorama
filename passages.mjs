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
const area=new T.Box3(new T.Vector3(-9.7,.35,8),new T.Vector3(22.5,4.8,34))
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
 obj.userData.material=doc.materials[doc.meshes[n.mesh].primitives[0].material].name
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

// The exterior approach must stay clear up to the recessed stone backing.
// From inside the city the same samples must hit the unbroken wall face.
const inward=new T.Vector3(-3,0,-24.8).normalize()
const outward=inward.clone().negate()
const across=new T.Vector3(-inward.z,0,inward.x)
const down=new T.Vector3(0,-1,0)
const spacing=Math.hypot(24.8,3)/6
const at=(u,v,h)=>new T.Vector3(17.6,h,13.5).addScaledVector(across,u-spacing/2).addScaledVector(inward,v)
// The bay next to the tower is solid again.
ray.set(at(-spacing,-1.8,3.45),inward)
assert.ok(ray.intersectObjects(list,false)[0]?.distance<.8,'Missing wall beside the royal tower')
function checkPlank(u,v){
 ray.set(at(u,v,3),down)
 const deck=ray.intersectObjects(list,false).find(hit=>['wood','hex835236'].includes(hit.object.userData.material))
 assert.ok(deck&&Math.abs(deck.point.y-2.4)<.02,`Missing landing at ${u}, depth ${v}`)
}
for(const x of [0,spacing]){
 ray.far=8
 for(let i=-6;i<=6;i++){
   const u=i*.2
   for(let h=2.54;h<=3.18+1.09*Math.sqrt(1-(u/1.43)**2);h+=.15){
     ray.set(at(x+u,-6.8,h),inward)
     const hit=ray.intersectObjects(list,false)[0]
     assert.ok(hit&&Math.abs(hit.distance-7.5)<.07,`Missing or obstructed recess at ${x}, offset ${u}, height ${h}`)
     ray.set(at(x+u,1.5,h),outward)
     const back=ray.intersectObjects(list,false)[0]
     assert.ok(back&&Math.abs(back.distance-.46)<.01,`Open city wall at ${x}, offset ${u}, height ${h}`)
   }
 }
 ray.far=1.5
 for(const v of [-1.9,-.7,.5])checkPlank(x+.375,v)
 for(const [u,h] of [[0,4.6],[-1.63,3],[1.63,3]]){
   ray.set(at(x+u,-1.8,h),inward)
   assert.ok(ray.intersectObjects(list,false).length,`Missing arch surround at ${x}, offset ${u}`)
 }
}
// A continuous floor and headroom behind the central pier, then a short
// descending stair cut into the left side wall.
ray.far=spacing
for(const v of [-.5,0,.5]){
 checkPlank(spacing/2,v)
 for(const h of [2.55,3.2,3.94]){
   ray.set(at(0,v,h),across)
   assert.equal(ray.intersectObjects(list,false).length,0,'Blocked between gryphon bays')
 }
}
for(const [i,u] of [-1.12,-1.37,-1.595,-1.805,-2.015].entries()){
 ray.set(at(u,0,3.6),down)
 const tread=ray.intersectObjects(list,false)[0]
 assert.ok(tread&&Math.abs(tread.point.y-(2.311-i*.092))<.01,`Missing stair tread ${i+1}`)
}
console.log('Connected gryphon bays with solid rear wall, timber floor and five descending steps')
