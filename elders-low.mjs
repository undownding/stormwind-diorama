import {swept,tress} from './hair.mjs'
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
 function head(center,size,yaw,pitch,dwarf){
   size*=dwarf?1.11:1.045
   h.face(center,size,yaw,pitch,dwarf?'dwarf':'sage')
   const s=Math.sin(rad*yaw),c=Math.cos(rad*yaw),st=Math.sin(rad*pitch),ct=Math.cos(rad*pitch)
   function p(u,v,w){
     const f=v*ct+w*st
     return add(center,mul([c*u-s*f,s*u+c*f,w*ct-v*st],size))
   }
   const strands=(m,rows,dep=.65)=>lock(m,rows.map(([x,y,z,r])=>[...p(x,y,z),r*size]),[c,s,0],dep)
   for(const t of sides){
     ball(stone,p(t*.329,.006,-.037),size*.056,size*.096,size*.124,6,[-pitch,0,yaw])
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

export function makeKhadgar(h){
 const {stone,light,shade,dark,gold,iron,rod,loft,ball,mesh,poly,box}=h
 const {head,lock,band,grip,handFrame}=carving(h)
 // Staggered hem, back-swept pleats and a forward step under the gown.
 const rows=[
   [0,.02,3.21,4.37,4.24], [.42,-.06,3.11,4.24,4.25],
   [1.17,-.21,3.09,4.03,4.11],[3.64,-.52,2.53,3.71,3.5],
   [6.51,-.87,2.02,3.03,2.73],[9.8,-1.29,1.76,2.349,2.19],
   [11.14,-1.435,1.79,2.13,1.932],[13.61,-1.335,2.04,2.619,2.221],
   [15.85,-1.154,2.45,2.64,2.03],[16.82,-1.177,2.56,1.56,1.432]
 ]
 const N=20,V=[],F=[]
 for(let j=0;j<rows.length;j++){
   let [z,cx,cy,rx,ry]=rows[j]
   for(let i=0;i<N;i++){
     const a=i*2*Math.PI/N-.477+.117*Math.sin(.31*z)
     const k=(i%2?.904:1.014)+.038*Math.cos(3*a+z*.34)
     const f= j===0?0:.163*Math.sin(a*2+j*.23)
     V.push([cx+rx*k*Math.cos(a),cy+ry*k*Math.sin(a),z+f])
     if(j){
       const p=j*N+i,q=j*N+(i+1)%N
       F.push([p-N,q-N,q,p])
     }
   }
 }
 const top=V.length-N
 F.push(Array.from({length:N},(_,i)=>N-1-i),Array.from({length:N},(_,i)=>top+i))
 mesh(stone,V,F)
 // A mantle over the back with distinct ridges, carried by the breeze.
 loft(shade,[[.019,.04,5.178,3.391,2.141,-13],[1.43,.013,5.213,3.324,2.103,-14],
   [4.26,-.209,4.373,3.174,1.945,-13],[9.77,-.735,3.872,2.274,1.438,-16],
   [15.341,-1.423,3.631,2.774,1.628,-26],[16.72,-1.472,3.29,2.137,1.217,-27]],10)
 for(let i=-2;i<=2;i++){
   const a=i*.483+.221,dx=Math.sin(a),dy=Math.cos(a)
   lock(i%2?stone:light,[[dx*3.79,4.767+dy*2.358,.07,.117],
    [dx*3.349,4.461+dy*2.462,1.372,.399],[-.37+dx*3.17,3.593+dy*2.385,5.12,.367],
    [-1.022+dx*2.512,3.21+dy*2.059,10.76,.22],[-1.729+dx*2.341,3.253+dy*1.621,15.992,.072]],[dy,-dx,0])
 }
 // A vertical stole follows the twist of the waist.
 for(let i=-1;i<=1;i++){
   const k=i*.349
   lock(i===0?light:shade,[[-2.978+1.623*k,.292-1.06*k,.06,.226],
     [-2.974+1.898*k,.274-1.1*k,1.56,.432],[-2.427+1.637*k,-.022-.887*k,5.181,.449],
     [-2.059+1.362*k,.065-.717*k,9.669,.357],[-2.103+1.289*k,.338-.591*k,11.6,.228]],[.887,-.46,0])
 }
 loft(shade,[[10.515,-1.368,1.769,2.333,2.07,-26],[11.227,-1.394,1.776,2.27,2.012,-26]],10)
 loft(gold,[[10.943,-1.394,1.785,2.291,2.061,-26],[11.071,-1.394,1.785,2.313,2.052,-26]],10)
 ball(gold,[-2.344,-.014,10.883],.379,.212,.412,6)
 // Tall neck and flared turned collar.
 rod(stone,[-1.287,2.318,15.451],[-1.512,2.612,17.779],1.128,.779,9)
 loft(shade,[[15.227,-1.476,2.602,2.442,2.03,-26],[16.74,-1.532,2.861,2.913,2.145,-26],[17.54,-1.423,3.576,2.675,1.49,-26]],10)
 loft(light,[[17.43,-1.423,3.54,2.714,1.535,-26],[17.63,-1.404,3.6,2.736,1.515,-26]],10)
 loft(shade,[[15.68,-1.506,2.085,3.042,2.441,-26],[16.13,-1.563,2.125,3.436,2.362,-26],[17.069,-1.362,2.38,1.996,1.217,-26]],10)
 // Empty sleeve and a relaxed, trailing open hand.
 const shoulder=[-2.714,3.972,15.336],elbow=[-2.788,5.831,11.944],wrist=[-4.435,6.13,9.342]
 rod(stone,shoulder,elbow,1.312,1.043,9)
 ball(stone,elbow,1.067,1.153,1.082,7)
 rod(stone,elbow,wrist,1.183,1.393,9)
 band(shade,elbow,wrist,.766,1.009,1.399,1.484,9)
 band(gold,elbow,wrist,.791,.846,1.451,1.475,9)
 lock(light,[[-3.497,3.641,15.411,.294],[-3.816,5.233,12.405,.434],[-4.73,5.039,10.347,.326],[-4.921,4.824,9.74,.059]],[0,1,0])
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
 const a=[.012,1.633,15.498],b=[1.557,-1.301,14.836],hand=[3.43,-4.251,17.258]
 rod(stone,a,b,1.546,1.052,9)
 ball(stone,b,1.229,1.295,1.242,8)
 lock(light,[[-.057,.795,14.372,.147],[.76,-1.317,14.04,.43],[1.735,-2.667,14.913,.47],[1.806,-3.697,15.641,.161]],[.68,.37,.45])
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
   row(stone,1.196,0,()=>-Math.hypot(...sub(hand,b)))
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
 const p=head([-1.509,2.57,18.156],2.864,-27,12,false)
 loft(stone,[[8.687,-3.091,1.239,.098,.144],[11.202,-2.965,.508,.389,.563],
  [13.824,-2.836,.806,.727,.831],[15.071,-2.959,.856,.98,1.186,-27],[16.878,-2.221,1.562,.951,1.013,-27],[17.321,-1.991,1.791,.816,.676,-27]],9)
 for(let j=-2;j<=2;j++){
   const u=j*.348
   lock(j%2?stone:light,[[...p(j*.097,-.307,-.299),.213],[-2.933+u,.238-.401*u,16.031,.344],
    [-3.373+u,-.157-.432*u,14.624,.353],[-3.307+u*.759,-.013-.317*u,12.638,.247],
    [-3.094+u*.307,.342,10.834,.153],[-3.101+u*.118,1.324,8.602+Math.abs(j)*.646,.034]],[.881,-.454,0],.94)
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
   const back=s>0,x=back?1.929:-4.559,y=back?2.498:.051,yaw=back?29:-42
   const c=Math.cos(yaw*rad),v=Math.sin(yaw*rad)
   const pt=(u,a,z)=>[x+c*u-v*a,y+v*u+c*a,z]
   const ankle=pt(0,.56,2.12),knee=back?[1.19,1.718,4.34]:[-3.585,-.284,4.187]
   const hip=back?[.448,1.023,6.761]:[-2.672,.112,6.761]
   const boot=(m,z,a,w,d)=>[m,t=>pt(w*Math.sin(t),a-d*Math.cos(t),z)]
   const axis=([u,a,z],r,Y)=>[u+r*Math.cos(Y*rad),a+r*Math.sin(Y*rad),z]
   const aim=back?18:-28
   const q=(t,p,w,d,Y,tilt=0)=>{
     const r=w*Math.sin(t),a=-d*Math.cos(t)
     const point=axis(axis(p,r,Y),a,Y+90)
     point[2]+=tilt*s*r
     return point
   }
   const cuff=(m,z,r)=>[m,t=>q(t,along(ankle,knee,(z-ankle[2])/(knee[2]-ankle[2])),r,r*1.047,aim,.144)]
   const leg=(m,u,r,d)=>[m,t=>q(t,along(knee,hip,u),r,d,aim,.09*(1-u))]
   lathe([
     boot(iron,0,-.084,1.647,2.923),boot(shade,.218,-.084,1.668,2.943),
     boot(iron,.354,-.071,1.61,2.874),boot(stone,1.105,-.115,1.586,2.754),
     boot(light,1.352,-.094,1.495,2.609),boot(stone,1.693,.262,1.426,1.953),
     boot(stone,2.12,.56,1.293,1.448),cuff(shade,2.705,1.336),
     cuff(iron,2.747,1.559),cuff(gold,2.896,1.647),cuff(light,3.314,1.686),
     cuff(stone,3.434,1.613),cuff(shade,3.468,1.241),cuff(iron,3.62,1.197),
     leg(shade,0,1.279,1.337),leg(shade,.284,1.296,1.395),
     leg(stone,.49,1.332,1.443),leg(stone,.76,1.283,1.364),leg(stone,1,1.113,1.256)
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
 // Short flared coat. Both raised hems clear the knees. The belly rounds
 // outward above the belt while the shoulders turn back toward the hammer.
 const ca=Math.cos(rad*17),sa=Math.sin(rad*17)
 const waist=(x,d,z)=>[-1.079+ca*x+sa*d,.505+sa*x-ca*d,z]
 const torso=(m,z,w,d,rise=0,turn=17,x=-1.079,y=.505)=>[m,t=>{
   const c=Math.cos(turn*rad),s=Math.sin(turn*rad),u=w*Math.sin(t),a=d*Math.cos(t)
   return [x+c*u+s*a,y+s*u-c*a,z+rise*Math.sin(t)**2]
 }]
 lathe([
   torso(shade,5.347,2.479,1.783,.437),torso(shade,5.497,3.618,2.169,.416),
   torso(gold,5.627,3.656,2.212,.403),torso(stone,6.481,3.18,2.263),
   torso(iron,6.52,3.234,2.485),torso(light,6.649,3.254,2.569),
   torso(shade,7.537,3.26,2.644),torso(light,7.717,3.219,2.608),
   torso(iron,7.78,2.943,2.317),torso(stone,8.392,3.109,2.447,0,11),
   torso(stone,9.487,3.124,2.455,0,3,-1.098,.585),
   torso(stone,10.713,3.023,2.247,0,-7,-1.127,.729),
   torso(stone,11.329,2.971,2.148,0,-11,-1.145,.719),
   torso(stone,12.279,1.781,1.436,0,-11,-1.263,.98)
 ],16)
 // A recessed round buckle with a hammered gilt rim and raised angular rune.
 const boss=(m,d,r)=>[m,t=>waist(r*Math.sin(t),d,7.091-r*Math.cos(t))]
 lathe([boss(iron,2.327,.997),boss(iron,2.668,1.043),boss(gold,2.846,.94),
   boss(gold,2.902,.802),boss(iron,2.874,.729),boss(stone,2.993,.594),boss(stone,3.074,.278)],12)
 for(const s of sides){
   lock(gold,[[...waist(0,3.006,7.691),.052],[...waist(s*.426,3.06,7.091),.105],
     [...waist(0,3.006,6.491),.052]],[ca,sa,0],.83)
   for(const i of [1,2,3,4]){
     const t=i*s*Math.PI/8,stud=d=>waist(3.236*Math.sin(t)+d*Math.sin(t),2.609*Math.cos(t)+d*Math.cos(t),7.083)
     rod(light,stud(-.06),stud(.099),.148,.101,6)
   }
 }
 // Massive rear arm, with a taut forearm and clenched fist.
 const shoulder=[-3.031,1.108,10.251],elbow=[-4.964,1.985,7.963],fist=[-7.166,-.265,8.899]
 ball(stone,shoulder,1.473,1.516,1.538,8)
 rod(stone,shoulder,elbow,1.343,1.164,9)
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
 rod(stone,[-1.202,1.13,11.553],[-1.656,1.24,12.989],1.454,1.083,9)
 const p=head([-1.621,1.229,13.001],3.003,-18,24,true)
 loft(stone,[[8.291,-1.058,-2.152,.116,.191],[9.923,-1.433,-1.608,1.263,.903],
   [11.011,-1.762,-.936,1.767,1.101,-18],[12.024,-1.802,-.053,1.413,1.057,-18],
   [12.563,-1.833,.322,1.15,.909,-18]],9)
 for(let i=-2;i<=2;i++){
   const x=i*.582
   lock(i%2?stone:light,[[...p(i*.101,-.298,-.305),.273],[-2.064+x*.904,-1.061-.271*x,11.563,.445],
     [-1.924+x*1.087,-1.834-.273*x,10.951,.427],[-1.483+x*.678,-2.353-.105*x,9.802,.328],
     [-1.114+x*.186,-2.402+.067*x,8.307+Math.abs(i)*.464,.044]],[.93,-.319,0],.87)
 }
 for(let t of sides){
   lock(light,[[...p(t*.209,-.268,-.226),.138],[-2.037+t*1.054,-1.213-.34*t,11.992,.311],
     [-1.831+t*1.387,-1.406-.426*t,11.493,.342],[-1.571+t*1.515,-1.523-t*.414,11.115,.241],
     [-1.38+t*1.296,-1.656-t*.357,10.749,.039]],[1,-.31,0],.82)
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
