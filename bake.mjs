import {unpack} from './mesh.mjs'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
let bytes=read('assets/full.glb')
let parts=unpack(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
// Keep one AO field for the whole city, including separately shaded stone.
const surfaces=[parts.world,parts.sculpture]
const join=(key,Type)=>{
 const out=new Type(surfaces.reduce((sum,p)=>sum+p[key].length,0))
 let first=0,base=0
 for(const p of surfaces){
   if(key==='I')for(const i of p.I)out[first++]=base+i
   else {out.set(p[key],first);first+=p[key].length}
   base+=p.V.length/3
 }
 return out
}
parts.world={V:join('V',Float32Array),N:join('N',Float32Array),I:join('I',Uint32Array)}
function occlusion({V,N,I},size,samples){
 let count=V.length/3,depth=new Float32Array(size*size),A=new Float32Array(count),W=new Float32Array(count),P=new Float32Array(V.length),k=size/123
 for(let j=0;j<samples;j++){
 let theta=j*2.399963,dy=(j+.5)/samples*1.4-.4,r=Math.sqrt(1-dy*dy),x=Math.cos(theta),z=Math.sin(theta)
 depth.fill(-200)
 for(let i=0;i<V.length;i+=3){
 let u=V[i],v=V[i+1],w=V[i+2]
 P[i]=k*(u*z-w*x)+size/2
 P[i+1]=k*(v*r-dy*(u*x+w*z))+size/2
 P[i+2]=r*(u*x+w*z)+v*dy
 }
 for(let i=0;i<I.length;i+=3){
 let a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,X=P[a],Y=P[a+1],Z=P[a+2],bx=P[b]-X,by=P[b+1]-Y,bz=P[b+2]-Z,cx=P[c]-X,cy=P[c+1]-Y,cz=P[c+2]-Z,det=bx*cy-by*cx
 if(Math.abs(det)<.0001)continue
 let x0=Math.ceil(Math.min(X,P[b],P[c])),x1=Math.max(X,P[b],P[c]),y0=Math.ceil(Math.min(Y,P[b+1],P[c+1])),y1=Math.max(Y,P[b+1],P[c+1])
 for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
 let t=((px-X)*cy-(py-Y)*cx)/det,u=((py-Y)*bx-(px-X)*by)/det
 if(t>=0&&u>=0&&u+t<=1){let n=py*size+px,d=Z+t*bz+u*cz;if(depth[n]<d)depth[n]=d}
 }
 }
 for(let i=0;i<count;i++){
 let a=i*3,q=r*(N[a]*x+N[a+2]*z)+N[a+1]*dy
 if(q<=0)continue
 let off=k*.093,px=Math.round(P[a]+off*(N[a]*z-N[a+2]*x)),py=Math.round(P[a+1]+off*(N[a+1]*r-dy*(N[a]*x+N[a+2]*z)))
 let d=depth[py*size+px]-P[a+2]
 W[i]+=q
 A[i]+=q*(d<.141?1:.08+.35*Math.min(d/9,1))
 }
 }
 return Uint8Array.from(A,(t,i)=>Math.round(255*Math.min(1,t/(W[i]||1))))
}
console.time('AO')
for(let name of ['world','station','train','returnTrain']){
 console.log(name,parts[name].V.length/3)
 write('assets/'+name+'.ao',occlusion(parts[name],1792,name==='world'?36:16))
}
console.timeEnd('AO')
