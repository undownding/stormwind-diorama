import * as T from 'three'
import {carveFace} from './visage.mjs'
const {sin,cos,PI}=Math
const rad=PI/180
const v=a=>new T.Vector3(...a)
const orient=rot=>new T.Euler(...rot.map(a=>a*rad))
export const palette={
 stone:'#bdbfbd',light:'#d6d4ca',shade:'#a1a6a6',dark:'#737c83',gold:'#bd9d62',iron:'#89939b'
}
export function sculpt(){
 const groups=new Map()
 function group(color){
   if(!groups.has(color))groups.set(color,{positions:[],normals:[],indices:[]})
   return groups.get(color)
 }
 function tri(g,i,j,k){
   const a=new T.Vector3().fromArray(g.positions,3*i)
   const b=new T.Vector3().fromArray(g.positions,3*j).sub(a)
   const c=new T.Vector3().fromArray(g.positions,3*k).sub(a)
   if(b.cross(c).lengthSq()>1e-16)g.indices.push(i,j,k)
 }
 function add(m,geo,center=[0,0,0],rot=[0,0,0]){
   if(rot.isQuaternion)geo.applyQuaternion(rot)
   else geo.applyQuaternion(new T.Quaternion().setFromEuler(orient(rot)))
   geo.translate(...center)
   const g=group(m),start=g.positions.length/3
   g.positions.push(...geo.attributes.position.array)
   g.normals.push(...geo.attributes.normal.array)
   const ids=geo.index?.array??Array.from({length:geo.attributes.position.count},(_,i)=>i)
   for(let t=0;t<ids.length;t+=3)tri(g,start+ids[t],start+ids[t+1],start+ids[t+2])
   geo.dispose()
 }
 function mesh(m,pts,faces,smooth=.32){
   const vs=pts.map(v),unit=[],sums=pts.map(()=>new T.Vector3())
   for(const [fi,f] of faces.entries()){
     const g=group(Array.isArray(m)?m[fi]:m)
     for(let j=1;j<f.length-1;j++){
       const ids=[f[0],f[j],f[j+1]], [a,b,c]=ids.map(i=>vs[i])
       const n=b.clone().sub(a).cross(c.clone().sub(a))
       if(n.lengthSq()<1e-16)continue
       n.normalize()
       for(let i of ids)sums[i].add(n)
       unit.push({ids,n,g})
     }
   }
   for(const n of sums)n.normalize()
   // Preserve chisel planes at sharp transitions and soften adjacent facets.
   for(const {ids,n,g} of unit)for(const i of ids){
     const nn=n.clone().lerp(sums[i],n.dot(sums[i])>.58?smooth:0).normalize()
     g.indices.push(g.positions.length/3);g.positions.push(...pts[i]);g.normals.push(...nn.toArray())
   }
 }
 function ball(m,c,x,y=x,z=x,n=8,rot=[0,0,0]){
   const geo=new T.SphereGeometry(1,n,Math.max(4,Math.round(.55*n)))
   geo.rotateX(PI/2).scale(x,y,z);add(m,geo,c,rot)
 }
 function box(m,c,w,d,h,rot=[0,0,0]){add(m,new T.BoxGeometry(w,d,h),c,rot)}
 function ring(m,c,R,r,rot=[0,0,0],n=12){add(m,new T.TorusGeometry(R,r,5,n),c,rot)}
 function rod(m,p,q,r,R=r,n=8){
   const d=v(q).sub(v(p)),len=d.length()
   if(len<1e-6)return
   const rot=new T.Quaternion().setFromUnitVectors(v([0,1,0]),d.normalize())
   add(m,new T.CylinderGeometry(R,r,len,n),v(p).lerp(v(q),.5).toArray(),rot)
 }
 function path(m,pts,r,n=6){
   const curve=new T.CurvePath()
   for(let i=1;i<pts.length;i++)curve.add(new T.LineCurve3(v(pts[i-1]),v(pts[i])))
   if(curve.getLength()>1e-6)add(m,new T.TubeGeometry(curve,Math.max(3,2*(pts.length-1)),r,n,false))
 }
 function loft(m,rows,n=10){
   const pts=[],faces=[]
   for(let j=0;j<rows.length;j++){
     const [z,x,y,rx,ry,ang=0]=rows[j],c=cos(ang*rad),s=sin(ang*rad)
     for(let i=0;i<n;i++){
       const u=rx*sin(2*PI*i/n),w=-ry*cos(2*PI*i/n),a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
       pts.push([x+u*c-w*s,y+u*s+w*c,z])
       if(j>0)faces.push([a,b,b+n,a+n])
     }
   }
   faces.push(Array.from({length:n},(_,i)=>n-1-i),Array.from({length:n},(_,i)=>pts.length-n+i))
   mesh(m,pts,faces,.55)
 }
 function poly(m,pts,t,c=[0,0,0],rot=[0,0,0]){
   const shape=new T.Shape(pts.map(q=>new T.Vector2(...q)))
   const geom=new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,steps:1})
   add(m,geom.translate(0,0,-t/2).rotateX(PI/2),c,rot)
 }
 // Uniformly resize a sculpted region in its own coordinates. The optional
 // fade lets long locks transition back into the unchanged mantle.
 function region(center,factor,fade=0){
   const starts=new Map(Array.from(groups,([k,g])=>[k,g.positions.length]))
   return ()=>{
     for(const [key,g] of groups)for(let i=starts.get(key)??0;i<g.positions.length;i+=3){
       const k=fade?Math.min(1,Math.max(0,1+(g.positions[i+2]-center[2]+.83)/fade)):1
       for(let j=0;j<3;j++)g.positions[i+j]+=(factor-1)*k*(g.positions[i+j]-center[j])
     }
   }
 }
 const h={...palette,groups,region,ball,box,rod,path,ring,loft,poly,mesh}
 h.hairMesh=(...args)=>h.mesh(...args)
 h.face=(...args)=>carveFace(h,...args)
 return h
}
