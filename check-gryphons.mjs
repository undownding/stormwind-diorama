// Sample the articulated wings and feet at the same rate as the GLB clip.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Matrix4,Vector3,Quaternion} from 'three'
import {gryphon} from './gryphon.mjs'
import {deck,flights,flightDuration,flightPose,poseGryphon} from './gryphon-motion.mjs'

const bytes=readFileSync('assets/full.glb')
const doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
const obstacles=[]
for(const n of doc.nodes){
 if(n.mesh===undefined||!/^(grove_|gate_(Hammer|Marshal|Ranger|Sage|Sentinel)_)/.test(n.name))continue
 const {POSITION}=doc.meshes[n.mesh].primitives[0].attributes
 const {min,max}=doc.accessors[POSITION]
 const matrix=new Matrix4().compose(new Vector3(...n.translation||[0,0,0]),
   new Quaternion(...n.rotation||[0,0,0,1]),new Vector3(...n.scale||[1,1,1]))
 const box=new Box3(new Vector3(...min),new Vector3(...max)).applyMatrix4(matrix)
 if(box.max.z>14)obstacles.push({box,name:n.name})
}
assert.ok(obstacles.length)

const toWall=new Matrix4().makeRotationY(-Math.atan2(3,24.8))
  .multiply(new Matrix4().makeTranslation(-17.6,-deck,-13.5))
const point=new Vector3(),matrix=new Matrix4()
function checkBay(root,p,t){
 const center=p.side*Math.hypot(24.8,3)/12
 let bottom=Infinity
 root.traverse(o=>{
   if(!o.isMesh)return
   matrix.multiplyMatrices(toWall,o.matrixWorld)
   const positions=o.geometry.attributes.position
   for(let i=0;i<positions.count;i++){
     const {x,y,z}=point.fromBufferAttribute(positions,i).applyMatrix4(matrix)
     bottom=Math.min(bottom,y)
     const u=Math.abs(x-center)
     // The dressed arch, flanking piers and lower curbs project by
     // different amounts. Keep the wing tips clear of all three.
     if(z<-.65 || z<1.82&&u>1.39 || z<2.23&&y<.362&&u>1.24 ||
        z<1.285&&y>3.18-deck+1.175*Math.sqrt(1-(u/1.45)**2))
       assert.fail(o.name+' intersects landing surround at '+t)
   }
 })
 assert.ok(bottom>-.01,'Below deck at '+t)
 if(p.age>=0&&p.age<=p.hold)assert.ok(bottom<.025,'Floating at '+t)
}

const birds=flights.map((_,id)=>gryphon(id))
const stops=birds.map(()=>0)
let arrivals=0,departures=0
for(let frame=0;frame<flightDuration*40;frame++){
 const t=frame/40,traffic=[]
 for(const [id,bird] of birds.entries()){
   const p=flightPose(id,t),prev=flightPose(id,t-.025)
   if(!p&&!prev)continue
   if(!p||!prev){
     const edge=p||prev
     assert.ok(!edge.scale&&(Math.abs(edge.x)>40.52||edge.z>36.52),'Visible reset at '+t)
     if(p)arrivals++
     else departures++
     continue
   }
   assert.ok(Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z)<.4,'Discontinuous flight at '+t)
   if(prev.age<0&&p.age>=0){
     stops[id]++
     assert.ok(p.hold>=7.5&&p.hold<=9,'Unexpected rest duration for gryphon '+id)
   }
   poseGryphon(bird,id,t)
   bird.root.updateMatrixWorld()
   const box=new Box3().setFromObject(bird.root,true)
   for(const other of traffic)assert.ok(!box.intersectsBox(other),'Overlapping flights at '+t)
   traffic.push(box)
   for(const o of obstacles)if(box.intersectsBox(o.box))assert.fail('Obstructed by '+o.name+' at '+t)
   if(p.y<6)checkBay(bird.root,p,t)
 }
}
assert.deepEqual(stops,[1,1,1,1])
assert.equal(arrivals,4)
assert.equal(departures,arrivals)
console.log(birds.length,'gryphons,',arrivals,'arrivals and',departures,'departures clear over',flightDuration,'seconds')
