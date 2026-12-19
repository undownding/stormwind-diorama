import {readFileSync} from "node:fs"
import assert from "node:assert/strict"
import {Matrix4,Quaternion,Vector3} from 'three'
import {flights,flightPose} from './gryphon-motion.mjs'
const data=readFileSync('assets/stormwind.glb'),end=20+data.readUInt32LE(12),doc=JSON.parse(data.subarray(20,end))
assert.equal(data.length,end+8+doc.buffers[0].byteLength)
const parts={},sculptures={},mapped=doc.textures.map(()=>0)
assert.deepEqual(doc.images.map(i=>i.name),['brick normal','slate normal','block normal','Stormwind lion'])
const lions={gate:0,landmarks:0}
const fountains={city:{basin:0,cascade:0,spray:0},trade:{basin:0,cascade:0,spray:0}}
const flowing=new Set()
function attribute(id,width){
 const ac=doc.accessors[id],view=doc.bufferViews[ac.bufferView]
 return new Float32Array(data.buffer,data.byteOffset+end+8+(view.byteOffset||0)+(ac.byteOffset||0),ac.count*width)
}
// Check the exported UVs independently of the projection code. Both long
// edges must stay on one course even when the two walls turn in opposite ways.
const decks=[]
function checkDeck(node,{POSITION,NORMAL,TEXCOORD_0,TANGENT}){
 const p=attribute(POSITION,3),normal=attribute(NORMAL,3),uv=attribute(TEXCOORD_0,2),tangent=attribute(TANGENT,4)
 const world=new Matrix4().compose(new Vector3().fromArray(node.translation??[0,0,0]),
   new Quaternion().fromArray(node.rotation??[0,0,0,1]),new Vector3().fromArray(node.scale??[1,1,1]))
 const top=[]
 for(let i=0;i<p.length/3;i++){
   if(normal[3*i+1]<.9999)continue
   const pos=new Vector3().fromArray(p,3*i).applyMatrix4(world)
   const along=new Vector3().fromArray(tangent,4*i).transformDirection(world)
   top.push({pos,along,u:uv[2*i],v:uv[2*i+1]})
 }
 assert.equal(top.length,4)
 const corners=top.slice(1).sort((a,b)=>a.pos.distanceTo(top[0].pos)-b.pos.distanceTo(top[0].pos))
 const [start,side,end,opposite]=[top[0],...corners]
 for(const [a,b] of [[start,end],[side,opposite]]){
   const edge=b.pos.clone().sub(a.pos)
   assert.ok(Math.abs(a.v-b.v)<1e-5,node.name+' skewed courses')
   assert.ok(Math.abs(Math.abs(a.u-b.u)*7.04-edge.length())<1e-4)
   assert.ok(Math.abs(edge.normalize().dot(a.along))>.99999)
 }
 assert.ok(Math.abs(start.u-side.u)<1e-5)
 assert.ok(Math.abs(Math.abs(start.v-side.v)*16-5)<1e-4)
 decks.push(Math.sign(start.pos.x))
}
let n=0,triangles=0
for(const node of doc.nodes)if(node.mesh!==undefined){
 const [k,group]=node.name.split('_'),pr=doc.meshes[node.mesh].primitives[0]
 const count=doc.accessors[pr.indices].count/3
 assert.equal(Number.isInteger(count),true)
 n++;triangles+=count
 parts[k]=(parts[k]||0)+1
 if(k==='gate'&&['Hammer','Marshal','Ranger','Sage','Sentinel'].includes(group))sculptures[group]=(sculptures[group]||0)+count
 const {name,normalTexture:normal}=doc.materials[pr.material]
 if(group.startsWith('fountain')&&name in fountains[k]){
   fountains[k][name]++
   if(name!=='basin'){
     const mat=doc.materials[pr.material]
     assert.equal(mat.alphaMode,'BLEND')
     const alpha=mat.pbrMetallicRoughness.baseColorFactor[3]
     assert.ok(alpha>0&&alpha<1)
     flowing.add(node.name)
   }
 }
 if(name==='lionCloth'){
   const {index}=doc.materials[pr.material].pbrMetallicRoughness.baseColorTexture
   const {source,sampler}=doc.textures[index]
   assert.equal(doc.images[source].name,'Stormwind lion')
   assert.equal(doc.samplers[sampler].wrapS,33071)
   assert.equal(doc.samplers[sampler].wrapT,33071)
   const {POSITION,TEXCOORD_0}=pr.attributes
   assert.equal(doc.accessors[TEXCOORD_0].count,doc.accessors[POSITION].count)
   const uv=attribute(TEXCOORD_0,2)
   assert.ok(uv.every(Number.isFinite))
   for(let j=0;j<2;j++){
     const axis=uv.filter((_,i)=>i%2===j)
     assert.ok(Math.min(...axis)<.01&&Math.max(...axis)>.99,node.name+' clipped crest')
   }
   lions[k]++
   mapped[index]++
 }
 if(['ashlar','slateBlock','flagstone','hexc1b8aa'].includes(name))assert.equal(normal?.index,2)
 if(k==='gate'&&name==='paving'&&node.extras.sculta.size[0]>20){
   assert.equal(normal?.index,0)
   checkDeck(node,pr.attributes)
 }
 if(!normal)continue
 const {POSITION,TEXCOORD_0,TANGENT}=pr.attributes
 for(let id of [TEXCOORD_0,TANGENT])assert.equal(doc.accessors[id].count,doc.accessors[POSITION].count)
 mapped[normal.index]++
}
for(let image of doc.images){
 const offset=doc.bufferViews[image.bufferView].byteOffset+end+8
 assert.equal(data.readUInt32BE(offset),0x89504e47)
}
assert.equal(Object.keys(sculptures).length,5)
assert.equal(Object.keys(parts).length,9)
assert.deepEqual(lions,{gate:6,landmarks:1})
assert.deepEqual(fountains,{city:{basin:7,cascade:16,spray:8},trade:{basin:4,cascade:12,spray:12}})
assert.deepEqual(decks.sort(),[-1,1])
assert.ok(mapped.every(x=>x>0))
const [clip]=doc.animations
const gryphonId=node=>/^gate_Gryphon(\d+)_/.exec(node.name)?.[1]
const routes=doc.scenes[doc.scene??0].nodes.filter(i=>gryphonId(doc.nodes[i])!==undefined)
assert.equal(routes.length,flights.length)
assert.equal(clip.channels.filter(c=>gryphonId(doc.nodes[c.target.node])===undefined).length,125+flowing.size)
for(const i of routes){
 const id=Number(gryphonId(doc.nodes[i]))
 assert.equal(clip.channels.filter(c=>gryphonId(doc.nodes[c.target.node])===String(id)).length,25)
 const track=path=>{
   const c=clip.channels.find(({target})=>target.node===i&&target.path===path)
   const {input,output}=clip.samplers[c.sampler]
   return {time:attribute(input,1),values:attribute(output,3)}
 }
 const {time,values}=track('translation'),scale=track('scale').values
 for(const [j,t] of time.entries()){
   const p=flightPose(id,t)
   assert.ok(Math.abs(scale[j*3]-(p?.scale??0))<1e-4)
   if(p)assert.ok(new Vector3().fromArray(values,j*3).distanceTo(new Vector3(p.x,p.y,p.z))<1e-4)
 }
}
const paths={}
for(const {target,sampler} of clip.channels){
 const s=clip.samplers[sampler],time=doc.accessors[s.input],out=doc.accessors[s.output]
 assert.equal(time.max[0],48)
 assert.equal(out.count,time.count*(target.path==='weights'?4:1))
 const width=target.path==='rotation'||target.path==='weights'?4:3
 const view=doc.bufferViews[out.bufferView]
 const values=new Float32Array(data.buffer,data.byteOffset+end+8+view.byteOffset,time.count*width)
 assert.ok(values.every(Number.isFinite))
 const parent=doc.nodes[target.node]
 if(target.path==='weights'){
   const primitive=doc.meshes[parent.mesh].primitives[0]
   assert.equal(primitive.targets.length,4)
   for(const t of primitive.targets)assert.equal(doc.accessors[t.POSITION].count,doc.accessors[primitive.attributes.POSITION].count)
   if(flowing.delete(parent.name))for(const t of primitive.targets){
     const delta=attribute(t.POSITION,3)
     assert.ok(delta.every(Number.isFinite)&&delta.some(v=>Math.abs(v)>1e-5),parent.name)
   }
 }else if(gryphonId(parent)!==undefined&&parent.mesh!==undefined){
   const {COLOR_0,POSITION}=doc.meshes[parent.mesh].primitives[0].attributes
   assert.equal(doc.accessors[COLOR_0].count,doc.accessors[POSITION].count)
 }else assert.ok(parent.children.length)
 const last=values.length-width
 let excursion=0
 for(let i=0;i<values.length;i+=width){
   if(target.path==='rotation')assert.ok(Math.abs(Math.hypot(...values.subarray(i,i+4))-1)<1e-5)
   for(let j=0;j<width;j++) excursion=Math.max(excursion,Math.abs(values[j]-values[i+j]))
 }
 assert.ok(excursion>.01,parent.name)
 const sign=target.path==='rotation'&&values[3]*values[last+3]<0?-1:1
 for(let j=0;j<width;j++)assert.ok(Math.abs(values[j]-sign*values[last+j])<1e-4,parent.name)
 paths[target.path]=(paths[target.path]||0)+1
}
assert.equal(flowing.size,0,'Every waterfall and jet needs a motion track')
console.log('Validated animation channels and loop endpoints',paths)
console.log({n,triangles,parts,sculptures,statueTriangles:Object.values(sculptures).reduce((a,b)=>a+b),mapped})
