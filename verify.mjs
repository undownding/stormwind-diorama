import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('scratch',{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
const page=await browser.newPage({viewport:{width:1100,height:720}})
let errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
await page.addInitScript(()=>{
 const raf=requestAnimationFrame.bind(window)
 window.jump=0
 window.requestAnimationFrame=cb=>raf(t=>cb(t+window.jump))
})
await page.goto(new URL('./暴风城.html',import.meta.url).href)
await page.waitForSelector('#loading',{state:'detached'})
const times=await page.evaluate(async()=>{
 let t=()=>+document.querySelector('#clock').value
 let frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 await frame()
 let a=t(),start=performance.now()
 window.jump+=60000
 await frame()
 let b=t()
 window.jump+=60000
 await frame()
 let c=t(),duration=(performance.now()-start)/1000
 document.querySelector('#play').click()
 await frame()
 let paused=t()
 window.jump+=30000
 await frame()
 let d=t()
 return {a,b,c,d,paused,duration}
})
console.log('simulation',times)
assert.ok(Math.abs(times.c-times.a-times.duration/5)<.15)
assert.ok(times.b<6)
assert.equal(times.paused,times.d)
await page.evaluate(()=>document.querySelector('[data-hour="22"]').click())
await page.waitForFunction(()=>document.querySelector('#time').textContent==='22:00')
await page.keyboard.press('5')
await page.waitForFunction(()=>!document.querySelector('#route').hidden)
await page.keyboard.press('7')
await page.waitForFunction(()=>!document.querySelector('#map').hidden)
assert.equal(await page.locator('#map span').count(),9)
await page.keyboard.press('8')
await page.waitForFunction(()=>document.querySelector('[data-shot="7"]').getAttribute('aria-pressed')==='true')
await page.keyboard.press('9')
await page.waitForFunction(()=>document.querySelector('[data-shot="8"]').getAttribute('aria-pressed')==='true')
await page.keyboard.press('2')
await page.waitForFunction(()=>!document.querySelector('#statues').hidden)
for(let id of [9,10,11,12,15,16,17,18,30,31]){
 await page.locator('#statues [data-shot="'+id+'"]').click()
 assert.equal(await page.locator('#statues [aria-pressed="true"]').count(),1)
}
for(const [key,i] of [['o',13],['d',14]]){
 await page.keyboard.press(key)
 await page.waitForFunction(id=>document.querySelector('[data-shot="'+id+'"]').getAttribute('aria-pressed')==='true',i)
 assert.ok(await page.locator('#statues').isHidden())
}
for(const [key,bar,shots] of [['d','works',[19,20]],['6','fleet',[21,22]],['5','station',[27,28,4]],['8','tube',[29,23,7]],['3','royal',[24]],['o','command',[25]]]){
 await page.keyboard.press(key)
 for(const id of shots){
   await page.locator('#'+bar+' [data-shot="'+id+'"]').click()
   assert.equal(await page.locator('#'+bar+' [aria-pressed="true"]').count(),1)
   assert.equal(await page.locator('#route').isVisible(),[4,7,23].includes(id))
 }
}
await page.keyboard.press('1')
await page.waitForFunction(()=>document.querySelector('#route').hidden)
await page.setViewportSize({width:390,height:844})
await page.waitForTimeout(1550)
await page.screenshot({path:'scratch/mobile.jpg',quality:90})
await page.keyboard.press("2")
await page.waitForTimeout(1650)
await page.screenshot({path:"scratch/mobile-bridge.jpg",quality:91})
const rect=await page.locator("#statues").boundingBox()
assert.ok(rect.x>=0 && rect.x+rect.width<=390)
console.log('errors',errors)
assert.equal(errors.length,0)
}finally{await browser.close()}
