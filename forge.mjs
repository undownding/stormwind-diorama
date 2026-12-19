import * as T from 'three'
import {isSurface,weights} from './surface-motion.mjs'
import {fishRig} from './fish-motion.mjs'
import {rig, strikeAge} from './forge-motion.mjs'

// Keep moving geometry out of the static AO bake. Every shadow and reflection
// pass then sees the same live transforms as the main camera.
export function ironworks(scene,models,uniforms,shoal){
 const moving=[]
 for(const [id,part] of Object.entries({...rig,...fishRig})){
   const mesh=models[id]
   if(!mesh)throw Error('Missing animated group '+id)
   const pivot=new T.Group()
   pivot.name=id
   if(part.pivot)pivot.position.fromArray(part.pivot)
   mesh.position.copy(pivot.position).negate()
   pivot.add(mesh)
   if(part.pose)shoal.add(pivot)
   else scene.add(pivot)
   moving.push({part,pivot})
 }
 const surfaces=Object.entries(models).filter(([id])=>isSurface(id))
 const sparks=sparkShower()
 scene.add(sparks.mesh)
 return {
   glow:sparks.mesh,
   update(time){
     for(const {part,pivot} of moving){
       if(part.pose){
         const {position,quaternion}=part.pose(time)
         pivot.position.fromArray(position)
         pivot.quaternion.fromArray(quaternion)
       }
       if(part.angle)pivot.rotation.z=part.angle(time)
       if(part.y)pivot.position.y=part.y(time)
       if(part.scale)pivot.scale.y=part.scale(time)
     }
     for(const [id,obj] of surfaces)obj.morphTargetInfluences=weights(id,time)
     const age=strikeAge(time)
     uniforms.worksTime.value=time
     uniforms.impact.value=Math.exp(-age*13.6)
     sparks.step(time,age)
   }
 }
}

// Short trails follow the tangent of each ballistic path. A shower leaves
// the die on contact, and smaller droplets land back in the pool.
function sparkShower(){
 const sparks=[],v=new T.Vector3(),up=new T.Vector3(0,1,0),dummy=new T.Object3D(),rgb=new T.Color()
 let seed=91
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<118;i++){
   const hit=i<69
   const a=random()*Math.PI*2,r=hit?2.27+random()*3.2:.39+random()*1.45
   let x=Math.cos(a),z=Math.sin(a)
   let start=hit?[-1.792+.45*x,2.633,-39.066+.21*z]:[-5.1+(random()-.5)*.61,1.774,-39.395]
   const vy=hit?.64+random()*2.61:.53+random()*2.13
   sparks.push({hit,start,vx:x*r,vz:z*r,vy,delay:random()*(hit?.049:1.5),life:hit?.19+random()*.34:vy/5.6,s:.009+random()*.013})
 }
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
   new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),sparks.length)
 mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.name='Hot scale and iron droplets'
 return {mesh,step(time,age){
   let count=0
   for(let {hit,start,vx,vy,vz,delay,life,s} of sparks){
     const t=hit?age-delay:(time+delay)%1.5
     if(t<0||t>life)continue
     const decay=1-t/life
     dummy.position.set(start[0]+t*vx,start[1]+t*(vy-5.6*t),start[2]+t*vz)
     if(hit&&dummy.position.y<1.18)continue
     const speed=v.set(vx,vy-11.2*t,vz).length()
     dummy.quaternion.setFromUnitVectors(up,v.normalize())
     const r=s*(.42+.65*decay)
     dummy.scale.set(r,r+speed*(hit?.014:.008),r)
     dummy.updateMatrix()
     mesh.setMatrixAt(count,dummy.matrix)
     mesh.setColorAt(count,rgb.setRGB(1.5+4*decay,decay*decay*2.13+.119,.036+.36*decay**4))
     count++
   }
   mesh.count=count
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }}
}
