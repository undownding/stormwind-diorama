import {readFileSync} from "node:fs"
import assert from "node:assert/strict"
const data=readFileSync('assets/stormwind.glb'),end=20+data.readUInt32LE(12),doc=JSON.parse(data.subarray(20,end))
assert.equal(data.length,end+8+doc.buffers[0].byteLength)
const parts={},sculptures={},mapped=[0,0]
let n=0,triangles=0
for(const node of doc.nodes)if(node.mesh!==undefined){
 const [k,group]=node.name.split('_'),pr=doc.meshes[node.mesh].primitives[0]
 const count=doc.accessors[pr.indices].count/3
 assert.equal(Number.isInteger(count),true)
 n++;triangles+=count
 parts[k]=(parts[k]||0)+1
 if(k==='gate'&&['Hammer','Marshal','Ranger','Sage','Sentinel'].includes(group))sculptures[group]=(sculptures[group]||0)+count
 const normal=doc.materials[pr.material].normalTexture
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
assert.ok(mapped.every(x=>x>0))
const [clip]=doc.animations
assert.equal(clip.channels.length,125)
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
console.log('Validated animation channels and loop endpoints',paths)
console.log({n,triangles,parts,sculptures,statueTriangles:Object.values(sculptures).reduce((a,b)=>a+b),mapped})
