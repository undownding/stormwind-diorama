import * as T from 'three'
import {surfaceFor} from './surface-motion.mjs'
import {lionUV} from './flags.mjs'
import {fishFor} from './fish-motion.mjs'
import {partFor} from './forge-motion.mjs'
import {pools} from './fountains.mjs'
import {mapForMaterial,pavingFrame} from './normal-maps.mjs'

function materialKind(mat,name){
 if(mat.extras?.sculpture)return 13
 const key=mat.name,map=mapForMaterial.get(key)
 if(map)return map.kind
 if(key==='hexff5716')return 14
 if(key==='hex51f69a')return 9
 if(key==='hex137ca6')return 10
 if(key==='grass')return 11
 if(key==='glass')return 1
 if(key==='lantern')return 21
 if(key==='lamp')return 2
 if(key==='aqua')return 3
 if(key==='basin')return 23
 if(key==='frieze')return 24
 if(key==='cascade')return 25
 if(key==='spray')return 26
 if(key==='rock'||name.startsWith('city_wilds'))return 6
 if(name.startsWith('grove')&&['hex646262','hex6c6961','hex514f51'].includes(key))return 6
 if((name.startsWith('grove')&&key!=='timber')||(name.startsWith('gate_outerArches')&&['pine','leaf'].includes(key)))return 7
 return key==='wood'||key==='timber'?8:0
}

// Measure exported instances, since Sculta may share meshes across rotations.
function partFrame(positions,matrix){
 const bounds=new T.Box3(),p=new T.Vector3()
 for(let i=0;i<positions.length;i+=3)bounds.expandByPoint(p.fromArray(positions,i).applyMatrix4(matrix))
 const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
 const axis=size.x>size.z?'x':'z'
 // Give each light a stable intensity even if neighbouring trim is rebuilt.
 const seed=Math.sin(Math.round(center.x*10)*.81+Math.round(center.z*10)*1.52+Math.round(center.y*10)*.35)
 return {shade:.5+.5*seed,axis,lo:bounds.min,size,center}
}

// Group suffixes encode the heading in eighths of a turn. Measure the
// width across the lip, even on diagonals. The glTF Z axis points south.
function flowFrame(name,positions,matrix){
 const angle=Number(name.split('_')[1].at(-1))*Math.PI/4
 const local=new T.Matrix4().makeRotationY(-angle).multiply(matrix)
 const {center,size}=partFrame(positions,local)
 const east=Math.cos(angle),south=-Math.sin(angle)
 return {height:size.y,halfWidth:size.z/2,coordinates(v){
   return [v.z*east-v.x*south-center.z,center.y+size.y/2-v.y,v.x*east+v.z*south-center.x]
 }}
}

