// Add per-instance UVs to the compact Sculta scene while preserving all editable nodes.
// Mesh scales are frequently non-uniform. Derive the frame in world units, then
// transform it back to each node's local tangent space.
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {Matrix4,Matrix3,Vector3,Quaternion} from 'three'
import {animateGLB} from './animation.mjs'
import {lionUV} from './flags.mjs'
import {normalMaps,mapForMaterial,pavingFrame} from './normal-maps.mjs'
import assert from 'node:assert/strict'
const src=read('assets/full.glb')
const end=20+src.readUInt32LE(12)
const gltf=JSON.parse(src.subarray(20,end))
const bin=[src.subarray(end+8)]
let length=bin[0].length
const dataFor=id=>{
 const ac=gltf.accessors[id],view=gltf.bufferViews[ac.bufferView]
 const Type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[ac.componentType]
 return new Type(src.buffer,src.byteOffset+end+8+(view.byteOffset||0)+(ac.byteOffset||0),ac.count*(ac.type==='VEC3'?3:1))
}
function append(bytes,target){
 const index=gltf.bufferViews.length
 gltf.bufferViews.push({buffer:0,byteOffset:length,byteLength:bytes.length,target})
 const pad=(4-bytes.length%4)%4
 bin.push(bytes,Buffer.alloc(pad));length+=bytes.length+pad
 return index
}
function array(data,dim){
 const bufferView=append(Buffer.from(data.buffer),34962)
 return gltf.accessors.push({bufferView,componentType:5126,count:data.length/dim,type:'VEC'+dim})-1
}
gltf.images=normalMaps.map(({name})=>({name:name+' normal',mimeType:'image/png',bufferView:append(read('assets/'+name+'-normal.png'))}))
gltf.samplers=[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}]
gltf.textures=normalMaps.map((_,source)=>({sampler:0,source}))
// A single clamped print covers both the wall banners and the royal flag.
const source=gltf.images.push({name:'Stormwind lion',mimeType:'image/png',bufferView:append(read('assets/lion.png'))})-1
const sampler=gltf.samplers.push({magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071})-1
const lion=gltf.textures.push({sampler,source})-1
for(let m of gltf.materials){
 const map=mapForMaterial.get(m.name)
 if(map)m.normalTexture={index:normalMaps.indexOf(map),scale:map.scale}
 if(['basin','cascade','spray'].includes(m.name)){
   m.pbrMetallicRoughness.roughnessFactor=.21
   if(m.name!=='basin'){
     m.alphaMode='BLEND'
     m.pbrMetallicRoughness.baseColorFactor[3]=m.name==='cascade'?.61:.81
   }
 }
 if(m.name==='lionCloth'){
   m.pbrMetallicRoughness.baseColorFactor=[1,1,1,1]
   m.pbrMetallicRoughness.baseColorTexture={index:lion}
 }
}
const up=new Vector3(0,1,0),v=new Vector3(),n=new Vector3(),t=new Vector3(),b=new Vector3()
const A=new Matrix4(),inv=new Matrix3(),normal=new Matrix3(),rot=new Quaternion(),scale=new Vector3()
const mapped=normalMaps.map(()=>0)
const originals=gltf.meshes
const next=[],unmapped=new Map()
for(let node of gltf.nodes){
 if(node.mesh===undefined)continue
 const mesh=originals[node.mesh],pr=mesh.primitives[0],mat=gltf.materials[pr.material]
 if(!mat.normalTexture && mat.name!=='lionCloth'){
   if(!unmapped.has(node.mesh))unmapped.set(node.mesh,next.push(mesh)-1)
   node.mesh=unmapped.get(node.mesh)
   continue
 }
 const positions=dataFor(pr.attributes.POSITION),normals=dataFor(pr.attributes.NORMAL)
 A.compose(v.fromArray(node.translation||[0,0,0]),rot.fromArray(node.rotation||[0,0,0,1]),scale.fromArray(node.scale||[1,1,1]))
 if(mat.name==='lionCloth'){
   const attributes={...pr.attributes,TEXCOORD_0:array(lionUV(node.name,positions,A),2)}
   node.mesh=next.push({name:node.name,primitives:[{...pr,attributes}]})-1
   continue
 }
 const idx=mat.normalTexture.index
 mapped[idx]++
 normal.getNormalMatrix(A)
 inv.setFromMatrix4(A).invert()
 const {name,width,height}=normalMaps[idx]
 const floor=name==='brick'?pavingFrame(positions,dataFor(pr.indices),A):null
 const angle=floor?.angle??0
 const horizontal=new Vector3(Math.cos(angle),0,Math.sin(angle))
 const uv=new Float32Array(positions.length/3*2)
 const tangent=new Float32Array(positions.length/3*4)
 for(let j=0,i=0;j<positions.length;j+=3,i++){
  v.fromArray(positions,j).applyMatrix4(A)
  n.fromArray(normals,j).applyMatrix3(normal).normalize()
  if(Math.abs(n.y)>.9999)t.copy(horizontal).addScaledVector(n,-n.dot(horizontal)).normalize()
  else t.crossVectors(up,n).normalize()
  b.crossVectors(n,t).normalize()
  uv[2*i]=v.dot(t)/width
  uv[2*i+1]=-(floor&&Math.abs(n.y)<.5?v.y:floor&&n.y>.9999?floor.v(v):v.dot(b))/height
  t.applyMatrix3(inv).normalize()
  t.toArray(tangent,4*i);tangent[i*4+3]=1
 }
 const attributes={...pr.attributes,TEXCOORD_0:array(uv,2),TANGENT:array(tangent,4)}
 node.mesh=next.push({name:node.name,primitives:[{...pr,attributes}]})-1
}
gltf.meshes=next
animateGLB(gltf,append,dataFor)
gltf.buffers[0].byteLength=length
const js=Buffer.from(JSON.stringify(gltf))
const json=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)])
const header=Buffer.alloc(20),chunk=Buffer.alloc(8)
header.write('glTF')
header.writeUInt32LE(2,4)
header.writeUInt32LE(28+json.length+length,8)
header.writeUInt32LE(json.length,12)
header.write('JSON',16)
chunk.writeUInt32LE(length,0)
chunk.writeUInt32LE(0x004e4942,4)
const result=Buffer.concat([header,json,chunk,...bin])
assert.equal(result.length,result.readUInt32LE(8))
assert.ok(mapped.every(n=>n>0))
write('assets/stormwind.glb',result)
console.log('Normal-mapped objects',mapped,'bytes',result.length)
