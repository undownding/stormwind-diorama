import * as T from 'three'
import {sculpt} from './sculpt.mjs'

// Local +Z points towards the beak. Colours run from the tips of the
// primaries to the shoulder, then the lion coat, mane and saddlecloth.
const plumage=[
 ['#382132','#673628','#994c25','#bf7735','#cd8732','#fff4cf','#c4b89e','#234995'],
 ['#46526b','#8892a0','#c4cbd4','#fff8e9','#c9b6a5','#fffdf3','#bdd3df','#247477'],
 ['#101327','#1c2541','#30476a','#476c8c','#914529','#97c6db','#467899','#602c70'],
 ['#392026','#623130','#944029','#cd6f32','#aa532b','#ffdfac','#df9852','#8a2332']
]
const leather='#50281e',gold='#efb34c',ink='#221c27',ochre='#d68123'

// A keeled, tapered feather with a ridge along the shaft. The same section
// makes broad overlapping vanes on the wing and pointed hackles on the neck.
function feather(h,color,start,end,width,axis,depth){
 const base=new T.Vector3(...start),shaft=new T.Vector3(...end).sub(base)
 const normal=shaft.clone().cross(new T.Vector3(...axis)).normalize()
 const side=normal.clone().cross(shaft).normalize()
 const points=[],faces=[]
 for(const [t,w] of [[0,.34],[.36,1],[.76,.73],[1,.025]]){
   const k=points.length
   for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-.6]]){
     points.push(base.clone().addScaledVector(shaft,t).addScaledVector(side,a*w*width)
       .addScaledVector(normal,b*w*depth).toArray())
   }
   if(k)for(let i=0;i<4;i++){
     const j=(i+1)%4
     faces.push([k-4+i,k-4+j,k+j,k+i])
   }
 }
 faces.push([3,2,1,0],[12,13,14,15])
 h.mesh(color,points,faces,.46)
}

// Batch by joint, keeping colour changes (feather layers, tack and claws)
// in the vertex buffer so each moving piece costs one draw.
function part(name,material,draw){
 const h=sculpt()
 draw(h)
 const position=[],normal=[],paint=[],params=[],access=[],index=[]
 for(const [color,g] of h.groups){
   const offset=position.length/3,c=new T.Color(color)
   position.push(...g.positions)
   normal.push(...g.normals)
   for(const i of g.indices)index.push(offset+i)
   for(let i=0;i<g.positions.length/3;i++){
     paint.push(c.r,c.g,c.b)
     params.push(color===gold?.7:0,0,.5)
     access.push(1)
   }
 }
 const geometry=new T.BufferGeometry()
 for(const [id,data] of Object.entries({position,normal,paint,params,access}))
   geometry.setAttribute(id,new T.Float32BufferAttribute(data,id==='access'?1:3))
 geometry.setIndex(index)
 const mesh=new T.Mesh(geometry,material)
 mesh.name=name
 return mesh
}

