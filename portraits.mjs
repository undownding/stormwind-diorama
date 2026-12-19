// Independent inspection stage. No city mesh or external assets are loaded.
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {statues,generate} from './heroes.mjs'
const heads={
 Turalyon:[-.256,-.389,18.388,1,-19,2.68],Alleria:[1.155,.539,16.428,5,18,2.30],
 Khadgar:[-1.509,2.57,18.156,-27,12,2.99],Danath:[-.426,.074,18.571,-13,9,2.68],
 Kurdran:[-1.621,1.229,13.001,-18,24,3.33]
}
const hands={
 Turalyon:[[-1.25,-2.76,13.8,8.76,[0,33,-43,66]],[4.19,.97,8.63,4.65,[8,69,120,161]]],
 Alleria:[[-4.85,-2.6,16.92,3.05,[0,-42,-109,-11]],[3.96,1.76,8.103,2.97,[15,65,149,99]]],
 Khadgar:[[3.425,-4.245,17.25,4.2,[0,57,120,-41]],[-5.18,6.07,8.318,4.65,[-79,-148,-25,145]]],
 Danath:[[-2.95,-4.33,11.545,5.3,[0,-62,37,-119]],[3.55,1.02,7.9,4.25,[0,47,106,169]]],
 Kurdran:[[4.973,-2.13,16.113,4.76,[0,55,119,-52]],[-7.16,-.27,8.893,4.67,[0,-61,-128,31]]]
}
const detail=process.argv.includes('--hands'),locks=process.argv.includes('--locks')
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage()
 const dir=process.argv.includes('--export')?'previews':'scratch'
 mkdirSync(dir,{recursive:true})
 const source=readFileSync('node_modules/three/build/three.module.js','utf8').replaceAll('./three.core.js','data:text/javascript;base64,'+readFileSync('node_modules/three/build/three.core.js').toString('base64'))
 await page.evaluate(async src=>{
   const T=await import('data:text/javascript;base64,'+src)
   const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
   const lights=new T.Group()
   scene.background=new T.Color('#434b55')
   scene.add(lights,new T.HemisphereLight(0xf8fcff,0xa09c99,1.37))
   for(const [x,y,z,pow,col] of [[-5,7,4,2.52,0xffefde],[3,2,-4,3.28,0xe0efff],[6,1,2,.45,0xcfe0ff]]){
     const l=new T.DirectionalLight(col,pow)
     l.position.set(x,y,z);lights.add(l)
   }
   window.draw=(groups,head,full,detail,locks)=>{
     const model=new T.Group()
     for(let [color,g] of groups){
       const geo=new T.BufferGeometry()
       for(const [name,att] of [['position','positions'],['normal','normals']])geo.setAttribute(name,new T.Float32BufferAttribute(g[att],3))
       geo.setIndex(g.indices)
       model.add(new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.79})))
     }
     model.rotation.x=-Math.PI/2
     scene.add(model)
     const [x,y,z,yaw,pitch,size]=head,rect=new T.Box3().setFromObject(model),at=rect.getCenter(new T.Vector3())
     const W=full?625:366,H=detail||locks?W:full?860:506
     const output=document.createElement('canvas'),ctx=output.getContext('2d')
     output.width=W*4;output.height=H+W
     function render(i,subject,angle,up,height,h,top=0,other=false){
       const w=height*W/h,cam=new T.OrthographicCamera(-w/2,w/2,height/2,-height/2,.1,150)
       cam.position.setFromSphericalCoords(55,(90-up)*Math.PI/180,angle*Math.PI/180).add(subject)
       cam.lookAt(subject)
       lights.quaternion.copy(cam.quaternion)
       if(other)lights.rotateY(.88)
       renderer.setSize(W*2,h*2)
       renderer.render(scene,cam)
       ctx.drawImage(renderer.domElement,W*i,top,W,h)
     }
     if(locks){
       const focus=new T.Vector3(1.05,14.95,0)
       for(const [i,a] of [-30,9,55,84].entries())render(i,focus,a,3,6.34,W)
       for(const [i,a] of [-10,40,78,14].entries())render(i,focus,a,i===3?39:-18,6.34,W,W,i===1)
     }else if(detail){
       for(const [j,[cx,cy,cz,span,angles]] of detail.entries()){
         for(const [i,a] of angles.entries())render(i,new T.Vector3(cx,cz,-cy),a,a===-11?-66:[1,-12,-28,17][i],span,W,W*j,i===2)
       }
     }else{
     const figureHeight=Math.max(rect.max.y-rect.min.y,(rect.max.x-rect.min.x)*H/W,(rect.max.z-rect.min.z)*H/W)*1.11
     for(const [i,a] of [0,80,176,-41].entries())render(i,at,a,3,figureHeight,H)
     const mid=new T.Vector3(x,z,-y),nameAngle=()=>pitch===18?83:-84
     for(const [i,a] of [0,42,nameAngle(),184].entries())render(i,mid,yaw+a,i===0?pitch:i===3?16:0,size*(i===3?1.78:1.52),W,H,i===1)
     }
     scene.remove(model)
     model.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
     return output.toDataURL('image/jpeg',.965).split(',')[1]
   }
 },Buffer.from(source).toString('base64'))
 for(const [name] of statues){
   if(locks&&name!=='Alleria')continue
   if(process.argv.includes('--only')&&!process.argv.includes(name))continue
   const groups=Array.from(generate(name))
   const data=await page.evaluate(x=>window.draw(...x),[groups,heads[name],dir==='previews',detail?hands[name]:null,locks])
   writeFileSync(dir+'/'+name+(detail?'-hands':locks?'-locks':'')+'.jpg',Buffer.from(data,'base64'))
 }
}finally{await browser.close()}
