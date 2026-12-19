// Inspect the current Sculta GLB with node check-doors.mjs [assets/full.glb] [--json].
// Use --districts to test the newest district exports before the combined build.
// Coordinates in the report are local metres, Z up, exactly as in Sculta.
// Normal contacts (an upper object's underside touching the lower object's
// upper face), edge-only touches and narrow mortar lines are not double faces.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {Vector3,Quaternion,Matrix4} from 'three'
mkdirSync('scratch',{recursive:true})
const path=process.argv.slice(2).find(s=>!s.startsWith('--'))||'assets/full.glb'
const files=process.argv.includes('--districts')?['city','dwarves','gate','harbor','landmarks','oldtown','trade','tram'].map(n=>'assets/'+n+'.glb'):[path]
const report={path:files.join(' '),units:'metres, Sculta +Z up',bridge:[],streets:[],shore:[],foundations:[],coplanar:[],near:[],vertical:[]}
const round=v=>Math.round(v*10000)/10000
const trace=process.argv.includes('--all')
const parts=[],grid=new Map(),flat=[],sides=[]
const terrain=/^city_(districts|citadel|valley|quays|basalt)_/
const nonfloor=/^(grove_|harbor_(ships|canvas)|tram_(fish|tail|train|returnTrain)|gate_(Marshal|Hammer|Ranger|Sage))/
const key=(u,v)=>u*512+v
function index(t){
  for(let u=Math.floor(t.x0);u<=Math.floor(t.x1);u++)for(let v=Math.floor(t.y0);v<=Math.floor(t.y1);v++){
    const k=key(u,v)
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(t)
  }
}
function surface(p,a,b,c,dest) {
  const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x),y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y)
  const u=b.x-a.x,v=b.y-a.y,w=c.x-a.x,q=c.y-a.y,det=u*q-w*v
  if(Math.abs(det)<1e-8)return
  const t={a,b,c,x0,x1,y0,y1,u,v,w,q,det,p,z:(a.z+b.z+c.z)/3}
  if(dest){
    if(Math.abs(det)>.0008)dest.push(t)
    return
  }
  if(det>1e-8)index(t)
  if(det>1e-8 && Math.abs(a.z-b.z)+Math.abs(b.z-c.z)<1e-5 && det>.0008 && a.z> -12.6 && a.z<5.4){
    flat.push(t);p.faces.push(t)
  }
}
function rotated(v,k){return k?{x:v.y,y:v.z,z:v.x}:{x:v.z,y:v.x,z:v.y}}
for(const file of files){
const b=readFileSync(file),end=20+b.readUInt32LE(12),doc=JSON.parse(b.subarray(20,end))
const read=id=>{
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
  if(v.byteStride)throw Error('Use the tightly packed Sculta export.')
  return new T(b.buffer,b.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
for(const n of doc.nodes){
  if(n.mesh===undefined||nonfloor.test(n.name))continue
  const f=doc.meshes[n.mesh].primitives[0],pos=read(f.attributes.POSITION),idx=read(f.indices)
  const matrix=new Matrix4().compose(new Vector3(...n.translation||[0,0,0]),new Quaternion(...n.rotation||[0,0,0,1]),new Vector3(...n.scale||[1,1,1]))
  const p={name:n.name,mat:doc.materials[f.material].name,zone:n.name.split('_').slice(0,2).join('_'),x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity,z0:Infinity,z1:-Infinity,faces:[]}
  const vertices=[]
  for(let j=0;j<pos.length;j+=3){
    const v=new Vector3().fromArray(pos,j).applyMatrix4(matrix)
    let x=v.x,y=-v.z,z=v.y
    vertices.push({x,y,z})
    if(x<p.x0)p.x0=x;if(x>p.x1)p.x1=x
    if(y<p.y0)p.y0=y;if(y>p.y1)p.y1=y
    if(z<p.z0)p.z0=z;if(z>p.z1)p.z1=z
  }
  p.w=p.x1-p.x0;p.d=p.y1-p.y0;p.h=p.z1-p.z0
  p.x=(p.x0+p.x1)/2;p.y=(p.y0+p.y1)/2
  if(p.z0>5.4)continue
  parts.push(p)
  for(let i=0;i<idx.length;i+=3){
    const a=vertices[idx[i]],b=vertices[idx[i+1]],c=vertices[idx[i+2]]
    surface(p,a,b,c)
    if(p.z0<1.2 && p.z1> -12.45 && Math.max(a.z,b.z,c.z)<5.4)for(let k=0;k<2;k++){
      const axis=k?'x':'y'
      if(Math.abs(a[axis]-b[axis])+Math.abs(b[axis]-c[axis])<1e-5){
        const q=sides.length
        surface(p,rotated(a,k),rotated(b,k),rotated(c,k),sides)
        if(sides[q])sides[q].axis=axis
      }
    }
  }
}}
function height(x,y,upper=5.4,exclude=null,select=null){
  let z=-Infinity,part=null
  for(const t of grid.get(key(Math.floor(x),Math.floor(y)))||[]){
    if(x<t.x0-1e-6||x>t.x1+1e-6||y<t.y0-1e-6||y>t.y1+1e-6||exclude===t.p||t.p.z1<z||t.p.z0>upper)continue
    if(select&&!select(t.p))continue
    const m=x-t.a.x,n=y-t.a.y,v=(m*t.q-n*t.w)/t.det,w=(n*t.u-m*t.v)/t.det
    if(v< -1e-6||w< -1e-6||v+w>1.000001)continue
    const h=t.a.z+v*(t.b.z-t.a.z)+w*(t.c.z-t.a.z)
    if(h<=upper&&h>z){z=h;part=t.p}
  }
  return {z,part}
}
// A 0.48 m wide path must fit both 1 m landing aprons. Probe walkable
const S=20,W=80*S,H=67*S,gridW=new Uint8Array(W*H),barr=new Uint8Array(W*H)
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const x=(i+.5)/S-40,y=(j+.5)/S-17
 let ground=false,block=false
 for(const t of grid.get(key(Math.floor(x),Math.floor(y)))||[]){
   if(x<t.x0||x>t.x1||y<t.y0||y>t.y1||t.p.z1<.75||t.p.z0>2.623)continue
   const m=x-t.a.x,n=y-t.a.y,v=(m*t.q-n*t.w)/t.det,w=(n*t.u-m*t.v)/t.det
   if(v< -1e-6||w< -1e-6||v+w>1.000001)continue
   const h=t.a.z+v*(t.b.z-t.a.z)+w*(t.c.z-t.a.z)
   if(h>1.34) {block=true;break}
   if(h>.76)ground=true
 }
 if(!block&&ground)gridW[i+W*j]=1
}
const id=(x,y)=>Math.floor((x+40)*S)+Math.floor((y+17)*S)*W
const doors=[]
function door(n,x,y,ang,d=0){
 const a=ang*Math.PI/180,dx=Math.sin(a),dy=-Math.cos(a)
 let p=x+d*dx,q=y+d*dy,dist=0,reason='OPEN'
 for(let i=0;i<60;i++){
  const u=p+dx*(.025+i/S),v=q+dy*(.025+i/S)
  if(!gridW[id(u,v)]){reason=height(u,v,100,null,p=>p.z0<2.623).part?.name;break}dist+=1/S
 }
 doors.push({n,x,y,dx,dy,p,q,dist,reason})
}
for(const p of parts.filter(p=>['city_trade','city_town'].includes(p.zone)&&p.mat==='slate'&&Math.abs(p.h-.66)<.001)){
 const ds=parts.filter(q=>q.zone===p.zone&&q.mat==='wood'&&Math.abs(q.h-1.57)<.002&&Math.hypot(q.x-p.x,q.y-p.y)<2.03)
 if(ds.length!==1)throw Error('Expected a single front door at '+p.name)
 const [q]=ds,a=180*Math.atan2(q.x-p.x,p.y-q.y)/Math.PI
 // Start just outside the strap hinges and the handle on the door leaf.
 door(p.zone+' front',q.x,q.y,a,.16)
}
for(const [n,x,y,ang,d] of [['Bank',-8.014,-10.435,180,3.59],['Auction',-8.014,-1.022,0,3.45],['Clothier',-13.9,-1.93,6,3.61],['Jeweller',-2.462,-1.477,-8,3.62],['Inn',4.48,-1.169,-9,4.685],['Apothecary',10.375,-.951,4,4.31],['Visitor',5.58,-9.405,180,3.871],['Outfitter',10.32,-9.725,179,3.791]])door(n,x,y,ang,d/2+(n==='Bank'?1.662:n==='Auction'?1.173:.4))
for(const [x,y,w,d,s] of [[17.945,-2.464,2.943,3.346,0],[17.971,1.405,2.984,2.933,180],[17.908,-8.682,2.925,2.387,180],[21.424,-8.743,3.113,2.261,180],[24.938,-8.687,2.912,2.392,180],[34.269,-.276,3.663,3.638,0]])door('oldtown',x-.19*w,y,s,d/2+.327)
for(const [x,y,d] of [[-11.788,44.26,6.629],[11.836,44.225,5.89],[-11.756,37.377,3.972],[11.849,37.526,4.084]])door('workshop',x,y,0,d*.5+.416)
for(const [x,y] of [[0,4.72],[-25,4.72],[11,4.72],[-15.61,4.46],[19.5,5.75],[14.35,-6],[15.77,36.85],[-18.5,11],[4.5,11],[4.265,28.51],[-.36,32.5],[8.208,32.44]])door('bridge',x,y,0)
door('Command',26.23,-5.16,0)
door('Station',5,37.45,0)
door('MageTower',-24.14,14.42,90,1.139*1.973+.195)
door('HarborTower',-15.61,29.13,-90,1.139*1.29+.195)
door('Beacon',-33,17.46,90,3.239)
for(const [x,y] of [[-29,22.21],[-33,29.45],[-28,36.69]])door('pier',x,y,90)
for(const r of [4,6,8]){
 const opens=gridW.slice()
 for(let i=0;i<gridW.length;i++){
  if(!gridW[i])continue
  scan:for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)if(u*u+v*v<=r*r&&!gridW[i+u+W*v]){opens[i]=0;break scan}
 }
 const label=new Uint32Array(W*H),queue=new Uint32Array(W*H)
 let c=0
 for(let k=0;k<opens.length;k++)if(opens[k]&&!label[k]){
   label[k]=++c
   let a=0,b=1;queue[0]=k
   while(a<b){
     const t=queue[a++]
     for(const next of [t-1,t+1,t-W,t+W]){
       if(opens[next]&&!label[next]){label[next]=c;queue[b++]=next}
     }
   }
 }
 const main=label[id(14.35,-6)];if(r===6)writeFileSync('scratch/walkable.png',render(label,main))
 for(const d of doors){
  let found=0
  for(let i=0;i<=Math.max(.3,Math.min(.6,d.dist))*S;i++){
   const k=id(d.p+d.dx*i/S,d.q+d.dy*i/S)
   if(label[k]){found=label[k];break}
  }
  ;(d.labels??=[]).push(found===0?'blocked':found===main?'open':'isolated')
 }
}
for(const d of doors)console.log(d.n,d.p.toFixed(2),d.q.toFixed(2),d.dist.toFixed(2),d.reason,d.labels.join(','))
import {deflateSync} from 'node:zlib'
function render(label,main){
 const W=80*S,H=67*S,color=Buffer.alloc(W*H*3)
 for(let i=0;i<W;i++)for(let j=0;j<H;j++){
   let k=i+j*W,id=label[k],c=id===main?0xb0b8e5:id?0xd68745:gridW[k]?0x485686:0x080919
   if(i%100===0||j%100===0)c|=0x383838
   color.writeUIntBE(c,3*(i+W*(H-1-j)),3)
 }
 const crc=a=>{let c=0xffffffff;for(let u of a){c^=u;for(let j=0;j<8;j++)c=c&1?(c>>>1)^0xedb88320:c>>>1}return c^-1}
 const int=a=>{let b=Buffer.alloc(4);b.writeUInt32BE(a>>>0);return b}
 const chunk=(n,p)=>{const d=Buffer.concat([Buffer.from(n),p]);return Buffer.concat([int(p.length),d,int(crc(d))])}
 const out=Buffer.concat([Buffer.from('89504E470D0A1A0A','hex'),chunk('IHDR',Buffer.concat([int(W),int(H),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(Buffer.concat(Array.from({length:H},(_,i)=>Buffer.concat([Buffer.from([0]),color.subarray(i*W*3,(i+1)*W*3)]))))),chunk('IEND',Buffer.alloc(0))])
 return out
}