function body(h,[tip,,brown,,coat,white,shade,cloth]){
 h.loft(coat,[[-.67,0,.64,.09,.12],[-.55,0,.64,.23,.24],[-.32,0,.64,.27,.26],
   [-.08,0,.67,.24,.22],[.22,0,.7,.31,.32],[.4,0,.73,.28,.3],[.55,0,.77,.13,.17]],12)
 h.ball(white,[0,.91,.39],.29,.34,.263,12,[-19,0,0])
 // Shingled white ruff, with longer feathers down the breast.
 for(let row=0;row<2;row++)for(let i=-5;i<=5;i++){
   const a=i*.48+(row?.12:0),x=Math.sin(a),z=Math.cos(a)
   feather(h,i%3===0&&!row?shade:white,[x*.16,1.02+row*.13,.427+z*.157],
     [x*.332,.68+row*.15-.154*z+.04*Math.cos(i*4),.32+z*.37+row*.065],
     .107,[z,0,-x],.069)
 }
 // Saddlecloth, rolled cantle and breast harness with a gilt clasp.
 h.ball(gold,[0,.763,-.159],.309,.192,.372,12)
 h.ball(cloth,[0,.796,-.154],.313,.185,.372,12)
 h.ball(leather,[0,.925,-.148],.242,.094,.28,10)
 for(const z of [-.368,.074]){
   h.ball(leather,[0,.967,z],.235,.116,.071,10)
   h.rod(gold,[-.18,1.045,z],[.18,1.045,z],.029)
 }
 for(const s of [-1,1]){
   h.path(leather,[[s*.204,.948,-.132],[s*.3,.765,-.112],[s*.219,.507,-.082],[0,.435,-.082]],.044)
   h.path(brown,[[s*.24,.87,.12],[s*.291,.75,.43],[s*.19,.68,.591],[0,.68,.67]],.043)
   h.ball(gold,[s*.189,.695,.608],.041)
 }
 h.rod(gold,[0,.676,.65],[0,.676,.708],.094,.091,8)
 h.ball(cloth,[0,.676,.709],.061,.061,.032)
 h.ball(tip,[0,.66,-.604],.109,.11,.101)
}

function head(h,[,,,,,white,shade]){
 h.ball(white,[0,.117,.074],.218,.223,.249,14)
 h.ball(white,[0,.027,.112],.19,.159,.19,10)
 for(const s of [-1,1]){
   for(let i=0;i<4;i++){
     feather(h,i===3?shade:white,[.134*s,.235-i*.066,.132],
       [s*(.184+.025*Math.sin(i)),.362-i*.142,-.216],.077,[0,1,0],.065)
   }
   feather(h,shade,[s*.106,.246,.032],[s*.168,.427,-.154],.059,[1,0,0],.047)
   h.ball(ink,[s*.155,.136,.215],.048,.058,.067,9)
   h.ball('#ffb227',[s*.172,.138,.235],.038,.043,.053,9)
   h.ball(ink,[s*.188,.141,.252],.031,.035,.041,9)
   h.ball('#fffde4',[s*.205,.157,.273],.011)
   h.ball(white,[s*.14,.202,.22],.104,.056,.095,9,[17,0,s*24])
 }
 // A separate lower mandible leaves a dark seam beneath the hooked bill.
 h.loft(ochre,[[.188,0,.04,.123,.094],[.314,0,.016,.112,.067],[.439,0,.017,.037,.033]],10)
 h.loft(ink,[[.26,0,.062,.126,.028],[.386,0,.052,.092,.021],[.46,0,.036,.04,.01]])
 h.loft('#ffb829',[[.208,0,.132,.109,.09],[.314,0,.122,.141,.072],
   [.439,0,.089,.087,.065],[.493,0,.044,.05,.055],[.499,0,-.032,.018,.016]])
 for(const s of [-1,1])h.ball(leather,[s*.109,.157,.342],.014,.012,.031,7,[16,-s*18,0])
}

function leg(h,front,coat){
 h.ball(coat,[0,-.091,0],front?.11:.138,front?.187:.207,front?.112:.181,9,[front?16:-16,0,0])
 if(front){
   h.rod(ochre,[0,-.14,-.032],[0,-.534,.057],.079,.051)
   for(let i=0;i<3;i++)h.rod(gold,[0,-.31-i*.055,.005+i*.013],[0,-.338-i*.055,.012+i*.013],.071-i*.003)
   h.ball(ochre,[0,-.546,.072],.089,.06,.093)
   for(const t of [-1,0,1]){
     h.rod(ochre,[0,-.55,.089],[t*.073,-.555,.211-.027*Math.abs(t)],.043,.032,7)
     h.rod(ink,[t*.073,-.55,.201-.027*Math.abs(t)],[t*.084,-.609,.252-.026*Math.abs(t)],.035,.005,7)
   }
 }else{
   h.rod(coat,[0,-.172,.066],[0,-.376,-.114],.123,.065)
   h.rod(coat,[0,-.35,-.104],[0,-.55,-.063],.072,.054)
   h.ball(coat,[0,-.549,-.029],.097,.062,.118)
   for(const t of [-1,0,1])h.ball(coat,[t*.056,-.563,.047],.044,.047,.065,7)
 }
}