// Sculta glTF 2.0 exports use tightly packed vertex attributes, indexed triangles and parent groups.
export function unpack(buffer,onPart){
 const a=new DataView(buffer),end=20+a.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,end-20)))
 function get(id){
 const v=doc.accessors[id],b=doc.bufferViews[v.bufferView]
 return new ({5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[v.componentType])(buffer,end+8+b.byteOffset+(v.byteOffset||0),v.count*(v.type==='VEC3'?3:v.type==='VEC2'?2:1))
 }
 let seed=5427
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let parts={},m4=new T.Matrix4(),m3=new T.Matrix3(),v=new T.Vector3(),p=new T.Vector3(),r=new T.Quaternion(),s=new T.Vector3()
 for(let n of doc.nodes)if(n.mesh!==undefined){
 const f=doc.meshes[n.mesh].primitives[0],mat=doc.materials[f.material],key=mat.name
 const statue=mat.extras?.sculpture
 const zone=statue?'sculpture':fishFor(n.name)||surfaceFor(n.name)||partFor(n.name) || (key==='water'?'sea':n.name.startsWith('tram_train')?'train':n.name.startsWith('tram_returnTrain')?'returnTrain':n.name.startsWith('tram_')?'station':'world')
 const g=parts[zone]??={V:[],N:[],C:[],M:[],I:[]}
 m4.compose(p.fromArray(n.translation||[0,0,0]),r.fromArray(n.rotation||[0,0,0,1]),s.fromArray(n.scale||[1,1,1]))
 m3.getNormalMatrix(m4)
 let positions=get(f.attributes.POSITION),normals=get(f.attributes.NORMAL),idx=get(f.indices)
 let {baseColorFactor:c,metallicFactor:m}=mat.pbrMetallicRoughness
 let type=materialKind(mat,n.name)
 if(key==='lionCloth')type=22
 else if(zone.startsWith('canvas')||zone.startsWith('flag'))type=19
 if(n.name.startsWith('dwarves_')){
   const id=n.name.split('_')[1]
   if(id==='pour')type=16
   if(id==='bath')type=15
   if(id==='firebox')type=17
   if(id==='hammer'&&type===14)type=18
 }
 let start=g.V.length/3,shade=(Math.sin(start*57.27)*.5+.5)
 // Bake the per-object tint into the non-metallic brick colour, freeing
 // params.xz for the deck angle and crosswise coordinate after batching.
 const floor=type===4?pavingFrame(positions,idx,m4):null
 const pane=type===1?partFrame(positions,m4):null
 const frame=type===23||type===24?partFrame(positions,m4):null
 const pool=type===23?pools[n.name.split('_')[1]]:null
 const flow=zone==='cascade'?flowFrame(n.name,positions,m4):null
 const lion=type===22?lionUV(n.name,positions,m4):null
 if(pane)shade=pane.shade
 if(floor)c=c.map(value=>value*(.9+.2*shade))
 for(let i=0;i<positions.length;i+=3){
 v.fromArray(positions,i).applyMatrix4(m4)
 g.V.push(v.x,v.y,v.z)
 if(floor)g.M.push(floor.angle,type,floor.v(v))
 else if(pool)g.M.push(pool.axis??-1,type,pool.diagonal??-1)
 else if(type===24)g.M.push(0,type,frame.size.y)
 else if(flow)g.M.push(flow.height,type,flow.halfWidth)
 else g.M.push(m,type,shade)
 // Textured and procedural materials can use the paint channels for local coordinates.
 if(lion)g.C.push(lion[i/3*2],lion[i/3*2+1],0)
 else if(pane)g.C.push((v[pane.axis]-pane.lo[pane.axis])/pane.size[pane.axis],(v.y-pane.lo.y)/pane.size.y,1)
 else if(pool)g.C.push(v.x-frame.center.x,v.z-frame.center.z,pool.jets??-1)
 else if(type===24)g.C.push(v.x-frame.center.x,v.z-frame.center.z,(v.y-frame.lo.y)/frame.size.y)
 else if(flow)g.C.push(...flow.coordinates(v))
 else g.C.push(c[0],c[1],c[2])
 v.fromArray(normals,i).applyMatrix3(m3).normalize()
 g.N.push(v.x,v.y,v.z)
 }
 // Pass each air bubble's centre height and phase through its own vertices.
 if(zone==='station'&&key==='aqua'&&Math.abs(g.V[start*3+2]-27.459)<.07){
   let lo=Infinity,hi=-Infinity
   for(let j=start*3+1;j<g.V.length;j+=3){lo=Math.min(lo,g.V[j]);hi=Math.max(hi,g.V[j])}
   if(hi-lo<.13){
     for(let j=start*3;j<g.M.length;j+=3){g.M[j]=(lo+hi)/2;g.M[j+1]=20}
   }
 }
 onPart?.(n.name,zone,g.I.length,idx.length)
 for(let i of idx)g.I.push(start+i)
 // Distribute small boughs along the Sculta canopies with an area-weighted surface sample.
 if(type===7){
 let pine=['pine','leaf','tree'].includes(key)
 for(let j=0;j<idx.length;j+=3){
 const point=i=>new T.Vector3().fromArray(g.V,3*(start+idx[j+i]))
 let p=point(0),u=point(1).sub(p),w=point(2).sub(p),normal=new T.Vector3().crossVectors(u,w)
 let amount=Math.floor(normal.length()*(pine?4.8:10)+random())
 normal.normalize()
 if(pine&&normal.y<-.1)continue
 for(let t=0;t<amount;t++){
 let f=random(),b=random()
 if(f+b>1){f=1-f;b=1-b}
 let center=p.clone().addScaledVector(u,f).addScaledVector(w,b)
 let width=(pine?.105:.083)*(.5+random()),length=(pine?.39:.18)*(.6+random())
 let offset=new T.Vector3(normal.z,random()-.5,-normal.x).normalize().multiplyScalar(width)
 let nn=normal.clone().add(vecRand()).normalize()
 function vecRand(){return new T.Vector3(random()-.5,random()*.95-.25,random()-.5)}
 let end=center.clone().addScaledVector(nn,length)
 if(pine)end.y-=length*(.62+random()*.61)
 let bright=.46+random()*.84,at=g.V.length/3
 for(let a of [center.clone().sub(offset),center.clone().add(offset),end]){
 g.V.push(a.x,a.y,a.z);g.N.push(nn.x,nn.y,nn.z)
 g.C.push(c[0]*bright,c[1]*bright,c[2]*bright);g.M.push(0,7,shade)
 }
 g.I.push(at,at+1,at+2,at,at+2,at+1)
 }
 }
 }
 }
 for(let part of Object.values(parts)){
 for(let k of ['V','N','C','M'])part[k]=new Float32Array(part[k])
 part.I=new Uint32Array(part.I)
 }
 return parts
}
