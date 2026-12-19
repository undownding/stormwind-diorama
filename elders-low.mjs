import {swept,tress} from './hair.mjs'
import {headPoses} from './visage.mjs'
import {ShapeUtils,Vector2} from 'three'
// Two carved stone elders, drawn in the workshop coordinate frame (+Z up).
// The independent local frames below keep the pupils blank and the brows clear
// when a beard, ear or hair lock meets a tilted face.
const sides=[-1,1], rad=Math.PI/180
const add=(p,v)=>p.map((x,i)=>x+v[i])
const sub=(p,v)=>p.map((x,i)=>x-v[i])
const mul=(p,k)=>p.map(x=>x*k)
const along=(a,b,t)=>add(a,mul(sub(b,a),t))
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const unit=v=>mul(v,1/(Math.hypot(...v)||1))

function carving(h){
 const {stone,light,shade,dark,gold,iron,rod,loft,ball,mesh,poly,box}=h

 // Tapering diamond sections give each fold an arris catching the light.
 function lock(m,sections,across=[1,0,0],depth=.64) {
   const V=[],F=[]
   for(let i=0;i<sections.length;i++){
     const p=sections[i].slice(0,3),w=sections[i][3]
     const v=unit(sub(sections[Math.min(i+1,sections.length-1)].slice(0,3),sections[Math.max(i-1,0)].slice(0,3)))
     const d=unit(cross(v,across)),u=unit(cross(d,v))
     for(const q of [u,mul(d,depth),mul(u,-1),mul(d,-depth)])V.push(add(p,mul(q,w)))
     const k=4*i
     if(i)for(let j=0;j<4;j++){
       const p=k+j,r=k+(j+1)%4
       F.push([p-4,r-4,r,p])
     }
   }
   const n=V.length
   F.push([3,2,1,0],[n-4,n-3,n-2,n-1])
   mesh(m,V,F)
 }

 function band(m,p,q,f,g,r,s=r,n=8){rod(m,along(p,q,f),along(p,q,g),r,s,n)}

 // Rotate cheek decorations in the same frame as the face.
 function head(pose,size,dwarf){
   size*=dwarf?1.11:1.045
   const {place,rotation}=h.face(pose,size,dwarf?'dwarf':'sage')
   const p=(u,v,w)=>place(u*size,v*size,w*size)
   const across=sub(place(1,0,0),pose.center)
   const strands=(m,rows,dep=.65)=>lock(m,rows.map(([x,y,z,r])=>[...p(x,y,z),r*size]),across,dep)
   for(const t of sides){
     ball(stone,p(t*.329,.006,-.037),size*.056,size*.096,size*.124,6,rotation)
     // Moustache parts beneath the nose; separated ends curl outwards.
     strands(light,[[.008*t,-.39,-.192,.034],[.106*t,-.391,-.23,.066],[.213*t,-.346,-.284,.08],[.313*t,-.315,-.308,.061],[.358*t,-.271,-.284,.013]],.84)
     strands(stone,[[.271*t,-.145,-.136,.067],[.297*t,-.225,-.315,.09],[.329*t,-.278,-.435,.042]],.63)
   }
   if(!dwarf)swept(h,p,'sage')
   return p
 }

 // Each hand has a continuous dorsal skin, four rounded ridges and an
 // uninterrupted palm. The end faces follow the curled profile back to the
 // wrist. Use a local frame that can follow a tool as well as a free hand.
 function handFrame(center,U,V,scale){
   const S=unit(cross(U,V))
   const p=(u,v,s)=>add(center,mul(add(add(mul(U,u),mul(V,v)),mul(S,s)),scale))
   // Rows pass over the metacarpals to the fingertips and back along the pads.
   // Each row holds a section centre, half breadth, lateral shift, groove
   // depth, and a reach weight for the shorter fourth and fifth digits.
   function fingers(rows,reach,cut=0){
     const vertices=[],faces=[],edges=[-1,-.578,-.081,.474,1],cols=[],outline=[[],[]]
     for(let i=0;i<4;i++){
       const start=edges[i],span=edges[i+1]-start
       cols.push([start,1],[start+.214*span,0],[start+.742*span,0])
     }
     cols.push([1,1])
     const n=cols.length,m=rows.length,id=(j,i)=>j*n+i
     for(let j=0;j<m;j++){
       const [x,y,breadth,shift,groove,flex]=rows[j]
       const [a,b]=rows[(j+m-1)%m],[c,d]=rows[(j+1)%m]
       const [ix,iy]=unit([b-d,c-a,0])
       for(const [s,edge] of cols){
         const bevel=Math.abs(s)===1?(cut?.067:.108):edge*groove*(1-cut*4*flex**4)
         const crown=Math.abs(s)**2*(1-.5*flex)*(cut?.047:.084)
         const [du,dv]=reach(s)
         const cleft=edge*cut*flex**5
         const u=x+ix*(bevel+crown)+du*flex,v=y+iy*(bevel+crown)+dv*flex+cleft
         if(Math.abs(s)===1)outline[s<0?0:1].push(new Vector2(u,v))
         vertices.push(p(u,v,s*breadth+shift))
       }
       const k=(j+1)%m
       for(let i=0;i<n-1;i++)faces.push([id(j,i),id(k,i),id(k,i+1),id(j,i+1)])
     }
     // The side of a clenched hand is concave around its tool.
     for(const [side,loop] of outline.entries())for(const f of ShapeUtils.triangulateShape(loop,[]))
       faces.push((side?f:f.reverse()).map(j=>id(j,side*(n-1))))
     mesh(stone,vertices,faces,.64)
   }
   // Broad thenar mound narrowing into two bent thumb joints and a pad.
   function thumb(rows){
     const pts=[],faces=[],n=8
     for(let j=0;j<rows.length;j++){
       const at=i=>p(...rows[i])
       const t=unit(sub(at(Math.min(j+1,rows.length-1)),at(Math.max(j-1,0))))
       const a=unit(cross(S,t)),b=cross(t,a)
       const [,,,r,w]=rows[j]
       for(let i=0;i<n;i++){
         const ang=2*Math.PI*(i+.5)/n
         pts.push(add(at(j),add(mul(a,r*Math.cos(ang)),mul(b,w*Math.sin(ang)))))
         const k=n*j+i,l=n*j+(i+1)%n
         if(j)faces.push([k-n,l-n,l,k])
       }
     }
     faces.push(Array.from({length:n},(_,i)=>n-i-1),Array.from({length:n},(_,i)=>pts.length-n+i))
     mesh(stone,pts,faces,.71)
   }
   return {fingers,thumb}
 }

 function grip(center,axis,r,hammer=false){
   const z=unit(axis),x=unit(cross([0,1,0],z)),y=cross(z,x)
   const {fingers,thumb}=handFrame(center,x,y,r)
   const turn=hammer?.283:.071
   fingers([
     [-.574,.617,.687,-.115,.002,0],[-.133,.905,.821,-.078,.006,0],
     [.474,.821,.917,-.036,.011,0],[.842,.498,.983,.013,.042,.08],
     [.905,.182,.992,.034,.082,.15],[.845,-.317,.995,.028,.096,.345],
     [.716,-.614,.977,.012,.112,.603],[.459,-.786,.968,-.034,.129,.859],
     [.078-turn,-.808,.958,-.069,.131,1],[-.058-turn,-.689,.945,-.106,.107,1],
     [-.104-turn,-.537,.918,-.118,.074,1],[.045-turn,-.401,.934,-.076,.08,.941],
     [.217,-.344,.953,-.049,.059,.533],[.294,-.223,.957,.009,.042,.317],
     [.316,-.071,.941,.027,.036,.197],[.298,.153,.906,.001,.023,.089],
     [.194,.273,.867,-.006,.008,0],[-.053,.292,.817,-.077,.002,0],
     [-.329,.143,.773,-.075,.001,0],[-.617,.114,.662,-.104,.001,0]
   ].reverse(),s=>[.213*s*s-.075*s,.177*s*s-.082*s])
   // The palm heel and thumb share one surface. Start at the wrist and
   // sweep the pad up to oppose the bent index and middle fingers.
   if(hammer)thumb([
     [-.426,.541,-.119,.539,.636],[-.54,.206,-.075,.536,.754],
     [-.564,-.239,-.047,.532,.754],[-.574,-.516,.034,.443,.664],
     [-.519,-.743,.216,.363,.502],[-.401,-.91,.356,.301,.346],
     [-.217,-.978,.433,.224,.255],[-.122,-.981,.454,.137,.16]
   ])
   else thumb([
     [-.397,.644,-.236,.492,.548],[-.468,.284,-.132,.532,.684],
     [-.54,-.103,.044,.506,.711],[-.603,-.368,.202,.432,.576],
     [-.526,-.594,.369,.34,.438],[-.292,-.738,.455,.259,.291],
     [-.078,-.767,.413,.143,.188]
   ])
 }
 return {head,lock,band,grip,handFrame}
}

