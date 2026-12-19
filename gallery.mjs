import {readFileSync,writeFileSync} from 'node:fs'
import {statues,generate} from './heroes.mjs'
const list=[
 ['Alleria','奥蕾莉亚','两侧金箍随肩高错开。举鹰一侧的发束覆过护肩，另一侧沿锁骨落在胸甲上。'],
 ['Turalyon','图拉扬','右手反握断剑的缠带剑柄，护手位于小指下方。左手托书。剑身的凹槽延伸至斜断面。'],
 ['Khadgar','卡德加','后梳发束收进高领。持杖手的拇指与四指对握，垂下的手自然半张。'],
 ['Danath','达纳斯','短发从鬓角延伸至后脑。右手托住头盔下缘，左手指尖向内弯曲。'],
 ['Kurdran','库德兰','后发在金箍处收紧，沿肩背垂落。两手分别握锤和收拳。']
]
const nav=list.map(([id,hero],i)=>'<a href="#'+id+'">'+hero+'</a>').join('')
const pages=list.map(([id,hero,caption],i)=>{
  const tris=[...generate(id).values()].reduce((n,g)=>n+g.indices.length/3,0)
  function plate(suffix,title,height){
    const photo=readFileSync('previews/'+id+suffix+'.jpg').toString('base64')
    return `<h3>${title}</h3><div class="pan"><img src="data:image/jpeg;base64,${photo}" width="2500" height="${height}" alt="${hero} · ${title}"></div>`
  }
  return `<section id="${id}"><header><b>0${i+1}</b><h2>${hero}</h2><span>${tris.toLocaleString('en-US')} 三角面</span></header><p>${caption}</p>${id==='Alleria'?plate('-locks','发束与肩甲',1250):''}${plate('','全身与头部',1485)}${plate('-hands','左右手与道具',1250)}</section>`
}).join('')
writeFileSync('五英雄验收图.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>英雄谷 · 五英雄石雕验收图</title>
<style>
*{box-sizing:border-box}html{background:#161c22;color:#ece8df;scroll-padding-top:72px;font:16px/1.6 'Microsoft Yahei',sans-serif}
body{margin:auto;width:min(1420px,95vw);padding:44px 0}h1,h2{font-family:'Noto Serif SC',SimSun,serif;letter-spacing:.08em;font-weight:600;margin:0}
h1{font-size:clamp(25px,4vw,44px)}p{margin:8px 0 18px;color:#c3c8cc}nav,header{display:flex;align-items:center;gap:clamp(12px,3vw,42px)}
nav{position:sticky;top:0;background:#161c22f7;overflow:auto;border-bottom:1px solid #59636b;padding:14px 0}
nav a{white-space:nowrap;text-decoration:none;font-size:15px}a,b,span{color:#eac78e}a:hover,a:focus{color:white}span{margin-left:auto;font-size:14px}
h3{color:#e5cfac;font-weight:500;letter-spacing:.1em;font-size:15px;margin:20px 0 8px}section{margin:35px 0 58px}header{gap:15px}b{font:italic 26px Georgia}img{width:100%;height:auto;display:block;cursor:zoom-in}.pan{overflow:auto;border-radius:5px}.pan.large img{width:max(180%,1500px);max-width:none;cursor:zoom-out}
@media(max-width:720px){.pan img{min-width:765px}p{font-size:14px}h2{font-size:20px}nav a{font-size:14px}}
</style>
<h1>英雄谷 · 五英雄石雕</h1>
<p>每尊包含全身、头部和双手的多角度近景。点击图片可放大或还原，放大后可横向滚动。</p>
<nav>${nav}</nav>${pages}
<script>
for(const box of document.querySelectorAll('.pan')){
 box.addEventListener('click',e=>{
  const r=e.target.getBoundingClientRect(),u=(e.clientX-r.x)/r.width,v=(e.clientY-r.y)/r.height
  box.classList.toggle('large')
  box.scrollLeft=u*e.target.offsetWidth-(e.clientX-box.getBoundingClientRect().left)
  window.scrollBy(0,box.getBoundingClientRect().top+v*e.target.offsetHeight-e.clientY)
 })
}
</script></html>`)
