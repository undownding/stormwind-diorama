import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
const shots={
  iron:[[-5.1,2.15,-39.75],[-2.28,5.72,-34.49]],
  west:[[-22,1,5],[-22,36,5.1]],
  east:[[25,1,4],[25,36,4.1]],
  north:[[0,1,-34],[0,57,-33.9]],
  mid:[[0,1,-16],[0,52,-15.96]],
  south:[[0,1,15],[0,62,15.08]],
  capital:[[23,2,-21],[23,58,-20.99]],
  keep:[[13.1,2,-10.5],[1.1,11,4.2]],
  court:[[-8,1,-7],[-8,33,-6.96]],
  full:[[0,0,-6],[0,173,-5.98]]
}
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage({viewport:{width:+process.env.WIDTH||960,height:+process.env.HEIGHT||662}})
 const errors=[]
 page.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,1700));errors.push(m.text())}})
 await page.goto(new URL('./scratch/motion.html',import.meta.url).href)
 await page.waitForFunction(()=>typeof window.renderPose==='function')
 for(let arg of process.argv.slice(2)){
   const [name,id,t,h,...xyz]=arg.split(',')
   const key=xyz.length===6?[xyz.slice(0,3).map(Number),xyz.slice(3).map(Number)]:shots[id]??Number(id)
   const data=await page.evaluate(([k,t,h])=>{
     window.renderPose(k,t,h)
     const output=document.createElement('canvas')
     output.width=innerWidth;output.height=innerHeight
     output.getContext('2d').drawImage(document.querySelector('canvas'),0,0,innerWidth,innerHeight)
     return output.toDataURL('image/jpeg',.955).split(',')[1]
   },[key,+t||0,+h||13])
   writeFileSync(name+'.jpg',Buffer.from(data,'base64'))
 }
 if(errors.length)throw Error('Rendering errors')
}finally{await browser.close()}