function wing(h,[tip,dark,brown,light],outer){
 // Positive X is spanwise. A rounded leading edge overlaps at the wrist.
 const xAxis=[1,0,0]
 if(outer){
   h.ball(brown,[.183,0,.002],.37,.083,.157,10)
   for(let i=0;i<9;i++){
     const u=i/8
     const x=1.155*Math.cos(1.39*u),z=.16-1.04*Math.sin(1.61*u)
     const axis=[u,0,1-u]
     feather(h,i%2?dark:tip,[.32-.275*u,0,.062-.106*u],[x,-.056-.11*u,z],.145,axis,.046)
     feather(h,i%3?brown:dark,[.15,0,.087],[x*.76,.013,z*.77],.122,axis,.056)
     feather(h,i%2?light:brown,[.019,.019,.074],[x*.52,.069,z*.55],.096,axis,.043)
   }
 }else{
   h.ball(brown,[.347,.003,0],.465,.139,.194,12)
   for(let i=0;i<8;i++){
     const x=.027+i*.1,z=-.63-.227*Math.sin(i*.318)
     feather(h,i%2?dark:tip,[x,-.012,-.035],[x+.139,-.09,z],.114,xAxis,.05)
     feather(h,i%3?brown:dark,[x,.015,.065],[x+.149,.04,z*.79],.107,xAxis,.064)
     feather(h,i%2?light:brown,[x,.036,.103],[x+.11,.088,z*.53],.102,xAxis,.064)
     feather(h,i%3?brown:light,[x,-.044,.066],[x+.126,-.105,z*.54],.106,xAxis,.05)
   }
 }
}

export function gryphon(index,material){
 const colors=plumage[index]
 const root=new T.Group(),torso=part('Body',material,h=>body(h,colors))
 torso.position.y=.61
 root.add(torso)
 torso.geometry.translate(0,-.61,0)
 function joint(name,at,draw){
   const mesh=part(name,material,draw)
   mesh.position.set(...at)
   torso.add(mesh)
   return mesh
 }
 const face=joint('Head',[0,.505,.446],h=>head(h,colors))
 const tail=joint('Tail',[0,.068,-.559],h=>{
   h.path(colors[4],[[0,0,0],[0,-.079,-.2],[0,-.262,-.426],[.061,-.286,-.592],[.13,-.22,-.683]],.039)
   feather(h,colors[1],[.07,-.269,-.58],[.178,-.116,-.776],.085,[1,0,0],.078)
 })
 const arm=part('Coverts',material,h=>wing(h,colors,false))
 const hand=part('Primaries',material,h=>wing(h,colors,true))
 const talons=part('Talons',material,h=>leg(h,true,colors[4]))
 const haunches=part('Haunches',material,h=>leg(h,false,colors[4]))
 const sides=[1,-1].map(s=>{
   const side=new T.Group(),shoulder=new T.Group(),wrist=new T.Group()
   const coverts=arm.clone(),primaries=hand.clone()
   torso.add(side)
   side.scale.x=s
   const fore=talons.clone(),hind=haunches.clone()
   fore.position.set(.163,0,.318)
   hind.position.set(.163,0,-.383)
   side.add(shoulder,fore,hind)
   shoulder.position.set(.222,.226,.259)
   shoulder.add(coverts,wrist)
   wrist.position.x=.749
   wrist.add(primaries)
   return {s,fore,hind,shoulder,wrist,coverts,primaries}
 })
 return {root,torso,face,tail,sides}
}
