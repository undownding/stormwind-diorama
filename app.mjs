import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {isSurface,displacements} from './surface-motion.mjs'
import {fishRig} from './fish-motion.mjs'
import {gryphon} from './gryphon.mjs'
import {flights,poseGryphon} from './gryphon-motion.mjs'
import {ironworks} from './forge.mjs'
import {unpack} from './mesh.mjs'
import {normalMaps} from './normal-maps.mjs'
import {stationX,railEnd} from './tram.mjs'
import {vertexShader,fragmentShader,screenVert,finalPass} from './light.mjs'
const $=s=>document.querySelector(s)
const canvas=$('canvas')
let renderer=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance'})
let scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.5,360),orbit=new OrbitControls(camera,canvas)
orbit.minDistance=6;orbit.maxDistance=300;orbit.maxPolarAngle=Math.PI*.506;orbit.enableDamping=true;orbit.dampingFactor=.095
const vec=(x,y,z)=>new T.Vector3(x,y,z),un=value=>({value})
const V=new T.Vector2(),shadowCam=new T.OrthographicCamera(-59,59,59,-59,.5,193)
const mask=new T.MeshBasicMaterial(),lightMap=new T.WebGLRenderTarget(4096,4096,{depthTexture:new T.DepthTexture(4096,4096)})
const fp=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
const rt=new T.WebGLRenderTarget(4,4,{type:fp,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthTexture:new T.DepthTexture(4,4)})
const mirror=new T.WebGLRenderTarget(4,4,{type:fp})
let works,worksTime=0
let uniforms={worksTime:un(0),impact:un(0),source:un(rt.texture),dep:un(rt.depthTexture),size:un(V),sun:un(vec(-1,1,.5)),sunTint:un(vec(1,1,1)),sky:un(vec(.3,.4,.5)),day:un(1),dusk:un(0),night:un(0),tick:un(0),shadowTex:un(lightMap.depthTexture),shadowVP:un(new T.Matrix4()),reflection:un(null),reflectionVP:un(new T.Matrix4()),mirrorPass:un(0),focus:un(120),angle:un(0),aperture:un(6),trainX:un(0),backX:un(0),entry:un(0)}
const post=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
uniforms.eye=un(camera.position)
uniforms.unproject=un(new T.Matrix4())
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:screenVert,fragmentShader:finalPass,depthTest:false,depthWrite:false})))
const models={},shoal=new T.Group(),rcam=new T.PerspectiveCamera(),gryphons=[]
async function decode(key){
 const data=Uint8Array.from(atob(window.bundle[key]),c=>c.charCodeAt(0))
 return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
async function loadTexture(key){
 const tex=await new T.TextureLoader().loadAsync('data:image/png;base64,'+window.bundle[key])
 const print=key==='lion'
 tex.wrapS=tex.wrapT=print?T.ClampToEdgeWrapping:T.RepeatWrapping
 tex.colorSpace=print?T.SRGBColorSpace:T.NoColorSpace
 tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 tex.flipY=!print
 tex.needsUpdate=true
 return tex
}
async function load(){
 const [model,world,station,train,returnTrain,lion,...maps]=await Promise.all([
   ...['glb','world','station','train','returnTrain'].map(decode),
   loadTexture('lion'),...normalMaps.map(({name})=>loadTexture(name))
 ])
 uniforms.lionPrint=un(lion)
 normalMaps.forEach(({name},i)=>{uniforms[name+'Normal']=un(maps[i])})
 window.bundle=null
 let shapes=unpack(model)
 scene.add(shoal)
 for(let [zone,{V,N,I,M,C}] of Object.entries(shapes)){
 let geom=new T.BufferGeometry()
 geom.setIndex(new T.BufferAttribute(I,1))
 for(let [name,pts] of Object.entries({position:V,normal:N,paint:C,params:M}))geom.setAttribute(name,new T.BufferAttribute(pts,3))
 let ao={world,station,train,returnTrain}[zone]
 if(zone==='world')ao=world.slice(0,V.length/3)
 if(zone==='sculpture')ao=world.slice(shapes.world.V.length/3)
 if(ao&&ao.byteLength!==V.length/3)throw Error('需重新生成场景光照缓存')
 geom.setAttribute('access',new T.BufferAttribute(ao?new Uint8Array(ao):new Uint8Array(V.length/3).fill(255),1,true))
 if(isSurface(zone)){
   geom.morphTargetsRelative=true
   geom.morphAttributes.position=displacements(zone,V).map(data=>new T.BufferAttribute(data,3))
 }
 let mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,defines:{[fishRig[zone]?'STATION':zone==='sea'?'WATER':zone==='returnTrain'?'TRAIN':zone==='station'||zone==='train'?zone.toUpperCase():'WORLD']:1}})
 if(zone==='sculpture')mat.side=T.DoubleSide
 if(zone==='cascade'){
   mat.defines.CASCADE=1
   mat.transparent=true
   mat.depthWrite=false
 }
 if(mat.defines.TRAIN)mat.transparent=true
 let mesh=models[zone]=new T.Mesh(geom,mat)
 if(!fishRig[zone])scene.add(mesh)
 }
 works=ironworks(scene,models,uniforms,shoal)
 for(const id of flights.keys()){
   const bird=gryphon(id,models.world.material)
   gryphons.push(bird)
   scene.add(bird.root)
 }
}
let running=true,hh=15.85,elapsed=0,sceneTime=0,previous=-1,preset=0,drift=false,fly=null,dirty=true,step=0
const presets=[
 [[0,-.35,-2.3],[-30,98,154]],
 [[-.122,5.152,23.12],[.491,2.214,36.63]],
 [[23,14.79,-18],[-35,43.7,32.6]],
 [[-8,9.1,-16],[-.28,51.5,33]],
 [[stationX,-7.48,27.92],[stationX,-5.73,64.7]],
 [[-23,3.32,-31],[-69,31.34,-44]],
 [[0,1,-4.12],[0,201,-4.02]],
 [[23.9,-7.6,26.51],[21.81,-6.41,58]],
 [[-7.51,3.23,5.33],[14.293,26.65,10.57]],
 [[4.49,4.7,26.85],[-.52,5.09,39.05]],
 [[3.56,4.71,20.27],[-2.61,5.46,32.54]],
 [[-4.04,4.72,27.03],[1.62,4.76,39.12]],
 [[-3.57,5.55,20.32],[5.96,5.77,35.83]],
 [[26.66,3.56,3.4],[16,26.1,25.8]],
 [[.4,5.18,-41.2],[12.1,34.9,-15.7]],
 [[0,4.56,16.787],[.324,4.521,29.12]],
 [[0,3.51,22.05],[10.632,18.727,47.52]],
 [[.6,4.99,20.93],[36.8,29.8,32.93]],
 [[3.39,6.073,26.18],[1.291,6.794,33.225]],
 [[-4.195,3.83,-40.16],[.395,10.16,-27.81]],
 [[5,5.89,-37.988],[1.89,8.44,-26.345]],
 [[-30.22,6.76,-42.46],[-55.72,16.9,-23.51]],
 [[-33.18,9.15,-43.23],[-39.84,10.26,-59.12]],
 [[26.95,-7.13,27.49],[26.71,-7.34,38.4]],
 [[25.86,32.02,-21.28],[21.7,34.73,-10.04]],
 [[25.74,10.94,3.24],[28.23,12.58,10.76]],
 [[-.43,5.37,23.91],[.39,5.58,28.55]],
 [[stationX,-6.85,27.5],[stationX+.65,-6.58,42.6]],
 [[-35,-7.4,31.6],[-20,-6.3,48]],
 [[35,-7.4,31.6],[21.3,-5.1,50]],
 [[17.65,3.16,14.62],[23.68,6.54,26.33]],
 [[14.6,8.05,24.5],[46,20.5,52]]
]
for(const i of [1,4,7,9,10,11,12,15,16])for(const p of presets[i])p[2]+=6
const tramTimes={4:0,7:10.22,23:4.34,27:19.56,28:16.3,29:10.97}
function shot(i,immediate=false){
 preset=i
 let [at,eye]=presets[i].map(x=>vec(...x))
 const bridge=i===1,heroes=(i>8&&i<=12)||i===15||i===16||i===17||i===18||i===26||i===30||i===31
 const fov=bridge?Math.min(80,50*Math.max(1,1.58/camera.aspect)):innerWidth<innerHeight?Math.min(67,30*Math.pow(innerHeight/innerWidth,.76)):30
 orbit.minDistance=heroes||bridge?1.55:6
   orbit.maxPolarAngle=bridge?Math.PI*.607:Math.PI*.537
 let k=bridge?Math.min(2.3,Math.max(1,.72/camera.aspect)):Math.min(1.82,Math.max(1,(i===0?1.34:1.26)/camera.aspect)*Math.tan(Math.PI/12)/Math.tan(fov*Math.PI/360))
 if(i===0)k*=1.016
 eye.sub(at).multiplyScalar(k).add(at)
 if(immediate){camera.fov=fov;camera.updateProjectionMatrix();orbit.target.copy(at);camera.position.copy(eye);orbit.update()}
 else fly={at,eye,fov,startFov:camera.fov,from:camera.position.clone(),old:orbit.target.clone(),t:performance.now()}
 const tabs={1:'statues',2:'royal',4:'station',5:'fleet',7:'tube',13:'command',14:'works'}
 const parent=heroes?1:({19:14,20:14,21:5,22:5,23:7,24:2,25:13,27:4,28:4,29:7})[i]??i
 for(const [view,bar] of Object.entries(tabs))$('#'+bar).hidden=+view!==parent
 document.querySelectorAll('[data-shot]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.shot===(b.closest('nav')?parent:i)))
 $('#route').hidden=i!==4&&i!==7&&i!==23
 elapsed=tramTimes[i]??elapsed
 dirty=true
}
let quality=1,slow=0
function resize(){
 let w=innerWidth,h=innerHeight
 camera.aspect=w/h;camera.fov=w<h?Math.min(67,30*Math.pow(h/w,.76)):30;camera.updateProjectionMatrix()
 let ratio=Math.min(devicePixelRatio*1.62,Math.sqrt(4300000/(w*h)))*quality
 renderer.setSize(w,h,false);renderer.setPixelRatio(ratio)
 renderer.getDrawingBufferSize(V)
 rt.setSize(V.x,V.y);mirror.setSize(Math.floor(V.x*.54),Math.floor(V.y*.54))
 dirty=true
}
const labels=[
 ['暴风港',-28,10.9,-36],['圣光大教堂',-8,16,-23],['教堂广场',-8,2,-9.2],['暴风要塞',25,18,-20],['矮人区',.2,6,-39.8],['法师区',-24,10,-13],['旧城区',26.2,6,3.45],['贸易区',-5.9,5,5.9],['英雄谷',0,5,29]
].map(([title,...pos])=>{const label=document.createElement('span');label.textContent=title;$('#map').append(label);return {label,world:vec(...pos)}})
function updateMap(){
 const visible=preset===6&&!fly&&!drift
 $('#map').hidden=!visible
 if(!visible)return
 const placed=[]
 for(const {label,world} of labels){
 const p=world.clone().project(camera)
 let x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2
 label.hidden=p.z>1||x<34||x>innerWidth-34||y<38||y>innerHeight-84||placed.some(([u,v])=>Math.abs(u-x)<(innerWidth<600?58:87)&&Math.abs(v-y)<31)
 if(!label.hidden){placed.push([x,y]);label.style.left=x+'px';label.style.top=y+'px'}
 }
}
const smooth=T.MathUtils.smoothstep
function lighting(){
 let t=(hh-6)*Math.PI/12,alt=Math.sin(t),day=smooth(alt,-.095,.37),night=1-smooth(alt,-.175,.186),dusk=Math.exp(-Math.pow((alt-.11)*4.7,2))
 uniforms.day.value=day;uniforms.night.value=night;uniforms.dusk.value=dusk
 uniforms.sky.value.set(.022,.059,.145).lerp(vec(.25,.39,.58),day).addScaledVector(vec(.56,.215,.086),dusk)
 let sun=uniforms.sun.value
 sun.set(Math.cos(t),Math.max(.055,alt),.26+.21*alt)
 if(alt<-.06)sun.set(-Math.cos(t),Math.max(.13,-alt*.69),-.23)
 sun.normalize()
 uniforms.sunTint.value.set(.19,.33,.73).multiplyScalar(1-smooth(alt,-.27,-.064))
 .addScaledVector(vec(2.52,.95,.36).lerp(vec(1.81,1.57,1.24),smooth(alt,.05,.68)),smooth(alt,-.045,.19))
 shadowCam.position.copy(sun).multiplyScalar(90);shadowCam.lookAt(0,0,0);shadowCam.updateMatrixWorld()
 uniforms.shadowVP.value.multiplyMatrices(shadowCam.projectionMatrix,shadowCam.matrixWorldInverse)
 models.returnTrain.visible=models.train.visible=models.station.visible=models.sea.visible=models.cascade.visible=false
 shoal.visible=works.glow.visible=false
 scene.overrideMaterial=mask
 renderer.setRenderTarget(lightMap);renderer.render(scene,shadowCam)
 scene.overrideMaterial=null
 shoal.visible=works.glow.visible=true
 models.returnTrain.visible=models.train.visible=models.station.visible=models.sea.visible=models.cascade.visible=true
 $('#time').textContent=[Math.floor(hh),Math.floor((hh%1)*60+.000001)].map(v=>('0'+v).slice(-2)).join(':')
 $('#phase').textContent=hh<5?'深夜':hh<7.4?'拂晓':hh<11?'清晨':hh<15?'正午':hh<17.5?'午后':hh<19?'黄昏':'夜晚'
 $('#clock').value=hh
 previous=hh
}
function paint(now){
 let dt=Math.max(0,(now-last)*.001);last=now
 if(running){
 if(dt>.056&&dt<.65&&document.visibilityState==='visible')slow++
 else slow=Math.max(0,slow-1)
 if(slow>28&&quality>.64){quality*=.81;slow=0;resize()}
 hh=(hh+dt/5)%24;elapsed+=dt;sceneTime+=dt;worksTime=(worksTime+dt)%48;dirty=true
 }
 if(fly){
 let t=smooth(now-fly.t,0,1200)
 camera.fov=T.MathUtils.lerp(fly.startFov,fly.fov,t);camera.updateProjectionMatrix()
 orbit.target.lerpVectors(fly.old,fly.at,t);camera.position.lerpVectors(fly.from,fly.eye,t)
 camera.position.y+=Math.sin(t*Math.PI)*(4.+.34*fly.from.distanceTo(fly.eye))
 if(t===1)fly=null
 dirty=true
 }
 if(drift&&!fly){orbit.autoRotate=true;orbit.autoRotateSpeed=.52;dirty=true}else orbit.autoRotate=false
 orbit.update(Math.min(dt,.08))
 if(!dirty)return
 dirty=false
 works.update(worksTime)
 for(const [id,bird] of gryphons.entries())poseGryphon(bird,id,sceneTime)
 if(Math.abs(hh-previous)>.015||(!running&&hh!==previous))lighting()
 // A thirty second service. Movement eases through the station, then accelerates into the bore.
 const shuttle=t=>{
 // Approach, stop at the central platform, then enter the submerged gallery.
 const phase=(t+45)%30-15
 // Keep the whole consist beyond the portals when the loop wraps.
 const limit=railEnd+12
 if(phase< -2.4)return stationX-(limit+stationX)*Math.pow((-phase-2.4)/12.6,1.58)
 if(phase<2.4)return stationX
 return stationX+(limit-stationX)*Math.pow((phase-2.4)/12.6,1.32)
 }
 const tx=shuttle(elapsed)
 // Stagger departures so the stair hall is visible between services.
 const opposite=shuttle(10.65-elapsed%30+30)
 models.train.position.x=tx;uniforms.trainX.value=tx
 models.returnTrain.position.x=opposite;uniforms.backX.value=opposite
 uniforms.tick.value=sceneTime
 uniforms.entry.value=preset in tramTimes?0:T.MathUtils.smoothstep(camera.fov,31,50)*(1.-T.MathUtils.smoothstep(camera.position.y,3.3,8))*T.MathUtils.smoothstep(camera.position.z,29,35)
 uniforms.focus.value=camera.position.distanceTo(orbit.target)
 uniforms.aperture.value=preset===1||preset===31?1.54:preset in tramTimes?1.45:preset===0?6.6:preset>=19?2.5:preset>8?4:5.8
 if(camera.position.y>.25){
 rcam.copy(camera);rcam.position.y*=-1;rcam.up.set(0,-1,0)
 rcam.lookAt(orbit.target.x,-orbit.target.y,orbit.target.z);rcam.updateMatrixWorld()
 uniforms.reflectionVP.value.multiplyMatrices(rcam.projectionMatrix,rcam.matrixWorldInverse)
 models.sea.visible=false;uniforms.mirrorPass.value=1;uniforms.reflection.value=null
 renderer.setClearColor(new T.Color().setRGB(...uniforms.sky.value.toArray()))
 renderer.setRenderTarget(mirror);renderer.render(scene,rcam)
 uniforms.reflection.value=mirror.texture;models.sea.visible=true;uniforms.mirrorPass.value=0
 }
 renderer.setClearColor(0)
 renderer.setRenderTarget(rt);renderer.render(scene,camera);updateMap()
 uniforms.unproject.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
 renderer.setRenderTarget(null);renderer.render(post,screen)
}
function pause(){
 running=!running;$('#play').setAttribute('aria-label',running?'暂停':'播放');$('#play').classList.toggle('paused',!running);dirty=true
}
let last
async function main(){
 await load();resize();shot(new URLSearchParams(location.search).get('view')==='grip'?26:0,true)
 orbit.addEventListener('change',()=>dirty=true);orbit.addEventListener('start',()=>{fly=null;drift=false;$('#auto').setAttribute('aria-pressed','false')})
 addEventListener('resize',()=>{resize();fly=null;shot(preset,true)})
 $('#clock').oninput=e=>{hh=+e.target.value;dirty=true;if(running)pause()}
 $('#play').onclick=pause
 $('#auto').onclick=e=>{drift=!drift;e.currentTarget.setAttribute('aria-pressed',drift)}
 $('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 $('#hide').onclick=()=>document.body.classList.toggle('quiet')
 canvas.addEventListener('dblclick',()=>document.body.classList.remove('quiet'))
 document.querySelectorAll('[data-shot]').forEach(b=>b.onclick=()=>{drift=false;$('#auto').setAttribute('aria-pressed','false');shot(+b.dataset.shot)})
 document.querySelectorAll('[data-hour]').forEach(b=>b.onclick=()=>{hh=+b.dataset.hour;dirty=true})
 window.addEventListener('keydown',e=>{
 if(e.code==='Space'){e.preventDefault();pause()}
 if(e.code==='KeyH')$('#hide').click()
 if(e.code==='KeyO')shot(13)
 if(e.code==='KeyD')shot(14)
 if(/^[1-9]$/.test(e.key))shot(+e.key-1)
 })
 last=performance.now();paint(last)
 $('#loading').remove()
 last=performance.now()
 renderer.setAnimationLoop(paint)
}
main().catch(e=>{$('#loading').textContent=e.message;console.error(e)})
