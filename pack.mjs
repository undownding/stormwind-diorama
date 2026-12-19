import {gzipSync} from 'node:zlib'
import {mkdirSync,readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {normalMaps} from './normal-maps.mjs'
import {lionPath} from './lion.mjs'
let bin=existsSync('node_modules/esbuild/esbuild.exe')?'node_modules/esbuild/esbuild.exe':process.platform==='win32'?'node_modules/@esbuild/win32-x64/esbuild.exe':'node_modules/.bin/esbuild'
const preview=process.argv.includes('--preview')
let js=execFileSync(bin,['app.mjs','--bundle','--minify','--legal-comments=none'],{maxBuffer:4e6}).toString()
if(preview){
  mkdirSync('scratch',{recursive:true})
  // Expose a fixed-time renderer only in the local preview build.
  const source=read('app.mjs','utf8')
  .replace('let shapes=unpack(model)',`
    const ranges=new Map()
    let shapes=unpack(model,(id,zone,start,n)=>ranges.set(id,{zone,start,n}))
    // Select by original node IDs after batching. Keep the original vertex
    // and ambient occlusion buffers, including transforms for moving parts.
    window.isolate=ids=>{
      const selected={}
      if(ids)for(const id of ids){
        const {zone,start,n}=ranges.get(id)
        const out=selected[zone]??=[]
        for(let i=start;i<start+n;i++)out.push(shapes[zone].I[i])
      }
      for(const [zone,mesh] of Object.entries(models)){
        const indices=ids?(selected[zone]||[]):shapes[zone].I
        mesh.geometry.setIndex(new T.BufferAttribute(new Uint32Array(indices),1))
      }
      works.glow.layers.set(ids?1:0)
      for(const {root} of gryphons)root.traverse(o=>o.layers.set(ids?1:0))
    }
  `)
  .replace('orbit.minDistance=heroes||bridge?1.55:6','orbit.minDistance=i===26?.75:heroes||bridge?1.55:6').replace('renderer.setAnimationLoop(paint)',`
    running=false
    window.renderPose=(i,t,h)=>{
      if(Array.isArray(i)){presets[26]=i;shot(26,true)}else shot(i,true)
      hh=h;worksTime=t;sceneTime=t
      if(i in tramTimes)elapsed+=t
      previous=-1;dirty=true;paint(performance.now())
      return {fish:models.fish10.parent.position.toArray(),wheel:models.drive.parent.rotation.z,
        ram:models.ram.parent.position.y,weights:models.canvas4.morphTargetInfluences.slice(),
        sparks:works.glow.count}
    }
  `)
  js=execFileSync(bin,['--bundle','--minify','--legal-comments=none'],{input:source,maxBuffer:4e6}).toString()
}
let data={}
for(let i of ['glb','world','station','train','returnTrain'])data[i]=gzipSync(read('assets/'+(i==='glb'?'full.glb':i+'.ao')),{level:9}).toString('base64')
for(const {name} of normalMaps)data[name]=read('assets/'+name+'-normal.png').toString('base64')
data.lion=read('assets/lion.png').toString('base64')
write(preview?'scratch/motion.html':'暴风城.html',read('frame.html','utf8').replace('LION_PATH',lionPath).replace('LICENSE',read('node_modules/three/LICENSE','utf8')).replace('PAYLOAD',()=>JSON.stringify(data)).replace('JSCODE',()=>js))
