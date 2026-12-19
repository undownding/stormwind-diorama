import {Vector3,Box3,Triangle,Ray} from 'three'
import {generate,statues} from './heroes.mjs'
import assert from 'node:assert/strict'
// Group parts by welded edges, then require a physical crossing or contact
// between the surface of each separate detail and the rest of the figure.
const ray=new Ray(),hit=new Vector3(),q=new Vector3()
function crosses(t,b){
 for(const p of [t.a,t.b,t.c]){
   if(b.closestPointToPoint(p,q).distanceToSquared(p)<1e-10)return true
   const end=p===t.a?t.b:p===t.b?t.c:t.a
   ray.origin.copy(p);ray.direction.subVectors(end,p).normalize()
   if(ray.intersectTriangle(b.a,b.b,b.c,false,hit)&&hit.distanceToSquared(p)<=p.distanceToSquared(end)+1e-10)return true
 }
 return false
}
export function joints(name){
 const triangles=[],groups=new Map(),vertices=new Map(),parent=[]
 function root(x){
   while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}
   return x
 }
 for(const [color,g] of generate(name)){
   const v=i=>new Vector3().fromArray(g.positions,3*g.indices[i])
   for(let i=0;i<g.indices.length;i+=3){
     const t=new Triangle(v(i),v(i+1),v(i+2))
     const id=triangles.length
     triangles.push({t,color,box:new Box3().setFromPoints([t.a,t.b,t.c]).expandByScalar(.00001)})
     parent.push(id)
     for(let p of [t.a,t.b,t.c]){
       const key=p.toArray().map(v=>Math.round(v*1e5)).join(',')
       if(vertices.has(key))parent[root(id)]=root(vertices.get(key))
       else vertices.set(key,id)
     }
   }
 }
 for(const [i,f] of triangles.entries()){
   const id=root(i)
   if(!groups.has(id))groups.set(id,{id,b:new Box3(),list:[]})
   let g=groups.get(id);g.list.push(f);g.b.union(f.box)
 }
 const parts=Array.from(groups.values()).sort((a,b)=>b.list.length-a.list.length)
 function meet(a,b){
   for(const p of a.list)if(p.box.intersectsBox(b.b))for(const q of b.list)if(p.box.intersectsBox(q.box)&&(crosses(p.t,q.t)||crosses(q.t,p.t)))return true
   return false
 }
 for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){
   const a=parts[i],b=parts[j]
   if(root(a.id)!==root(b.id)&&a.b.intersectsBox(b.b)&&meet(b,a))parent[root(b.id)]=root(a.id)
 }
 const islands=new Map()
 for(const p of parts){
   const id=root(p.id)
   if(!islands.has(id))islands.set(id,{n:0,box:new Box3(),color:p.list[0].color})
   const g=islands.get(id);g.n+=p.list.length;g.box.union(p.b)
 }
 let details=Array.from(islands.values()).sort((a,b)=>b.n-a.n).slice(1)
 console.log(name,parts.length,'surface groups,',details.length,'separate shells')
 for(const p of details)console.log(' ',p.n,p.color,...[p.box.getCenter(q).toArray(),p.box.getSize(q).toArray()].map(a=>a.map(x=>+x.toFixed(3)).join(',')))
 return details
}
const results=statues.map(([name])=>joints(name))
if(process.argv.includes('--strict'))assert.ok(results.every(x=>!x.length))
