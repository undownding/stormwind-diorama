// Run from the project with node review.mjs. No geometry is regenerated.
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.',import.meta.url))
const full = join(root,'assets','full.glb')
const tasks = [
  ['check-buildings.mjs','--step=.02','--grove','--json'],
  ['check-ground.mjs','--json'],
  ['check-doors.mjs'],
  ['check-harbor.mjs'],
  ['passages.mjs'],
  ['check-facades.mjs','--json']
]
const exec = promisify(execFile)
async function run([script,...args]){
  // check-doors also draws a diagnostic PNG. Isolate that side effect from
  // the user's scratch folder without modifying the program being tested.
  const temp = script==='check-doors.mjs' ? await mkdtemp(join(tmpdir(),'city-doors-')) : null
  const opts = {cwd:temp||root,windowsHide:true,maxBuffer:32*1024*1024}
  try {
    if(temp)args.push(full)
    const {stdout}=await exec(process.execPath,[join(root,script),...args],opts)
    return {out:stdout.trim()}
  }catch(e){
    return {out:e.stdout?.trim()||'',error:e.stderr?.trim()||e.message}
  }finally{
    if(temp)await rm(temp,{force:true,recursive:true})
  }
}
const digest=async()=>createHash('sha256').update(await readFile(full)).digest('hex')
const before=await digest().catch(()=>null)
const results=await Promise.all(tasks.map(run))
const after=await digest().catch(()=>null)
const lines=[],problems=[],failed=[]
const say=(...s)=>lines.push(...s,'')
const fmt=n=>n==null?'无命中':String(n)
const xy=a=>'('+a.map(fmt).join(', ')+')'
const code=s=>'`'+String(s).replaceAll('`','')+'`'
const cell=v=>String(v).replaceAll('|','\\|').replaceAll('\n',' ')
function table(head,rows){
  if(!rows.length)return
  const row=a=>'| '+a.map(cell).join(' | ')+' |'
  say(row(head),row(head.map(()=>'---')),...rows.map(row))
}
function issue(s){problems.push(s)}
function section(i,title,fn){
  say('## '+title)
  const {error,out}=results[i]
  try{
    if(error)throw Error(error)
    if(!out)throw Error('未返回结果')
    fn(out)
  }catch(e){
    const name=tasks[i][0]
    failed.push(name)
    issue(code(name)+' 未完成，详见下方错误记录。')
    say('**此项未完成，无法判定。**','~~~text',String(e.message).slice(0,2400),'~~~')
    if(out&&!tasks[i].includes('--json'))say('已收到的子进程输出','~~~text',out.slice(0,6000),'~~~')
  }
}
if(!before||before!==after){
  issue('本次运行期间无法确认合并模型的一致性。请在模型导出完成后重新运行。')
  failed.push('full.glb')
}
section(5,'窗户、门扇与玻璃',out=>{
  const {counts:c,issues,rows,entrances}=JSON.parse(out)
  const ordinary=entrances.filter(e=>/^(House|WestShop)/.test(e.name))
  const glass=rows.filter(r=>r.mat==='glass')
  if(!glass.length||ordinary.length!==16||entrances.length!==42)throw Error('门窗清单不完整')
  if(issues.length)issue('门窗筛查发现 '+issues.length+' 条需复核的记录。')
  say('本次检出 '+issues.length+' 条门窗异常记录。按实体分件核对 '+glass.length+' 块使用 '+code('glass')+' 材质的玻璃，另查彩色、暗色和发光嵌片。材质数量已包含在下表中。')
  table(['类别','数量','检查范围'],[
    ['矩形窗',c.rect,'四边框料、遮挡和重复位置，包括塔楼、车站天窗和工坊侧窗'],
    ['圆窗',c.round,'商铺山墙与灯塔的圆窗'],
    ['尖拱窗',c.lancet,'教堂和要塞，含暗窗与屋顶通风窗'],
    ['玫瑰窗花瓣',c.rose,'每扇 12 片，按单片检查'],
    ['门扇与检修门',entrances.length,'共 '+c.door+' 个门板构件，包括城门值房、地标正门和炉后清灰门'],
    ['工坊门楣亮窗',c.transom,'每座工坊一处'],
    ['船舷舷窗',c.porthole,'4 艘帆船的暗色舷窗与外圈'],
    ['箭孔与炉体通风口',c.slit+c.vent,c.slit+' 个箭孔和 '+c.vent+' 片炉体亮口'],
    ['灯罩与灯室',c.lantern+c.beacon,'路灯、壁灯和灯塔灯室']
  ])
  say('西街商铺和临水住宅共 '+ordinary.length+' 栋。逐栋按窗面法向分组，检查四面是否各有 4 扇窗，另测每扇窗的横竖窗棂。入口通行检查另列，车站采用开放拱券。')
  say('按实际导出网格沿窗面法线作 13 × 15 点采样。只计落在构件轮廓内的点，近表面 0.115 米内的遮挡包括窗棂和五金。外露比例低于 45% 时列出。矩形窗每边另取 3 点，圆窗和尖拱窗检查四个方向。灯罩沿中段检查 16 个方向，少于 6 个外露时列出。重复检查比较中心和包围盒尺寸，精确到 0.0001 米。')
  say('检查依据构件类型、材质、尺寸和分组，结果只反映局部外露情况。远处遮挡、室内空间、玻璃透射以及门扇开合不在测试范围内。')
  const reasons={count:'数量变化',doorCount:'门板数量变化',facades:'立面缺窗',mullion:'窗棂缺失',covered:'遮挡',frame:'框料缺失',duplicate:'疑似重件'}
  table(['节点或分组','问题','坐标','关联构件或数量'],issues.map(r=>[code(r.name),reasons[r.reason],r.at?xy(r.at):'—',
    r.other||r.blocker||(r.expected!=null?r.actual+' / '+r.expected:'—')]))
})
section(0,'建筑与植被的交叠',out=>{
  const {buildings,hits,step}=JSON.parse(out)
  const green=buildings.filter(o=>o.zone==='grove').length
  if(!buildings.length||!green||step!==.02)throw Error('分组或采样间距不符合预期')
  const joints=hits.filter(h=>h.joint)
  const low=hits.filter(h=>!h.joint&&!h.highPoint)
  const high=hits.filter(h=>!h.joint&&h.highPoint)
  if(high.length)issue('有 '+high.length+' 对非预设接合的构件在 Z > 1.35 米处交叠，需按表中的节点和坐标检查。')
  say('按分区 GLB 与同名 .pipe 中的部件标识归组，共 '+buildings.length+' 组，含 '+(buildings.length-green)+' 个建筑及设施组、'+green+' 个植被网格组。沿 X、Z 每隔 '+step+' 米投射一条 Y 向射线，累加不同组的实体重叠区间。')
  table(['类别','数量（对）','判读'],[
    ['非预设接合，含高位交叠',high.length,'优先检查高于 1.35 米的构件'],
    ['非预设接合，仅低位交叠',low.length,'可能涉及地基、植被根部或铺装，需结合地面检查'],
    ['预设接合候选',joints.length,'按组名识别的城防、基座、机械等连接，含 '+joints.filter(h=>h.highPoint).length+' 对高位交叠']
  ])
  say('接合分类依赖脚本的命名规则，无法自动确认设计意图。仅比较不同组，跳过植被组之间的交叠。开放网格和小于采样步长的细节可能漏检。')
  function detail(list,label,fold){
    if(!list.length)return
    if(fold)say('<details><summary>'+label+'（'+list.length+' 对）</summary>')
    else say('### '+label)
    table(['涉及的组','总交叠体积（约 m³）','高位交叠体积（约 m³）','示例位置 XYZ','节点'],list.map(h=>[
      h.names.join(' / '),h.volume,h.above1_35,xy(h.highPoint||h.position),(h.highIDs||h.parts).map(code).join(' / ')
    ]))
    if(fold)say('</details>')
  }
  detail(high,'优先核对',false)
  detail(low,'低位接触明细',true)
  detail(joints,'预设接合明细',true)
})
section(1,'地面、桥头与地下站台',out=>{
  const g=JSON.parse(out)
  const c=g.counts,flags=g.flags
  if(!c.parts||!g.bridge.length||!g.streets.length||!flags.tested)throw Error('地面数据不完整')
  const labels={'Trade':'贸易区','Old Town':'旧城区','Old Town N':'旧城区北路','North forge':'北部锻造区','Dock':'码头','Tram':'地铁站台','Gateway':'城门入口'}
  say('合并模型中有 '+c.parts+' 个构件进入地面检查。以下 '+g.streets.length+' 条剖线沿线间距不超过 0.036 米。地面、城门入口、地下站台的缺口判定高度分别为 0.73、0.35、−9.42 米。相邻样本高差超过 0.22 米时记录跳变，每条线最多列出前 6 处。')
  table(['剖线','最低 Z（米）','最高 Z（米）','低于阈值的样本','记录的跳变'],g.streets.map(r=>[labels[r.name]||r.name,fmt(r.min),fmt(r.max),r.gapSamples,r.jumps.length]))
  for(const r of g.streets){
    if(!r.gapSamples&&!r.jumps.length)continue
    const route=labels[r.name]||r.name
    if(r.gapSamples)issue(route+' 检出 '+r.gapSamples+' 个低于阈值的样本，首处 '+xy(r.first)+'。')
    for(const [x,y,a,b] of r.jumps)issue(route+' 在 '+xy([x,y])+' 发生高度跳变，涉及 '+code(a)+' 和 '+code(b)+'。')
  }
  const ends=g.bridge.flatMap(b=>b.ends.map(e=>({...e,id:b.id,side:xy(b.center)+(b.axis==='x'?(e.sign<0?' 西端':' 东端'):(e.sign<0?' 南端':' 北端'))})))
  const limits=ends.filter(e=>e.unbacked||e.voids||e.landing<.48||e.apron<.48)
  const turns=limits.filter(e=>e.apron>=.48&&e.landing<.48)
  if(turns.length)issue(turns.length+' 处桥头近端有通行空间，直行约 1 米时净宽不足 0.48 米，需留意转弯。涉及 '+turns.map(e=>e.side).join('、')+'。')
  if(limits.some(e=>e.unbacked||e.voids||e.apron<.48))issue('桥头存在支承、缺口或近端净宽疑点，详见桥头表。')
  say('### 桥头','识别 '+g.bridge.length+' 座桥的 '+ends.length+' 个桥头。沿桥宽每 0.06 米取样，向外每 0.085 米探测，比较直行约 0.48 米和 1 米时的最大连续净宽。表中以 0.48 米为提示宽度，坐标为桥面中心。转弯能力另见连通性检查。')
  table(['检查项','结果'],[
    ['桥端内侧 0.018 米处检出地形支承缺失的桥头',ends.filter(e=>e.unbacked).length],
    ['向外探测时出现缺口的桥头',ends.filter(e=>e.voids).length],
    ['近端最窄的连续通路',Math.min(...ends.map(e=>e.apron))+' 米'],
    ['直行约 1 米仍有至少 0.48 米净宽的桥头',ends.filter(e=>e.landing>=.48).length+' / '+ends.length]
  ])
  table(['需关注的桥头','近端净宽（米）','远端净宽（米）','支承缺失比例','缺口数','主要阻挡节点'],limits.map(e=>[
    e.side,e.apron,e.landing,(100*e.unbacked).toFixed(2)+'%',e.voids,e.blockers.map(([id])=>code(id)).join('、')||'—'
  ]))
  say('### 铺装支承、岸线与重叠面','','共检查 '+flags.tested+' 块铺装或站台面板，其中地铁站台 '+(flags.byZone.tram_station||0)+' 块。每块按 5 × 5 点采样，支承覆盖不足 60% 时记录。较大的地基按 10 × 10 点筛查，缺失支承比例超过 58% 时记录。支承面允许低于构件底面最多 0.114 米。','','岸线按 0.05 米网格扫描，筛选两侧有岸面、宽度不超过 0.35 米且连续约半米以上的狭缝，排除脚本认定的覆盖面和码头板缝。')
  const categories=[['铺装支承不足',flags.unsupported],['地基支承不足',g.foundations],['岸线狭缝',g.shore],['水平共面',g.coplanar],['水平近共面',g.near],['轴对齐立面重合',g.vertical]]
  table(['筛查类型','达到报告阈值的记录'],categories.map(([n,a])=>[n,a.length]))
  say('比较了 '+g.horizontalTest.testedFaces+' 个水平三角面和 '+g.wallTest.testedFaces+' 个轴对齐立面三角形。过滤前分别有 '+g.horizontalTest.overlapPairs+' 和 '+g.wallTest.overlapPairs+' 对构件出现投影重叠。水平面间距上限 0.0016 米，估算外露重叠面积至少 0.001 平方米才列入。立面间距上限 0.00004 米，面积至少 0.055 平方米，可能包括被遮挡部分。该检查不能直接判断画面是否闪烁。')
  for(const [n,a] of categories){
    if(!a.length)continue
    issue(n+'有 '+a.length+' 条记录，详见地面检查。')
    say('#### '+n)
    table(['位置','标识或方向','明细'],a.map(r=>[xy(r.at||r.end),code(r.name||r.part||r.ids?.join(' / ')||r.axis),
      r.ids?'面积 '+r.area+' m²，间距 '+r.delta+' m':r.end?'长 '+r.length+' m，宽 '+r.width+' m':r.name?'支承率 '+r.coverage:'支承缺失比例 '+r.ratio]))
  }
})
section(2,'门外、桥面与码头连通性',out=>{
  const points=out.split(/\r?\n/).map(row=>{
    const a=row.trim().split(/\s+/),[x,y,d,reason,list]=a.splice(-5),states=list.split(',')
    if(!a.length||![x,y,d].every(n=>Number.isFinite(+n))||states.length!==3||states.some(s=>!['open','blocked','isolated'].includes(s)))throw Error('无法解析采样点 '+row)
    const name=a.join(' ')
    return {type:name==='bridge'?'桥面':name==='pier'?'码头':'门外',name,pt:xy([x,y]),d:+d,reason,states}
  })
  say('在 X 为 −40 至 40 米、Y 为 −17 至 50 米的范围内，按 0.05 米网格计算四向连通性。分别按三种圆形半径收缩可走区域，从采样点顺朝向搜索 0.30 至 0.60 米内的首个可走网格，判断能否连接至 (14.35, −6) 所在区域。表内为连通点数。')
  const groups=['门外','桥面','码头','合计']
  table(['类型','检查点','半径 0.20 米','半径 0.30 米','半径 0.40 米'],groups.map(type=>{
    const pts=points.filter(p=>p.type===type||type==='合计')
    if(!pts.length)throw Error('缺少'+type+'数据')
    return [type,pts.length,...[0,1,2].map(i=>pts.filter(p=>p.states[i]==='open').length)]
  }))
  const doors=points.filter(p=>p.type==='门外'),bad=points.filter(p=>p.states.some(s=>s!=='open')||(p.type==='门外'&&p.d<.48))
  if(doors.length!==39)throw Error('地面入口清单不完整')
  say('门外直线探测最长 3 米，最短记录为 '+Math.min(...doors.map(p=>p.d))+' 米。低于 0.48 米或任一半径未连通的点单列。检查仅覆盖脚本识别或指定的入口附近，未模拟开门、进入室内或实际人物行走。')
  if(bad.length)issue(bad.length+' 处检查点的连通性或门外直行距离需核对。')
  const label={open:'连通',blocked:'受阻',isolated:'孤立'}
  table(['检查点','位置','直行距离（米）','首个限制处','三种半径结果'],bad.map(p=>[code(p.name),p.pt,p.d,code(p.reason),p.states.map(s=>label[s]).join('、')]))
})
section(3,'港口帆船',out=>{
  const tests=out.split(/\r?\n/).map(s=>s.trim())
  if(!tests.every(s=>s.endsWith(' clear'))||tests.length!==22)throw Error('港口检查返回的比较项目或结果异常')
  say('港口的 '+tests.length+' 项比较均未报告包围范围重叠。检查 4 艘船的 24 块帆片，沿脚本指定的风向扩展 ±0.08 米，比较帆与索具、船体、前后帆组、岸线和码头设施，并比较不同船只。未覆盖超出设定位移的形变。')
})
section(4,'城门两侧步行路线与狮鹫平台',out=>{
  const m=out.match(/Both pedestrian routes clear at (\d+) sample points\. Centre closed by (.+)/)
  if(!m)throw Error('未识别城门检查结果')
  say('两条预设折线共 '+m[1]+' 次向下投射，包含中线和左右各偏移 0.22 米的位置。从高度 2.76 米向下，首个命中面均在 0.89 至 1.32 米之间。中轴水平射线在 0.29 米内命中 '+code(m[2])+'。中轴有屏障，步行路线分走两侧。')
  say('右侧两个狮鹫门洞均从城墙两面取样。城外射线穿过拱口后命中洞底石墙，城内射线命中连续墙面。两处木平台在中柱后方相通，左侧通道的五级踏面依次降低。')
})
const title=[
  '# 城市微缩景观 · 几何复核报告','',
  '本次完成 '+(tasks.length-failed.filter(f=>f!=='full.glb').length)+' / '+tasks.length+' 项脚本检查。坐标沿用 Sculta，Z 向上，长度单位为米。','',
  '## 需要关注的结果','',
  ...(problems.length?problems.map(p=>'- '+p):['本轮未检出需要优先核对的异常。仍有可能存在采样遗漏，请结合下表的接触分类和检查范围判断。']),''
]
say('## 数据来源与复现方式',
  '在项目目录运行 '+code('node review.mjs')+' 可重算本报告。建筑与植被使用分区 GLB 和 .pipe，港口使用 city.glb 与 harbor.glb，门窗对照分区数据与合并模型，其余三项使用 assets/full.glb。检查不重新构建模型，更新模型后应先完成相应导出。',
  '本次合并模型的 SHA-256 为 '+code(after||'无法读取')+'。',
  '检查范围限于上述几何数据与采样条件。未逐帧检验列车、鱼群和机械运动，也未评价日夜光照、材质、阴影、镜头遮挡、运行性能或外观相似度。',
  '~~~sh',...tasks.map(args=>'node '+args.join(' ')),'~~~')
await writeFile(join(root,'复核报告.md'),[...title,...lines].join('\n'),'utf8')
console.log('已生成复核报告.md')
for(const p of problems)console.log(p)
if(failed.length)process.exitCode=1
