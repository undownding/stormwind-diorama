import {rig,forgeDuration} from './forge-motion.mjs'
import {fishRig,fishDuration} from './fish-motion.mjs'
import {displacements,surfaceFor,weights} from './surface-motion.mjs'
import {Vector3,Quaternion,Matrix4,Matrix3} from 'three'
import assert from 'node:assert/strict'

// One clip with shared time and identical simulation functions for the viewer
// and offline tools. Sculta geometry is stored in the original, unposed frame.
export function animateGLB(doc,append,dataFor){
 assert.equal(forgeDuration,fishDuration)
 const clip={name:'City flags, fountains, foundry, harbour and aquarium',channels:[],samplers:[]}
 doc.animations=[clip]
 const fps=40,frames=2*forgeDuration*fps+1
 function accessor(data,dim,target,bounds=false){
   const bufferView=append(Buffer.from(data.buffer,data.byteOffset,data.byteLength),target)
   const info={bufferView,componentType:5126,count:data.length/dim,type:dim===1?'SCALAR':'VEC'+dim}
   if(bounds){
     info.min=Array(dim).fill(Infinity)
     info.max=Array(dim).fill(-Infinity)
     for(let i=0;i<data.length;i++){
       info.min[i%dim]=Math.min(info.min[i%dim],data[i])
       info.max[i%dim]=Math.max(info.max[i%dim],data[i])
     }
   }
   return doc.accessors.push(info)-1
 }
 const input=accessor(Float32Array.from({length:frames},(_,i)=>i/fps),1,undefined,true)
 const shared=new Map()
 function channel(node,path,sample,key){
   let sampler=shared.get(key)
   if(sampler===undefined){
     const width=path==='translation'||path==='scale'?3:4
     const values=new Float32Array(frames*width)
     for(let j=0;j<frames;j++)values.set(sample(j/fps),j*width)
     assert.ok(values.every(Number.isFinite))
     const output=accessor(values,path==='weights'?1:width)
     sampler=clip.samplers.push({input,output,interpolation:'LINEAR'})-1
     if(key)shared.set(key,sampler)
   }
   clip.channels.push({sampler,target:{node,path}})
 }
 for(const [id,part] of Object.entries({...rig,...fishRig})){
   const i=doc.nodes.findIndex(n=>n.name===id&&n.children?.length)
   assert.ok(i>=0,'Missing parent '+id)
   const node=doc.nodes[i]
   if(part.pivot){
     assert.ok(!node.matrix&&!node.translation&&!node.rotation&&!node.scale)
     node.translation=part.pivot
     const child={name:id+' center',translation:part.pivot.map(v=>-v),children:node.children}
     node.children=[doc.nodes.push(child)-1]
   }
   if(part.pose){
     channel(i,'translation',t=>part.pose(t).position)
     channel(i,'rotation',t=>part.pose(t).quaternion)
   }
   if(part.angle)channel(i,'rotation',t=>[0,0,Math.sin(.5*part.angle(t)),Math.cos(.5*part.angle(t))])
   if(part.y)channel(i,'translation',t=>[0,part.y(t),0])
   if(part.scale)channel(i,'scale',t=>[1,part.scale(t),1])
 }
 const refs=new Map()
 for(const node of doc.nodes)if(node.mesh!==undefined)refs.set(node.mesh,(refs.get(node.mesh)||0)+1)
 const v=new Vector3(),surfaceIds=new Set()
 for(const [i,node] of doc.nodes.entries()){
   if(node.mesh===undefined)continue
   const id=surfaceFor(node.name)
   if(!id)continue
   surfaceIds.add(id)
   const world=new Matrix4().compose(new Vector3().fromArray(node.translation||[0,0,0]),
     new Quaternion().fromArray(node.rotation||[0,0,0,1]),new Vector3().fromArray(node.scale||[1,1,1]))
   const inv=new Matrix3().setFromMatrix4(world).invert()
   const source=doc.meshes[node.mesh]
   const primitives=source.primitives.map(pr=>{
     const pts=dataFor(pr.attributes.POSITION).slice()
     for(let j=0;j<pts.length;j+=3)v.fromArray(pts,j).applyMatrix4(world).toArray(pts,j)
     const targets=displacements(id,pts).map(delta=>{
       for(let j=0;j<delta.length;j+=3)v.fromArray(delta,j).applyMatrix3(inv).toArray(delta,j)
       return {POSITION:accessor(delta,3,34962,true)}
     })
     return {...pr,targets}
   })
   const mesh={...source,name:node.name,primitives,weights:[0,0,0,0]}
   if(refs.get(node.mesh)>1)node.mesh=doc.meshes.push(mesh)-1
   else doc.meshes[node.mesh]=mesh
   channel(i,'weights',t=>weights(id,t),id.startsWith('canvas')?'sails':id)
 }
 assert.equal(surfaceIds.size,13)
 for(const mat of doc.materials)if(mat.name==='hexff5716')mat.emissiveFactor=[1,.2,.017]
 console.log('Animation',clip.channels.length,'tracks,',frames,'samples,',surfaceIds.size,'deforming surfaces')
}