// An open, folded collar. Each section goes from the lining at the neck
// over the roll and out to the tip, then back underneath the facing.
function turnedCollar({mesh,stone,light,shade,gold,iron}){
 const ca=Math.cos(-32*rad),sa=Math.sin(-32*rad)
 const local=(u,v,z)=>[-1.51+ca*u-sa*v,2.57+sa*u+ca*v,z+.143*u]
 // The front ends tuck into the stole. The ridge climbs behind the ears
 // and folds down towards the two points above the sleeves.
 const sections=[
   [[.56,-1.24,16.07],[.98,-1.59,16.34],[1.14,-1.86,15.97]],
   [[.76,-.92,16.19],[1.47,-1.35,16.93],[1.99,-1.84,16.21]],
   [[.91,-.51,16.47],[1.95,-.83,17.39],[2.74,-1.02,16.51]],
   [[.94,.08,16.69],[2.12,.04,17.72],[3.54,.12,16.23]],
   [[.85,.68,16.93],[1.91,.97,17.94],[2.74,1.56,16.82]],
   [[.48,1.01,17.01],[1.11,1.74,18.04],[1.53,2.22,17.16]],
   [[0,1.13,17.06],[0,1.97,18.08],[0,2.48,17.29]]
 ]
 for(const s of sides){
   const pts=[],faces=[],colors=[]
   for(const [i,row] of sections.entries()){
     const [root,ridge,edge]=row.map(([x,y,z])=>local(s*x,y,z))
     const lower=(p,d)=>add(p,[0,0,-d])
     const profile=[root,along(root,ridge,.14),along(root,ridge,.77),ridge,
       along(ridge,edge,.13),along(ridge,edge,.85),edge,lower(edge,.09),
       lower(ridge,.38),lower(root,.41)]
     const mats=[shade,light,gold,light,stone,gold,light,shade,iron,shade]
     const n=profile.length
     pts.push(...profile)
     if(!i){
       for(let j=1;j<n-1;j++){faces.push([0,j+1,j]);colors.push(shade)}
     }else for(let j=0;j<n;j++){
       const a=i*n+j,b=i*n+(j+1)%n
       faces.push([a-n,b-n,b,a]);colors.push(mats[j])
     }
   }
   mesh(colors,pts,s<0?faces.map(f=>f.reverse()):faces,.23)
   // Raised rays on the inside of the fan, seated in the sloping cloth.
   for(const i of [1,2,3,4]){
     const on=(j,k)=>{
       const [root,peak]=sections[j]
       const [x,y,z]=along(root,peak,k)
       return local(s*x,y,z)
     }
     const a=on(i,.18),b=on(i,.74),m=along(a,b,.59)
     const width=mul(unit(sub(on(i+1,.53),on(i-1,.53))),.108)
     const tip=add(m,[-.041*s,-.049,.078])
     mesh(gold,[a,sub(m,width),b,add(m,width),tip,add(m,[0,0,-.14])],
       [[0,1,4],[1,2,4],[2,3,4],[3,0,4],[1,0,5],[2,1,5],[3,2,5],[0,3,5]])
   }
 }
}

