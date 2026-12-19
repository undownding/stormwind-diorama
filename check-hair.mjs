import {sculpt} from './sculpt.mjs'
import {statues} from './heroes.mjs'
import {Vector3,Box3,Triangle,Ray} from 'three'
import assert from 'node:assert/strict'
const ray=new Ray(),hit=new Vector3()
function crosses(t,b){
 for(const p of [t.a,t.b,t.c]){
   const end=p===t.a?t.b:p===t.b?t.c:t.a
   ray.origin.copy(p);ray.direction.subVectors(end,p).normalize()
   if(ray.intersectTriangle(b.a,b.b,b.c,false,hit)&&hit.distanceToSquared(p)>1e-13&&hit.distanceToSquared(p)<p.distanceToSquared(end)-1e-11)return true
 }
 return false
}
function test(positions,faces){
 const pts=positions.map(p=>new Vector3(...p))
 const tris=[]
 for(let [fi,f] of faces.entries())for(let j=1;j+1<f.length;j++){
   const indices=[f[0],f[j],f[j+1]],p=indices.map(i=>pts[i])
   tris.push({indices,fi,t:new Triangle(...p),b:new Box3().setFromPoints(p)})
 }
 tris.sort((a,b)=>a.b.min.z-b.b.min.z)
 let count=0,first=[]
 for(let [i,a] of tris.entries())for(let j=i+1;j<tris.length;j++){
   const b=tris[j]
   if(b.b.min.z>a.b.max.z)break
   if(!a.b.intersectsBox(b.b)||a.indices.some(k=>b.indices.includes(k)))continue
   if(crosses(a.t,b.t)||crosses(b.t,a.t)){
     if(count<3)first.push([a.fi,b.fi])
     count++
   }
 }
 return [count,first]
}
let fails=0
for(const [name,,,,,file] of statues){
 const h=sculpt(),original=h.mesh
 let total=0,crossings=0
 h.hairMesh=(m,pts,faces,...rest)=>{
     const [count,first]=test(pts,faces)
     total+=faces.reduce((a,f)=>a+f.length-2,0)
     if(count)console.log(name,pts.length,count,first)
     crossings+=count
   original(m,pts,faces,...rest)
 }
 const model=await import('./'+file+'-low.mjs')
 model['make'+name](h)
 assert(total>0,name+' has no carved hair')
 console.log(name,total,'hair triangles,',crossings,'crossings within individual pieces')
 fails+=crossings
}
assert.equal(fails,0)
