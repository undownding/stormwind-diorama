import {rig,forgeDuration} from './forge-motion.mjs'
import {fishRig,fishDuration} from './fish-motion.mjs'
import {gryphon} from './gryphon.mjs'
import {flights,flightDuration,poseGryphon} from './gryphon-motion.mjs'
import {displacements,surfaceFor,weights} from './surface-motion.mjs'
import {Vector3,Quaternion,Matrix4,Matrix3} from 'three'
import assert from 'node:assert/strict'

// One clip with shared time and identical simulation functions for the viewer
// and offline tools. Sculta geometry is stored in the original, unposed frame.
export function animateGLB(doc,append,dataFor){
 assert.equal(forgeDuration,fishDuration)
 assert.equal(2*forgeDuration,flightDuration)
 const clip={name:'City flags, fountains, foundry, harbour, aquarium and gryphons',channels:[],samplers:[]}
 doc.animations=[clip]
 const fps=40,frames=2*forgeDuration*fps+1
 function accessor(data,dim,target,bounds=false){
   const bufferView=append(Buffer.from(data.buffer,data.byteOffset,data.byteLength),target)
   const componentType=data instanceof Uint16Array?5123:data instanceof Uint32Array?5125:5126
   const info={bufferView,componentType,count:data.length/dim,type:dim===1?'SCALAR':'VEC'+dim}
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
 function addSampler(path,values,width){
   assert.ok(values.every(Number.isFinite))
   const output=accessor(values,path==='weights'?1:width)
   return clip.samplers.push({input,output,interpolation:'LINEAR'})-1
 }
 function channel(node,path,sample,key){
   let sampler=shared.get(key)
   if(sampler===undefined){
     const width=path==='translation'||path==='scale'?3:4
     const values=new Float32Array(frames*width)
     for(let j=0;j<frames;j++)values.set(sample(j/fps),j*width)
     sampler=addSampler(path,values,width)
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
 exportGryphons(doc,clip,frames,fps,accessor,addSampler)
 for(const mat of doc.materials)if(mat.name==='hexff5716')mat.emissiveFactor=[1,.2,.017]
 console.log('Animation',clip.channels.length,'tracks,',frames,'samples,',surfaceIds.size,'deforming surfaces')
}

// Export the articulated viewer models after the static city has been
// textured. Mirrored limbs share a mesh, including its vertex colours.
function exportGryphons(doc,clip,frames,fps,accessor,addSampler){
 const material=doc.materials.push({name:'Gryphon plumage',pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.8}})-1
 const meshes=new Map()
 function meshFor({geometry:g,name}){
   if(!meshes.has(g)){
     const {position,normal,paint}=g.attributes
     const attributes={POSITION:accessor(position.array,3,34962,true),NORMAL:accessor(normal.array,3,34962),
       COLOR_0:accessor(paint.array,3,34962)}
     const indices=accessor(g.index.array,1,34963)
     meshes.set(g,doc.meshes.push({name,primitives:[{attributes,indices,material}]})-1)
   }
   return meshes.get(g)
 }
 for(const id of flights.keys()){
   const bird=gryphon(id),tracks=[]
   function register(obj){
     const name='gate_Gryphon'+id+'_'+(obj.name||'Joint')+tracks.length
     const node={name},index=doc.nodes.push(node)-1
     if(obj.isMesh)node.mesh=meshFor(obj)
     for(const [path,value] of [['translation',obj.position],['rotation',obj.quaternion],['scale',obj.scale]]){
       const width=path==='rotation'?4:3
       tracks.push({index,path,value,width,data:new Float32Array(frames*width)})
     }
     if(obj.children.length)node.children=obj.children.map(register)
     return index
   }
   doc.scenes[doc.scene??0].nodes.push(register(bird.root))
   // Start sampling at a known landing so even a bird that is out of
   // sight at t=0 holds its last pose at zero scale across the loop.
   const start=Math.round(flights[id][0][0]*fps)
   for(let j=0;j<frames-1;j++){
     const k=(j+start)%(frames-1)
     poseGryphon(bird,id,k/fps)
     for(const {value,data,width} of tracks)value.toArray(data,k*width)
   }
   for(const {index,path,width,data} of tracks){
     data.copyWithin(data.length-width,0,width)
     doc.nodes[index][path]=Array.from(data.subarray(0,width))
     if(data.every((x,i)=>x===data[i%width]))continue
     const sampler=addSampler(path,data,width)
     clip.channels.push({sampler,target:{node:index,path}})
   }
 }
}
