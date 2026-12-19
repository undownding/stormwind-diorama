import {addStatues} from './heroes.mjs'
import {mkdirSync} from 'node:fs'
import {loadSculta} from 'sculta-3d'
import {writeFileSync as write,readFileSync as read} from 'node:fs'
const colors={stone:'baafa0',trim:'eee2c9',slate:'606475',roof:'295992',navy:'182e51',blue:'154db1',gold:'efb84e',brass:'c28a48',copper:'a75a36',iron:'30343b',steel:'797e86',timber:'4d3227',wood:'956242',plaster:'e1ccac',glass:'edb663',lamp:'ffbc59',dark:'131921',red:'9d392d',bronze:'756046',aqua:'69edff',tile:'944738',paving:'958d80',rock:'434243',water:'206273',grass:'596639',leaf:'495734',pine:'1d4136',tree:'566732',snow:'e3e5e7'}
// Individually modelled blocks share the wall colours, but have their own relief.
Object.assign(colors,{ashlar:colors.stone,slateBlock:colors.slate,flagstone:colors.paving,lantern:colors.glass,lionCloth:'0d3071'})
Object.assign(colors,{frieze:'535361',basin:'408db3',cascade:'78c5ee',spray:'a0dcf6'})
const f=n=>+n.toFixed(5),vec=a=>'('+a.map(f)+')'
function material(k){
 const rgb=(colors[k]||k.slice(1)).match(/../g).map(s=>f(parseInt(s,16)/255))
 const m=['gold','brass','copper','iron','steel','bronze'].includes(k)
 const glow=['lamp','aqua','lantern'].includes(k)?rgb:k==='glass'?rgb.map(v=>.35*v):null
 return 'mat("'+k.replace('#','hex')+'",color='+vec(rgb)+',metallic='+(m?0.73:0)+',roughness='+(m?0.32:k==='glass'?.19:.74)+(glow?',emissive='+vec(glow):'')+')'
}
function generator(code,name){
 let path=name,shift=['harbor','landmarks'].includes(name)?7:name==='tram'?-6:0
 const offset=value=>{shift=value}
 const group=s=>path=s,raw=(m,s)=>code.push(name+'_'+path+'_'+code.length+' = '+s+(shift?' | move(0,'+shift+',0)':'')+' | '+material(m)+' | group("'+path+'")')
 function place(m,s,pos,rot=0){raw(m,s+(rot?' | rot'+vec(Array.isArray(rot)?rot:[0,0,rot]):'')+' | move'+vec(pos))}
 const box=(m,x,y,z,w,d,h,a=0,b=0)=>place(m,'box'+vec([w,d,h])+(b?' | bevel(all,'+f(Math.min(b,w*.45,d*.45,h*.45))+')':''),[x,y,z],a)
 const cyl=(m,x,y,z,r,h,n=16,a=0)=>place(m,'cyl('+f(r)+','+f(h)+',segs='+n+')',[x,y,z],a)
 const cone=(m,x,y,z,r,t,h,n=16,a=0)=>place(m,'cone('+f(r)+','+f(t)+','+f(h)+',segs='+n+')',[x,y,z],a)
 const ball=(m,x,y,z,rx,ry,rz,n=10)=>place(m,'sphere(1,segs='+n+',rings='+Math.max(4,Math.floor(n/2))+') | scale'+vec([rx,ry,rz]),[x,y,z])
 const ring=(m,x,y,z,R,r,a=0,n=20)=>place(m,'torus('+f(R)+','+f(r)+',segs='+n+',rings=8)',[x,y,z],a)
 function beam(m,p,q,r,n=8){
  let [x,y,z]=q.map((v,i)=>v-p[i]),l=Math.hypot(x,y,z)
  if(l>0.0001)cyl(m,...q.map((v,i)=>(p[i]+v)/2),r,l,n,[0,Math.acos(z/l)*180/Math.PI,Math.atan2(y,x)*180/Math.PI])
 }
 const poly=(m,pts,z0,z1,a=0,at=[0,0,0])=>place(m,'extrude2d(['+pts.map(vec)+'],'+f(z0)+','+f(z1)+')',at,a)
 return {group,offset,raw,box,cyl,cone,ball,ring,beam,poly}
}
mkdirSync("assets",{recursive:true})
const names=process.argv.slice(2),engine=await loadSculta()
for(let name of names.length?names:['city','gate','landmarks','tram','grove','harbor','trade','oldtown','dwarves']){
 let lines=[]
 if(name==='full') lines=['city','gate','landmarks','tram','grove','harbor','trade','oldtown','dwarves'].flatMap(n=>read('assets/'+n+'.pipe','utf8').split('\n'))
 else {
 const g=generator(lines,name);
 (await import('./'+name+'.mjs'))[name](g)
 write('assets/'+name+'.pipe',lines.join('\n'))
 }
 const session=engine.createSession()
 try{
 console.time(name)
 let o; for(let i=0;i<lines.length;i+=3500)o=session.eval(lines.slice(i,i+3500).join('\n'),{strict:true})
 console.log(o.text.slice(0,220))
 console.timeLog(name,lines.length)
 let bytes=session.exportSceneBytes()
 if(name==='full')bytes=addStatues(bytes)
 write('assets/'+name+'.glb',bytes)
 console.timeLog(name,bytes.length)
 write('assets/'+name+'.png',session.exportScenePngBytes(name==='full'?2200:1100,'iso'))
 console.timeEnd(name)
 }catch(e){console.error(e.message.slice(0,1000));process.exitCode=1}finally{session.free()}
}