export function makeKhadgar(h){
 const {stone,light,shade,dark,gold,iron,rod,loft,ball,mesh,poly,box}=h
 const {head,lock,band,grip,handFrame}=carving(h)
 // Shape the under-robe, belt and pleated back on one set of sections.
 // Each row supplies the height, spine, two radii, twist and belt slope.
 const rows=[
   [0,-.01,2.84,3.72,3.62,-21,0],[.22,-.02,2.83,3.735,3.623,-21,0],
   [.81,-.03,2.81,3.537,3.411,-22,.012],[1.13,-.09,2.781,3.429,3.293,-22,.012],
   [2.32,-.34,2.599,3.064,3.016,-25,.023],[4.52,-.631,2.296,2.748,2.554,-27,.035],
   [6.84,-.932,2.042,2.331,2.124,-29,.047],[8.94,-1.231,1.792,1.814,1.764,-31,.09],
   [10.201,-1.349,1.722,1.586,1.485,-32,.153],[10.296,-1.352,1.724,1.717,1.604,-32,.153],
   [10.406,-1.36,1.731,1.724,1.617,-32,.153],[11.014,-1.381,1.776,1.693,1.583,-32,.153],
   [11.112,-1.383,1.788,1.694,1.59,-32,.153],[11.186,-1.389,1.813,1.561,1.465,-32,.153],
   [12.44,-1.426,1.93,1.774,1.539,-33,.116],[13.857,-1.419,2.148,1.938,1.627,-34,.084],
   [15.342,-1.427,2.418,2.103,1.601,-34,.105],[16.583,-1.482,2.543,1.309,1.17,-33,.126]
 ]
 function fabric(j,a,extra=0,lift=0){
   const [z,x,y,w,d,angle,slope]=rows[j],c=Math.cos(angle*rad),s=Math.sin(angle*rad)
   const fold=(j>=8&&j<=13?0:.047)*Math.cos(10*a+.151*z)
   const u=(w*(1+fold)+extra)*Math.sin(a),v=-(d*(1+fold)+extra)*Math.cos(a)
   return [x+c*u-s*v,y+s*u+c*v,z+slope*u+lift]
 }
 const V=[],F=[],M=[],n=30
 for(let j=0;j<rows.length;j++){
   for(let i=0;i<n;i++){
     V.push(fabric(j,2*Math.PI*i/n))
     const a=n*j+i,b=n*j+(i+1)%n
     if(j){
       F.push([a-n,b-n,b,a])
       const band=({1:shade,2:light,3:shade,9:shade,10:gold,11:light,12:gold,13:shade})[j]
       M.push(band||((i===0||i===n-1)&&j<9?shade:stone))
     }
   }
 }
 F.push(Array.from({length:n},(_,i)=>n-i-1),Array.from({length:n},(_,i)=>V.length-n+i))
 M.push(shade,stone)
 mesh(M,V,F,.7)
 // Turn back each lapel at the sash. The hem lifts at the sides to
 // reveal the pleats; gold piping follows the fold up to the collar.
 for(const s of sides){
   const pts=[],faces=[],colors=[]
   const line=[[3,.733,1.321],[4,.664,.96],[5,.621,.48],[6,.599,.19],
     [7,.566,0],[8,.537,0],[10,.526,0],[12,.52,0],[14,.47,0],[15,.415,0],[16,.379,0],[17,.364,0]]
   for(const [k,[j,a,lift]] of line.entries()){
     const hem=k<3?.32:.176
     const profile=[[0,-.105,0,shade],[0,hem,0,shade],[.096,hem+.051,0,light],
       [.154,hem+.046,0,gold],[.398,hem*.71,-.36*lift,stone],
       [.626,.132,-.74*lift,light],[.866,-.122,-lift,stone]]
     const n=profile.length
     for(const [i,[du,offset,rise,color]] of profile.entries()){
       pts.push(fabric(j,s*(a+du),offset,lift+rise))
       const l=k*n+i
       if(k&&i){
         const f=[l-n-1,l-n,l,l-1]
         faces.push(s>0?f:f.reverse())
         colors.push(k===1?shade:color)
       }
     }
   }
   // Return the cut edge into the cloth at both ends of the fold.
   for(const [a,b] of [[0,6],[pts.length-7,pts.length-1]]){
     for(let i=a+1;i<b;i++){
       const face=[a,i,i+1]
       faces.push((a===0)===(s>0)?face.reverse():face)
       colors.push(shade)
     }
   }
   mesh(colors,pts,faces,.38)
   const edge=j=>s*Math.asin(.41/rows[j][3])
   const seam=j=>fabric(j,edge(j),.024)
   h.path(gold,[1,2,3,4,5,6,7,8].map(seam),.062,6)
   for(const j of [3,4,5,6,7]){
     const p=fabric(j,0,.019),q=fabric(j+1,0,.019)
     const mid=along(p,q,.49)
     lock(gold,[[...p,.028],[...add(mid,[s*.224,-s*.129,0]),.087],[...q,.028]],[.85,-.53,0])
   }
 }
 ball(gold,along(fabric(10,0),fabric(11,0),.5),.302,.216,.364,8)
 // Tall neck and flared turned collar.
 rod(stone,[-1.287,2.318,15.451],[-1.512,2.612,17.779],1.128,.779,9)
 loft(stone,[[15.24,-1.356,2.427,2.123,1.606,-32],[15.91,-1.414,2.49,1.92,1.499,-32],
   [16.61,-1.499,2.554,1.326,1.315,-32],[16.91,-1.51,2.57,1.035,1.061,-32]],12)
 loft(stone,[[15.543,-1.341,2.829,1.746,1.35,-32],[16.462,-1.308,3.206,1.72,1.126,-32],
   [17.28,-1.167,3.245,1.262,.996,-32]],12)
 turnedCollar(h)
 // Empty sleeve and a relaxed, trailing open hand.
 const shoulder=[-2.714,3.867,14.994],elbow=[-3.102,5.514,11.944],wrist=[-4.435,6.13,9.342]
 ball(stone,shoulder,1.166,1.23,1.186,9)
 rod(stone,shoulder,elbow,1.154,.914,10)
 band(gold,shoulder,elbow,.294,.337,1.125,1.109,10)
 ball(stone,elbow,.978,1.032,.985,9)
 rod(stone,elbow,wrist,.926,1.338,10)
 band(shade,elbow,wrist,.784,1.011,1.278,1.378,10)
 band(gold,elbow,wrist,.803,.872,1.33,1.353,10)
 // The index hangs straighter than the more tightly bent little finger.
 const open=handFrame([-5.022,6.138,8.371],unit([.504,-.864,0]),[0,0,1],.986)
 open.fingers([
   [-.324,1.148,.566,-.171,0,0],[-.531,.789,.757,-.064,.005,0],
   [-.643,.251,.883,.021,.025,.152],[-.648,-.055,.91,.076,.052,.306],
   [-.542,-.465,.919,.107,.084,.543],[-.382,-.803,.941,.127,.109,.814],
   [-.199,-1.108,.956,.157,.121,.972],[-.093,-1.165,.941,.16,.126,1],
   [.077,-1.086,.919,.156,.097,.928],[.17,-.973,.895,.135,.08,.843],
   [.099,-.596,.891,.109,.071,.599],[.026,-.329,.883,.082,.066,.402],
   [.142,-.115,.87,.061,.047,.191],[.368,.225,.851,.008,.022,.068],
   [.487,.756,.773,-.085,.003,0],[.442,1.126,.613,-.217,0,0]
 ],s=>[-.288*s-.074*s*s,.223*s*s-.232*s],.096)
 open.thumb([
   [.073,.834,.437,.357,.358],[.22,.61,.701,.378,.311],
   [.313,.385,.918,.283,.248],[.372,.209,1.163,.249,.205],
   [.45,.104,1.361,.18,.16],[.46,.052,1.467,.082,.094]
 ])
 // The casting arm projects out of the plane of the robe.
 const a=[.012,1.633,15.321],b=[1.557,-1.301,15.424],hand=[3.43,-4.251,17.258]
 ball(stone,a,1.332,1.337,1.326,10)
 rod(stone,a,b,1.31,.983,10)
 band(gold,a,b,.352,.403,1.224,1.196,10)
 ball(stone,b,1.041,1.076,1.095,9)
 // A split silverwood staff carries a faceted four-sided stone.
 const butt=[-.431,-1.787,.049],shaft=[[.546,-2.436,4.371],[2.17,-3.476,11.65],hand,[4.692,-5.329,22.794],[5.312,-6.505,25.499]]
 // Fit the wrist to the back of the gripping hand. Fold the cuff away
 // from the staff on the inner side. The gold lip shares its edges with
 // both adjoining rings, so the opening carries no coincident end caps.
 {
   const wrist=unit(sub(hand,b)),pole=unit(sub(hand,shaft[1]))
   const side=unit(cross(wrist,pole)),up=cross(side,wrist)
   const s=Math.hypot(...cross(wrist,pole)),c=Math.sqrt(1-s*s)
   const pts=[],faces=[],colors=[],n=12
   function row(m,r,offset,depth){
     const j=pts.length
     for(let i=0;i<n;i++){
       const ang=i*2*Math.PI/n,u=offset+r*Math.cos(ang),v=r*Math.sin(ang)
       const edge=Math.min(-.814,(u*c-.462)/s)
       pts.push(add(add(hand,mul(wrist,depth(edge))),add(mul(up,u),mul(side,v))))
       const k=j+i,l=j+(i+1)%n
       if(j){faces.push([k-n,l-n,l,k]);colors.push(m)}
     }
   }
   row(stone,1.032,0,()=>-Math.hypot(...sub(hand,b)))
   row(stone,1.393,0,t=>t-.971)
   row(shade,1.429,0,t=>t-.929)
   row(shade,1.466,0,t=>t-.252)
   row(gold,1.498,0,t=>t-.223)
   row(gold,1.503,0,t=>t)
   row(shade,.657,.12,t=>t)
   row(stone,.634,.326,t=>t+.109)
   row(stone,.526,.571,()=>-.493)
   faces.push(Array.from({length:n},(_,i)=>n-1-i),Array.from({length:n},(_,i)=>pts.length-n+i))
   colors.push(stone,stone)
   mesh(colors,pts,faces,.38)
 }
 let prev=butt
 for(const [i,p] of shaft.entries()){
   rod(shade,prev,p,.273+i*.014,.295+i*.014,8)
   prev=p
 }
 band(gold,butt,shaft[0],.034,.138,.372,.317,8)
 band(gold,shaft[1],hand,.716,.76,.398,.383,8)
 band(gold,hand,shaft[3],.219,.275,.415,.419,8)
 band(gold,shaft[3],shaft[4],.141,.278,.429,.474,8)
 grip(along(hand,shaft[3],.031),sub(shaft[3],shaft[1]),1.005)
 loft(light,[[24.913,5.17,-6.346,.46,.434,21],[26.536,5.91,-7.03,1.419,1.484,21],
  [27.368,6.084,-7.119,1.168,1.158,21],[28.531,5.987,-7.312,.063,.069,21]],5)
 for(const t of sides)lock(gold,[[4.953,-5.973,24.377,.155],[5.294+.377*t,-6.498,25.186,.256],[5.906+1.19*t,-6.739,26.347,.192],[6.104+1.09*t,-6.781,27.007,.046]])
 // Deeply cut, windswept beard, divided into irregular pointed locks.
 const p=head(headPoses.Khadgar,2.864,false)
 loft(stone,[[8.687,-3.091,1.239,.098,.144],[11.202,-2.965,.508,.389,.563],
  [13.824,-2.836,.806,.727,.831],[15.071,-2.959,.856,.98,1.186,-27],[16.878,-1.92,1.52,.951,1.013,-11],[17.56,-1.53,1.82,.816,.676]],9)
 for(let j=-2;j<=2;j++){
   const u=j*.348
   lock(j%2?stone:light,[[...p(j*.097,-.307,-.299),.213],[-1.688+u,.951-.09*u,17.217,.325],[-2.57+u,.238-.401*u,16.031,.344],
    [-3.373+u,-.157-.432*u,14.624,.353],[-3.307+u*.759,-.013-.317*u,12.638,.247],
    [-3.094+u*.307,.342,10.834,.153],[-3.101+u*.118,1.324,8.602+Math.abs(j)*.646,.034]],[1,-.18,0],.94)
 }
}

