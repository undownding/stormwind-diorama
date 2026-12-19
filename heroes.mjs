// New, hand-built statues. No external geometry, rig or texture dependency.
import {sculpt} from './sculpt.mjs'
import {Color,Vector3} from 'three'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
export const statues=[
 ['Turalyon','Sentinel',[-.1538,1.9914,23.0662],0,.255,'knight'],
 ['Alleria','Ranger',[4.0282,1.9985,26.2679],-24,.260,'alleria'],
 ['Khadgar','Sage',[-3.621,1.9983,26.7228],38,.243,'elders'],
 ['Danath','Marshal',[4.7228,1.9956,33.034],-30,.244,'knight'],
 ['Kurdran','Hammer',[-3.9339,1.9937,33.0836],31,.259,'elders']
]
const builders={}
for(const file of ['knight','alleria','elders']){
 const src=new URL('./'+file+'-low.mjs',import.meta.url)
 if(existsSync(src))Object.assign(builders,await import(src))
}
export function generate(name){
 const make=builders['make'+name]
 assert.ok(make,'Missing sculptor for '+name)
 const h=sculpt()
 make(h)
 return h.groups
}
export function addStatues(bytes){
 const buf=Buffer.from(bytes),end=20+buf.readUInt32LE(12)
 const scene=JSON.parse(buf.subarray(20,end)),chunks=[buf.subarray(end+8)]
 let length=chunks[0].length
 function append(a,indices=false){
   const dim=indices?1:3
   const bufferView=scene.bufferViews.push({buffer:0,byteOffset:length,byteLength:a.byteLength,target:indices?34963:34962})-1
   const item={bufferView,componentType:indices?5125:5126,type:indices?'SCALAR':'VEC3',count:a.length/dim}
   if(!indices){
     const lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v)
     for(let i=0;i<a.length;i++){
       assert.ok(Number.isFinite(a[i]))
       lo[i%3]=Math.min(lo[i%3],a[i]);hi[i%3]=Math.max(hi[i%3],a[i])
     }
     item.min=lo;item.max=hi
   }
   chunks.push(Buffer.from(a.buffer));length+=a.byteLength
   return scene.accessors.push(item)-1
 }
 const materials=new Map()
 for(const [hero,role,origin,angle,scale] of statues){
   const groups=generate(hero),children=[]
   let triangles=0
   const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
   function remap(src,pos){
     const out=new Float32Array(src.length)
     for(let j=0;j<src.length;j+=3){
       const x=src[j],y=src[j+1],z=src[j+2]
       const p=new Vector3(c*x-s*y,z,-s*x-c*y)
       if(pos)p.multiplyScalar(scale).add(new Vector3(...origin))
       else p.normalize()
       p.toArray(out,j)
     }
     return out
   }
   for(const [color,group] of groups){
     if(!group.indices.length)continue
     if(!materials.has(color)){
       const baseColorFactor=[...new Color(color).toArray(),1]
       materials.set(color,scene.materials.push({name:'cutStone'+color.slice(1),extras:{sculpture:true},doubleSided:true,
         pbrMetallicRoughness:{baseColorFactor,metallicFactor:0,roughnessFactor:.83}})-1)
     }
     const name='gate_'+role+'_'+hero+children.length
     const attributes={POSITION:append(remap(group.positions,true)),NORMAL:append(remap(group.normals,false))}
     const indices=append(new Uint32Array(group.indices),true)
     const mesh=scene.meshes.push({name,primitives:[{attributes,indices,material:materials.get(color),mode:4}]})-1
     children.push(scene.nodes.push({name,mesh})-1)
     triangles+=group.indices.length/3
   }
   console.log(hero,triangles,'hand-modelled triangles')
   scene.scenes[scene.scene??0].nodes.push(scene.nodes.push({name:hero,children})-1)
 }
 scene.buffers[0].byteLength=length
 const text=Buffer.from(JSON.stringify(scene)),pad=Buffer.alloc((4-text.length%4)%4,32)
 const header=Buffer.alloc(20),bin=Buffer.alloc(8)
 header.write('glTF');header.writeUInt32LE(2,4)
 header.writeUInt32LE(28+text.length+pad.length+length,8)
 header.writeUInt32LE(text.length+pad.length,12);header.write('JSON',16)
 bin.writeUInt32LE(length);bin.writeUInt32LE(0x004e4942,4)
 return Buffer.concat([header,text,pad,bin,...chunks])
}
