import {chromium} from 'playwright-core'
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-first-run']})
try{
const page=await browser.newPage({viewport:{width:+process.env.WIDTH||1350,height:+process.env.HEIGHT||840}})
page.on('pageerror',console.error)
page.on('console',m=>console.log(m.type(),m.text().slice(0,2000)))
await page.goto(new URL('./暴风城.html',import.meta.url).href)
await page.waitForSelector('#loading',{state:'detached',timeout:50000})
await page.evaluate(()=>{document.querySelector('#play').click();document.body.classList.add('quiet')})
async function snap(id,hour,index=0){
 await page.evaluate(([h,i])=>{document.body.classList.toggle('quiet',i!==6);if(i)document.querySelector('[data-shot="'+i+'"]').click();let el=document.querySelector('#clock');el.value=h;el.dispatchEvent(new Event('input'))},[hour,index])
 await page.waitForTimeout(index?1730:530)
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 await page.screenshot({path:id+'.jpg',quality:94,timeout:60000})
 console.log(id)
}
for(let s of process.argv.slice(2)){let [name,h,i]=s.split(',');await snap(name,+h,+i||0)}
}finally{await browser.close()}