export function makeKurdran(h){
 const {stone,light,shade,dark,gold,iron,rod,loft,ball,mesh,poly,box}=h
 const {head,lock,band,grip,handFrame}=carving(h)
 // Each turned piece is one surface, including its gilded rebates. Adjacent
 // bands share the same ring, so no overlapping collars or exposed end caps.
 function lathe(rows,n=12){
   let prev
   for(const [j,[m,profile]] of rows.entries()){
     const ring=Array.from({length:n},(_,i)=>profile(2*Math.PI*i/n))
     if(prev)mesh(m,[...prev,...ring],ring.map((_,i)=>[i,(i+1)%n,n+(i+1)%n,n+i]),.55)
     if(j===0||j===rows.length-1)mesh(m,ring,[ring.map((_,i)=>j?i:n-1-i)])
     prev=ring
   }
 }
 // Broad boots on opposite diagonals. The iron-edged soles both meet Z=0.
 for(const s of sides){
   const back=s>0,x=back?2.17:-4.84,y=back?2.498:.051,yaw=back?54:-62
   const c=Math.cos(yaw*rad),v=Math.sin(yaw*rad)
   const pt=(u,a,z)=>[x+c*u-v*a,y+v*u+c*a,z]
   const ankle=pt(0,.51,1.92),knee=back?[1.397,1.786,3.28]:[-3.836,-.15,3.447]
   const hip=back?[.448,1.023,5.234]:[-2.672,.112,5.331]
   const boot=(m,z,a,w,d)=>[m,t=>pt(w*Math.sin(t),a-d*Math.cos(t),z)]
   const axis=([u,a,z],r,Y)=>[u+r*Math.cos(Y*rad),a+r*Math.sin(Y*rad),z]
   const aim=back?36:-41
   const q=(t,p,w,d,Y,tilt=0)=>{
     const r=w*Math.sin(t),a=-d*Math.cos(t)
     const point=axis(axis(p,r,Y),a,Y+90)
     point[2]+=tilt*s*r
     return point
   }
   const cuff=(m,z,r)=>[m,t=>q(t,along(ankle,knee,(z-ankle[2])/(knee[2]-ankle[2])),r,r*1.047,aim,.144)]
   const leg=(m,u,r,d)=>[m,t=>q(t,along(knee,hip,u),r,d,aim,.09*(1-u))]
   lathe([
     boot(iron,0,-.084,1.657,2.638),boot(shade,.17,-.084,1.673,2.661),
     boot(iron,.279,-.071,1.636,2.61),boot(stone,.976,-.115,1.585,2.48),
     boot(light,1.154,-.094,1.494,2.327),boot(stone,1.523,.262,1.367,1.79),
     boot(stone,1.92,.51,1.225,1.393),cuff(shade,2.074,1.311),
     cuff(iron,2.165,1.512),cuff(gold,2.337,1.581),cuff(light,2.662,1.623),
     cuff(stone,2.786,1.571),cuff(shade,2.901,1.472),cuff(iron,3.03,1.433),
     leg(shade,0,1.46,1.433),leg(shade,.284,1.487,1.45),
     leg(stone,.49,1.497,1.531),leg(stone,.76,1.418,1.51),leg(stone,1,1.355,1.397)
   ])
   // The poleyn is a convex shield over the flexed joint, ending above
   // the boot. The skirted rim follows the curvature of the thigh.
   const cap=(u,d,z)=>add(axis(axis(knee,u,aim),-d,aim+90),[0,0,z+s*.091*u])
   const perimeter=[[0,1.506,-.546],[.953,1.243,-.376],[1.284,.849,.329],
     [.823,1.418,.695],[0,1.552,.899],[-.823,1.418,.695],[-1.284,.849,.329],[-.953,1.243,-.376]]
   const rim=perimeter.map(p=>cap(...p)),hub=cap(0,1.948,.162)
   const inset=rim.map(p=>along(p,hub,.195))
   const sides8=Array.from({length:8},(_,i)=>[i,(i+1)%8,8+(i+1)%8,8+i])
   mesh(light,[...rim,...inset],sides8)
   mesh(stone,[...inset,hub],sides8.map(([a,b])=>[a,b,8]))
   mesh(shade,[...rim,...rim.map(p=>along(p,knee,.52))],sides8.map(f=>f.slice().reverse()))
   lock(gold,[[...cap(0,1.579,-.447),.028],[...cap(0,1.957,.171),.135],
     [...cap(0,1.623,.795),.042]],[Math.cos(aim*rad),Math.sin(aim*rad),0],.67)
 }
 // A long flared tunic drops between the bent knees. The weight shifts
 // from the rear foot to the belt and back toward the lowered shoulder.
 const ca=Math.cos(rad*23),sa=Math.sin(rad*23)
 const waist=(x,d,z)=>[-.706+ca*x+sa*d,.285+sa*x-ca*d,z-.132*x]
 const torso=(m,z,w,d,rise=0,turn=23,x=-.706,y=.285,slope=-.132)=>[m,t=>{
   const c=Math.cos(turn*rad),s=Math.sin(turn*rad),u=w*Math.sin(t),a=d*Math.cos(t)
   return [x+c*u+s*a,y+s*u-c*a,z+rise*Math.sin(t)**2+slope*u]
 }]
 const coat=[
   torso(iron,3.054,2.791,1.98,.944),torso(shade,3.164,3.351,2.185,.978),
   torso(light,3.313,3.424,2.24,.945),torso(stone,3.914,3.361,2.285,.864),
   torso(gold,4.02,3.333,2.304,.846),torso(stone,4.149,3.287,2.289,.814),
   torso(stone,5.21,2.986,2.19,.351),torso(stone,5.935,2.525,1.985,.187),
   torso(shade,6.491,2.091,1.824,.073),torso(iron,6.541,2.212,1.942),
   torso(light,6.684,2.32,2.029),torso(stone,7.337,2.287,2.076),
   torso(light,7.966,2.339,2.077),torso(iron,8.069,2.127,1.926),
   torso(gold,8.19,2.156,1.95,0,18,-.756,.322,-.051),
   torso(stone,8.684,2.245,1.987,0,12,-.858,.436,.039),
   torso(stone,9.35,2.486,2.071,0,5,-1.103,.619,.156),
   torso(stone,10.263,2.674,1.974,0,-6,-1.348,.804,.307),
   torso(stone,11.112,2.363,1.711,0,-9,-1.471,.923,.341),
   torso(stone,11.778,1.364,1.203,0,-9,-1.558,1.09,.196)
 ]
 lathe(coat,20)
 // Shallow stepped sunburst above the hem and a hammer seal on the belt.
 const badge=(m,pts,d,thick)=>poly(m,pts,thick,waist(0,d,7.16),[0,0,23])
 const boss=(m,d,r)=>[m,t=>waist(r*Math.sin(t),d,7.16-r*Math.cos(t))]
 lathe([boss(iron,1.747,1.149),boss(stone,2.133,1.285),boss(light,2.443,1.232),
   boss(light,2.585,1.092),boss(iron,2.551,.988),boss(shade,2.65,.952),boss(stone,2.713,.52)],16)
 badge(iron,[[-.159,.121],[-.161,-.677],[0,-.829],[.161,-.677],[.159,.121]],2.698,.153)
 badge(gold,[[-.095,.41],[-.1,-.656],[0,-.762],[.1,-.656],[.095,.41]],2.759,.101)
 badge(gold,[[-.74,.43],[-.65,.614],[.65,.614],[.74,.43],[.717,.028],[-.717,.028]],2.731,.216)
 // Keep the inlays attached to the actual facets as the coat twists.
 const onCoat=(j,i)=>{
   const point=k=>coat[j][1](k*Math.PI/10)
   return along(point(Math.floor(i)),point(Math.ceil(i)),i-Math.floor(i))
 }
 for(const s of sides){
   for(const i of [0,1,2]){
     const t=s*(i+.5)
     lock(gold,[[...onCoat(2,t*.38),.068],[...onCoat(4,t*.64),.187],
       [...onCoat(5,t*.75),.144],[...onCoat(6,t),.033]],[ca,sa,0],.72)
   }
   const seam=[[14,.84],[15,1.63],[15,2.26],[16,1.97],[16,2.62],[17,2.19],[18,2.063]]
   h.path(gold,seam.map(([j,i])=>onCoat(j,i*s)),.089,6)
 }
 // Massive rear arm, with a taut forearm and clenched fist.
 const shoulder=[-3.31,1.129,9.879],elbow=[-5.164,1.826,7.963],fist=[-7.166,-.265,8.899]
 ball(stone,shoulder,1.489,1.472,1.423,9)
 rod(stone,shoulder,elbow,1.353,1.147,9)
 ball(stone,elbow,1.285,1.355,1.312,8)
 rod(stone,elbow,fist,1.311,.977,9)
 band(shade,elbow,fist,.293,.704,1.521,1.321,9)
 band(gold,elbow,fist,.671,.731,1.373,1.359,9)
 lock(light,[[-3.644,-.032,10.629,.218],[-4.256,-.119,9.557,.597],[-5.269,.058,8.988,.55],[-5.772,.276,8.761,.201]],[0,.38,1])
 // The free fist turns the knuckles upward at the index side. The
 // fingertips tuck back into the palm under the opposing thumb.
 const curled=handFrame(fist,unit([.434,0,.901]),[0,1,0],1.262)
 curled.fingers([
   [-.549,.679,.689,-.221,0,0],[-.867,.264,.852,-.149,.006,0],
   [-.932,-.293,.954,-.074,.032,.013],[-.876,-.615,.996,-.028,.059,.082],
   [-.639,-.833,1.027,.019,.086,.237],[-.193,-1.011,1.023,.047,.097,.41],
   [.219,-1.073,1.021,.062,.102,.597],[.524,-.941,1.023,.044,.117,.786],
   [.676,-.691,1.006,.016,.134,.957],[.673,-.383,.978,-.027,.106,1],
   [.547,-.07,.952,-.049,.089,1],[.322,-.028,.956,-.065,.064,.931],
   [.067,-.119,.97,-.068,.054,.751],[-.091,-.245,.961,-.06,.027,.491],
   [-.274,-.301,.935,-.073,.014,.331],[-.104,.006,.891,-.094,.009,.153],
   [.132,.201,.805,-.123,.006,0],[.573,.627,.738,-.216,.001,0]
 ],s=>[.045*s-.121*s*s,.217*s*s-.114*s])
 curled.thumb([
   [.16,.569,.116,.517,.624],[.281,.224,.278,.56,.689],
   [.35,-.075,.366,.451,.673],[.231,-.306,.37,.324,.581],
   [.041,-.461,.333,.312,.46]
 ])
 curled.thumb([
   [.193,.467,.238,.49,.572],[.435,.231,.502,.463,.47],
   [.67,-.061,.634,.368,.358],[.824,-.365,.532,.321,.306],
   [.812,-.648,.326,.255,.292],[.729,-.79,.121,.197,.241],
   [.676,-.848,.037,.106,.154]
 ])
 // Hammer arm rises towards the viewer. The upper arm joins the deltoid
 // beneath the overlapping vambrace, with the wrist square to the grip.
 const a=[.734,.724,11.115],b=[2.959,.022,13.519],hand=[4.953,-2.102,16.134]
 ball(stone,a,1.401,1.559,1.534,8)
 rod(stone,a,b,1.311,1.253,9)
 ball(stone,b,1.247,1.418,1.356,8)
 rod(stone,b,hand,1.355,.953,9)
 lock(light,[[.326,-.564,11.234,.29],[1.855,-.976,12.734,.626],[2.841,-.988,13.639,.419],[3.279,-1.443,13.871,.092]],[1,.44,-.72])
 band(shade,b,hand,.245,.759,1.61,1.268,9)
 band(light,b,hand,.192,.337,1.631,1.691,9)
 band(gold,b,hand,.673,.749,1.403,1.361,9)
 // Carved, chamfered warhammer with stepped striking faces, a chased
 // central strap and a recessed diamond on each cheek.
 const yaw=-27,tilt=-5.4,mid=[3.613,-1.886,18.681]
 const u=[Math.cos(yaw*rad),0,-Math.sin(yaw*rad)]
 const v=[Math.sin(yaw*rad)*Math.sin(tilt*rad),Math.cos(tilt*rad),Math.cos(yaw*rad)*Math.sin(tilt*rad)]
 const axis=unit(cross(u,v))
 const hp=(x,y,z)=>add(mid,add(add(mul(u,x),mul(v,y)),mul(axis,z)))
 const shaft=hp(0,0,-9.058)
 rod(shade,shaft,mid,.369,.396,8)
 rod(shade,shaft,hp(0,0,-8.629),.537,.492,8)
 rod(gold,hp(0,0,-8.681),hp(0,0,-8.483),.464,.457,8)
 rod(shade,hp(0,0,-4.913),hp(0,0,-1.419),.45,.486,8)
 for(let z of [-4.917,-1.544])rod(gold,hp(0,0,z-.132),hp(0,0,z+.124),.494,.509,8)
 grip(hp(0,0,-3.011),axis,1.394,true)
 const section=(x,r,t,cut)=>[[-r+cut,-t],[r-cut,-t],[r,-t+cut],[r,t-cut],[r-cut,t],[-r+cut,t],[-r,t-cut],[-r,-t+cut]].map(([y,z])=>hp(x,y,z))
 function hammerSegment(m,x1,x2,r1,r2,t1,t2){
   const V=[...section(x1,r1,t1,.234),...section(x2,r2,t2,.234)],F=[]
   for(let j=0;j<8;j++)F.push([j,(j+1)%8,(j+1)%8+8,j+8])
   F.push([7,6,5,4,3,2,1,0],[8,9,10,11,12,13,14,15])
   mesh(m,V,F)
 }
 hammerSegment(stone,-2.02,2.02,1.147,1.147,1.332,1.332)
 hammerSegment(shade,-.599,.599,1.215,1.215,1.393,1.393)
 for(const t of sides){
   const seg=(m,a,b,r,q,w,z)=>t>0?hammerSegment(m,a,b,r,q,w,z):hammerSegment(m,-b,-a,q,r,z,w)
   seg(light,1.836,2.186,1.193,1.324,1.413,1.537)
   seg(stone,2.18,2.397,1.327,1.184,1.541,1.402)
   seg(gold,.478,.6,1.246,1.246,1.449,1.449)
   for(const s of sides){
     const diamond=(r,y,m)=>mesh(m,[hp(-r,y,0),hp(0,y,r*1.34),hp(r,y,0),hp(0,y,-r*1.34),hp(0,y+s*.103,0)],[[0,1,4],[1,2,4],[2,3,4],[3,0,4]].map(f=>s<0?f.reverse():f))
     if(t===1)diamond(.573,s*1.228,gold)
     for(const j of sides)ball(shade,hp(t*1.196,s*1.134,j*.768),.154,.121,.151,5)
   }
 }

 // The beard is carried over the breast, while a tied queue streams
 // behind the shoulder toward the trailing fist.
 rod(stone,[-1.449,1.13,11.364],[-1.656,1.24,12.989],1.063,.908,9)
 const p=head(headPoses.Kurdran,3.003,true)
 loft(stone,[[8.291,-1.058,-2.152,.116,.191],[9.923,-1.433,-1.608,1.263,.903],
   [11.011,-1.61,-.936,1.767,1.101,-8],[12.024,-1.49,-.053,1.413,1.057,4],
   [12.64,-1.46,.322,1.15,.909,8]],9)
 for(let i=-2;i<=2;i++){
   const x=i*.582
   lock(i%2?stone:light,[[...p(i*.101,-.298,-.305),.273],[-1.51+x*.904,-1.061+.09*x,11.563,.445],
     [-1.64+x*1.087,-1.834-.082*x,10.951,.427],[-1.483+x*.678,-2.353-.105*x,9.802,.328],
     [-1.114+x*.186,-2.402+.067*x,8.307+Math.abs(i)*.464,.044]],[1,0,0],.87)
 }
 for(let t of sides){
   lock(light,[[...p(t*.209,-.268,-.226),.138],[-1.49+t*1.054,-.946+.144*t,12.266,.311],
     [-1.52+t*1.387,-1.406+.103*t,11.493,.342],[-1.571+t*1.515,-1.523-t*.094,11.115,.241],
     [-1.38+t*1.296,-1.656-t*.157,10.749,.039]],[1,0,0],.82)
 }
 // The gathered roots and free hair turn in one continuous curve. The
 // outer locks finish at different heights along the trailing shoulder.
 tress(h,[[-1.803,1.827,13.239,1.112,1.007],[-1.998,2.481,13.312,.93,.847],
   [-2.113,3.194,13.247,.591,.542],[-2.244,3.81,13.175,.492,.451],
   [-2.365,4.597,12.805,.888,.721],[-2.772,5.141,11.532,.984,.681],
   [-3.498,5.313,9.927,.921,.621],[-5.138,4.911,7.712,.761,.522],
   [-6.813,4.128,6.134,.512,.305],[-7.962,3.856,5.337,.055,.037]],.2,32)
 rod(gold,[-2.088,3.171,13.218],[-2.24,3.88,13.175],.742,.655,14)
}
