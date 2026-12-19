// Run node pack.mjs --preview first. Capture fixed-time views directly from WebGL.
import {chromium} from 'playwright-core'
import {writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
const flags=process.argv.includes('--flags')
const fountains=process.argv.includes('--fountains')
const shots=fountains?[
  [[-8,2.23,-9.29],[-6.8,5.08,-1.81]],
  [[-5.392,2.11,5.632],[.88,4.13,6.59]]
]:flags?[19,24,25,21]:[19,20,22,23]
const hours=fountains?[14.3,12]:[17.6,14.7,14.7,14.7]
const [w,h,fps]=fountains?[600,500,20]:[512,320,15],count=60
const height=h*shots.length/2
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const size=(v,n=4)=>{const a=Buffer.alloc(n);a.writeUIntLE(v,0,n);return a}
const chunk=(name,b)=>Buffer.concat([Buffer.from(name),size(b.length),b,Buffer.alloc(b.length%2)])
const dimensions=Buffer.concat([size(w*2-1,3),size(height-1,3)])
const frames=[chunk('VP8X',Buffer.concat([size(2),dimensions])),chunk('ANIM',Buffer.alloc(6))]
try{
 const page=await browser.newPage({viewport:{width:w,height:h}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(new URL('./scratch/motion.html',import.meta.url).href)
 await page.waitForFunction(()=>typeof window.renderPose==='function')
 for(let n=0;n<count;n++){
   const {data,pose}=await page.evaluate(([t,w,h,height,shots,hours])=>{
     const composite=document.createElement('canvas')
     composite.width=2*w;composite.height=height
     const ctx=composite.getContext('2d')
     let pose
     for(const [i,shot] of shots.entries()){
       pose=window.renderPose(shot,t,hours[i])
       ctx.drawImage(document.querySelector('canvas'),i%2*w,(i>>1)*h,w,h)
     }
     return {data:composite.toDataURL('image/webp',.89).split(',')[1],pose}
   },[n/fps,w,h,height,shots,hours])
   const buf=Buffer.from(data,'base64')
   let k=12
   while(k<buf.length&&buf.toString('ascii',k,k+4)!=='VP8 '){const len=buf.readUInt32LE(k+4);k+=8+len+len%2}
   assert.ok(k<buf.length)
   const length=buf.readUInt32LE(k+4)
   const delay=Math.round((n+1)*1000/fps)-Math.round(n*1000/fps)
   frames.push(chunk('ANMF',Buffer.concat([Buffer.alloc(6),dimensions,size(delay,3),size(2,1),buf.subarray(k,k+8+length+length%2)])))
   if(n===0||n===10||n===33){console.log(n,pose);write('scratch/motion'+n+'.webp',buf)}
   if(n%10===9)console.log(n+1,'of',count)
 }
 const stream=Buffer.concat([Buffer.from('WEBP'),...frames])
 const out=Buffer.concat([Buffer.from('RIFF'),size(stream.length),stream])
 const decoded=await page.evaluate(async src=>{
   const res=await fetch('data:image/webp;base64,'+src)
   const reader=new ImageDecoder({data:await res.arrayBuffer(),type:'image/webp'})
   await reader.tracks.ready
   const count=reader.tracks.selectedTrack.frameCount
   const frame=await reader.decode({frameIndex:count-1})
   return [count,frame.image.displayWidth,frame.image.displayHeight]
 },out.toString('base64'))
 assert.deepEqual(decoded,[count,w*2,height])
 assert.deepEqual(errors,[])
 write(fountains?'previews/fountains.webp':flags?'previews/flags.webp':'previews/motion.webp',out)
 console.log('Verified animated WebP',decoded,out.length)
}finally{await browser.close()}
