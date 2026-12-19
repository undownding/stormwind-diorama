// node pack.mjs --preview && node facade-views.mjs
// Use the viewer's own colour, shadow and AO passes, hiding neighbouring
// buildings for inspection. The separate collision checks use the full scene.
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const objects=JSON.parse(execFileSync(process.execPath,['check-buildings.mjs','--members'],{maxBuffer:4e6}))
const group=name=>objects.find(b=>b.name===name)
const names={Bank:'银行',Auction:'拍卖行',Clothier:'裁缝铺',Jeweller:'珠宝店',Inn:'旅店',Apothecary:'药剂店',Visitor:'接待处',Outfitter:'装备店',command:'指挥所',Station:'车站',Furnace:'熔炉',Lodge:'城门值房',Barbican:'瓮城',Beacon:'灯塔',Cathedral:'大教堂',Keep:'要塞'}
const series={WestShop:'西街商铺',House:'临水住宅',Cottage:'旧城民宅',Mill:'工坊',Tower:'城门塔楼',Spire:'尖塔',Curtain:'城墙'}
const districts={city:'街巷与运河',trade:'贸易区',oldtown:'旧城区',gate:'城防',dwarves:'矮人区',harbor:'港口',landmarks:'地标'}
const pipes={},targets=[]
for(const {name,zone,ids,bounds} of objects){
  const label=names[name]??name.replace(/^(\w+?)(\d+)$/,(_,k,i)=>series[k]?series[k]+' '+i:name)
  if(label===name)continue
  const lines=pipes[zone]??=readFileSync('assets/'+zone+'.pipe','utf8').split(/\r?\n/)
  const first=lines[ids[0].split('_')[2]]
  let angle=+(first.match(/rot\(0,0,([-.\d]+)\)/)?.[1]||0)
  if(/^Cottage[2345]$/.test(name))angle=180
  if(name==='Keep')angle=-52
  if(name==='Spire1'||name==='Beacon')angle=90
  if(name==='Spire3')angle=-90
  if(name==='command')ids.push(...group('flagCommand').ids)
  if(name==='Keep')ids.push(...group('flagKeep').ids)
  if(/^Mill[12]$/.test(name))ids.push(...group('Extras').ids.filter(id=>{
    const x=+lines[id.split('_')[2]].match(/move\(([-.\d]+)/)[1]
    return name==='Mill1'?x<0:x>0
  }))
  targets.push({name,ids,label,zone,bounds,angle})
}
const dir='scratch/facades'
mkdirSync(dir,{recursive:true})
const preview=new URL('./scratch/motion.html',import.meta.url)
const poses=['迎面 · 日景','背面 · 日景','迎面 · 夜景','背面 · 夜景']
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
  const page=await browser.newPage({viewport:{width:660,height:624}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(preview.href)
  await page.waitForFunction(()=>typeof window.isolate==='function')
  const sections=[]
  for(const {name,label,angle,ids,zone,bounds:[x,y,z,X,Y,Z]} of targets){
    const center=[(x+X)/2,(z+Z)/2,-(y+Y)/2]
    const span=Math.hypot(X-x,Y-y)
    const radius=Math.max(2.08*(Z-z)+.46*span,1.97*span+.22*(Z-z))
    await page.evaluate(ids=>window.isolate(ids),ids)
    const figures=[]
    for(const [j,caption] of poses.entries()){
      const a=(angle+(j%2?180:0)+36)*Math.PI/180
      const eye=[center[0]+radius*Math.sin(a),center[1]+.17*radius,center[2]+radius*Math.cos(a)]
      const data=await page.evaluate(({center,eye,j})=>{
        window.renderPose([center,eye],0,j<2?13:22)
        const out=document.createElement('canvas')
        out.width=innerWidth;out.height=innerHeight
        out.getContext('2d').drawImage(document.querySelector('canvas'),0,0,out.width,out.height)
        return out.toDataURL('image/webp',.91)
      },{center,eye,j})
      assert.ok(data.length>1500&&data.startsWith('data:image/webp'),name)
      writeFileSync(dir+'/'+name+'-'+j+'.webp',Buffer.from(data.split(',')[1],'base64'))
      figures.push('<button><img loading="lazy" width="660" height="624" alt="'+label+' · '+caption+'" src="'+data+'"><span>'+caption+'</span></button>')
    }
    sections.push('<section data-zone="'+zone+'"><h2>'+label+' <small>'+name+'</small></h2><div>'+figures.join('')+'</div></section>')
    console.log(name)
  }
  assert.deepEqual(errors,[])
  const tabs=Object.entries({all:'全部',...districts}).map(([k,v])=>'<button data-id="'+k+'">'+v+'</button>').join('')
  writeFileSync('建筑验收图.html',`<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>暴风城 · 建筑验收图</title><style>
*{box-sizing:border-box}body{margin:0 auto;padding:2rem 4vw 6rem;max-width:1650px;background:#10161f;color:#efe8d6;font:16px/1.5 "Microsoft YaHei",sans-serif}
h1{font:600 clamp(26px,4vw,42px) serif;margin:0}p,small{color:#9caec2}small{font:13px monospace;margin-left:10px}nav{background:#10161ff5;position:sticky;top:0;z-index:1;padding:10px 0;border-bottom:1px solid #455362;display:flex;gap:6px;flex-wrap:wrap}
button{cursor:pointer;background:#1d2936;padding:0;color:inherit;border:1px solid #384857;border-radius:5px;font:inherit}button:hover{border-color:#e7bf7f}
nav button{padding:6px 14px;font-size:14px}button[aria-pressed=true]{color:#151e2a;background:#ebc589}
section{margin:26px 0 42px}section div{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}h2{font-size:21px;font-weight:500;margin:0 0 12px}
img{width:100%;height:auto;display:block}span{display:block;padding:9px;font-size:14px}dialog{background:#14202c;color:inherit;border:1px solid #425669;padding:6px;cursor:zoom-out;text-align:center}dialog img{width:min(92vw,81vh,840px)}dialog::backdrop{background:#05080ddd}@media(max-width:780px){section div{grid-template-columns:1fr 1fr}nav button{padding:5px 9px}}
</style><h1>暴风城 · 建筑验收图</h1><p>${sections.length} 组建筑与城防构件，按两个相反的斜角查看四面。日景为 13 时，夜景为 22 时。为看清窗框和门扇，图中隐藏了周边建筑、地面和植被。点击图片可放大。</p>
<nav>${tabs}</nav>${sections.join('')}<dialog><img alt=""><span></span></dialog>
<script>
const modal=document.querySelector('dialog')
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-pressed',x===b))
 document.querySelectorAll('section').forEach(s=>s.hidden=b.dataset.id!=='all'&&b.dataset.id!==s.dataset.zone)
 scrollTo(0,0)
})
document.querySelector('nav button').click()
document.querySelectorAll('section button').forEach(b=>b.onclick=()=>{
 const img=b.querySelector('img')
 modal.querySelector('img').src=img.src
 modal.querySelector('span').textContent=img.alt
 modal.showModal()
})
modal.onclick=()=>modal.close()
</script></html>`)
  console.log('建筑验收图.html',sections.length*4)
}finally{await browser.close()}
