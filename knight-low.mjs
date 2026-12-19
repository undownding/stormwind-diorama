import {swept,temples} from './hair.mjs'
import {headPoses} from './visage.mjs'
// Two free-standing limestone figures. All dimensions are in the sculptor's
// frame (Z vertical, -Y forward), before placement on the bridge piers.
const add=(p,v,k=1)=>p.map((x,i)=>x+k*v[i])
const axis=(a,b)=>add(b,a,-1)
const unit=v=>v.map(x=>x/Math.hypot(...v))
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const at=(a,b,t)=>add(a,axis(a,b),t)
const rad=Math.PI/180,sin=a=>Math.sin(rad*a),cos=a=>Math.cos(rad*a)
const both=[-1,1]

// Edges chiselled in relief need just one ring at each corner. Keep a
// consistent transverse axis while turning the line round a knuckle.
function relief(h,m,points,r,n=5){
  const pts=[],faces=[]
  const tangents=points.slice(1).map((p,i)=>unit(axis(points[i],p)))
  let up=Math.abs(tangents[0][2])>.8?[1,0,0]:[0,0,1]
  points.forEach((p,i)=>{
    const t=i===0?tangents[0]:i===tangents.length?tangents[i-1]:unit(add(tangents[i-1],tangents[i]))
    const side=unit(cross(up,t))
    up=cross(t,side)
    for(let j=0;j<n;j++){
      pts.push(add(add(p,side,r*cos(j*360/n)),up,r*sin(j*360/n)))
      const u=i*n+j,v=i*n+(j+1)%n
      if(i)faces.push([u-n,v-n,v,u])
    }
  })
  faces.push(Array.from({length:n},(_,i)=>n-1-i),Array.from({length:n},(_,i)=>pts.length-n+i))
  h.mesh(m,pts,faces)
}

// Ridged blades, bevelled wrist lames, and moulded cuffs share an arbitrary
// section sweep. The first axis is the wide face, the second the narrow edge.
function sweep(h,col,p,q,rows,n=8,right=[1,0,0],offset=0){
  const k=unit(axis(p,q)),v=unit(cross(k,right)),u=cross(v,k)
  const pts=[],faces=[]
  for(const [t,a,b=a] of rows){
    const ctr=at(p,q,t),start=pts.length
    for(let i=0;i<n;i++){
      const phi=offset+i*360/n
      pts.push(add(add(ctr,u,a*cos(phi)),v,b*sin(phi)))
      const j=start+i,l=start+(i+1)%n
      if(start)faces.push([j-n,l-n,l,j])
    }
  }
  faces.push(Array.from({length:n},(_,i)=>n-1-i),Array.from({length:n},(_,i)=>pts.length-n+i))
  h.mesh(col,pts,faces)
}

function head(h,veteran){
  const {face,rod,mesh,stone,shade}=h
  const pose=veteran?headPoses.Danath:headPoses.Turalyon
  const finish=h.region(pose.center,veteran?1.215:1.14,1.42)
  const {place:p}=face(pose,veteran?2.21:2.35,veteran?'veteran':'male')
  for(const d of both){
    const a=p(d*.699,-.018,-.19),b=p(d*.796,.047,.232)
    rod(stone,a,b,.104,.147,5)
    rod(shade,p(d*.777,-.094,-.09),p(d*.812,-.095,.124),.041,.061,5)
  }
  if(veteran){
    temples(h,(x,y,z)=>p(x*2.21,y*2.21,z*2.21))
    for(const d of both){
      rod(shade,p(.669*d,-.233,.121),p(.691*d,-.26,-.382),.122,.088,7)
      sweep(h,shade,p(.024*d,-.875,-.442),p(.54*d,-.697,-.636),[[0,.066],[.41,.127],[.78,.081],[1,.012]],5,[0,0,1])
      const pts=[p(d*.009,-.852,-.701),p(d*.439,-.768,-.587),p(d*.727,-.372,-.201),p(d*.572,-.464,-.815),p(d*.249,-.774,-1.223),p(d*.009,-.834,-1.133),p(d*.294,-.881,-.844),p(d*.114,-.131,-.81)]
      // Mirror the winding as well as the points for the occlusion bake.
      const beard=[[0,1,6],[1,2,3,6],[3,4,6],[4,5,6],[5,0,6],[7,4,3,2],[7,5,4],[7,0,5]]
      mesh(shade,pts,d<0?beard:beard.map(([a,...rest])=>[a,...rest.reverse()]))
      rod(stone,p(d*.284,-.872,-.726),p(d*.221,-.738,-1.139),.061,.013,5)
      rod(stone,p(d*.564,-.579,-.481),p(d*.411,-.731,-.939),.047,.012,5)
    }
    sweep(h,shade,p(0,-.801,-.717),p(0,-.803,-1.149),[[0,.084],[.23,.157],[.79,.113],[1,.016]],7)
  }else{
    swept(h,(x,y,z)=>p(x*2.35,y*2.35,z*2.35),'knight')
  }
  finish()
}

function boots(h,p,knee,hip,wide){
  const {loft,rod,mesh,shade,stone,light,dark,gold}=h
  const [x,y]=p,[u,v,z]=knee,side=Math.sign(x),a=side*(wide?46:39)
  const A=[x,y,1.79]
  const r=wide?1.32:1.273
  const foot=(H,front,w,d)=>[H,x+front*sin(a),y-front*cos(a),w,d,a]
  loft(shade,[foot(0,.643,r,2.34),foot(.247,.643,r+.042,2.346),foot(.349,.636,r,2.283)],9)
  loft(stone,[foot(.296,.646,r,2.312),foot(.776,.682,r*.984,2.251),foot(1.184,.61,r*.94,2.023),foot(1.511,.224,r*.847,1.553),foot(2.143,0,r*.807,1.144)],9)
  for(let i=0;i<(wide?1:2);i++){
    const f=wide?1.95:1.42+.516*i,z=wide?1.537:1.694-.178*i
    const atFront=(b,c)=>[x+f*sin(a)+b*cos(a),y-f*cos(a)+b*sin(a),z-c]
    h.path(light,[atFront(-.913,.79),atFront(-1.035,.617),atFront(-.662,.231),atFront(0,0),atFront(.662,.231),atFront(1.035,.617),atFront(.913,.79)],.071,5)
  }
  sweep(h,shade,knee,hip,[[0,1.181],[.459,1.399,1.356],[.79,1.521,1.431],[1,1.32]],8)
  if(wide){
    sweep(h,stone,A,knee,[[0,.974],[.228,1.007],[.57,1.181],[.932,1.26],[1,1.111]],8)
    sweep(h,shade,A,knee,[[.345,1.351],[.439,1.454],[.927,1.52],[1.026,1.342]],8)
    sweep(h,light,A,knee,[[.375,1.624,1.557],[.436,1.74,1.625],[.748,1.53,1.467],[.915,1.419,1.39]],8)
    sweep(h,stone,A,knee,[[.366,1.693,1.56],[.392,1.76,1.59],[.478,1.72,1.602]],8)
    rod(gold,[u+side*1.374,v+.052,z-.921],[u+side*1.49,v+.052,z-.921],.217,.217,6)
  }else{
    sweep(h,stone,A,knee,[[0,1.16,1.27],[.115,1.09,1.17],[.539,1.347,1.612],[.676,1.45,1.687],[.775,1.332,1.346],[1,.921,1.097]],9)
    sweep(h,light,A,knee,[[.653,1.498,1.717],[.702,1.569,1.766],[.779,1.208,1.421]],9)
    rod(shade,[x,y-1.058,1.939],[u,v-1.151,z-.682],.085,.123,5)
    const face=[[u,v-1.534,z+.319],[u-1.196,v-.773,z+.688],[u+1.196,v-.773,z+.688],[u+.993,v-.794,z-.599],[u,v-1.089,z-1.032],[u-.917,v-.754,z-.561],[u,v-1.122,z+1.076],[u,v+.314,z-.166]]
    mesh(light,face,[[0,2,6],[0,6,1],[0,1,5],[0,5,4],[0,4,3],[0,3,2],[7,1,6,2],[7,5,1],[7,4,5],[7,3,4],[7,2,3]])
    for(const t of both)rod(shade,[u+1.1*t,v-.749,z+.42],[u+1.182*t,v-.663,z-.461],.126,.092,5)
  }
}

// A rolled edge, a narrow reveal and the raised field share a set of
// nested contours. The field is also the datum for the chased ornament.
function plate(h,place,outline,rings){
  const middle=outline.reduce(([u,v],[x,y])=>[u+x/outline.length,v+y/outline.length],[0,0])
  const n=outline.length,pts=[],faces=[],mats=[]
  const put=(face,mat)=>{faces.push(face);mats.push(mat)}
  for(const [j,[k,d,m]] of rings.entries()){
    for(const [i,p] of outline.entries()){
      pts.push(place(...at(middle,p,k),d))
      const a=j*n+i,b=j*n+(i+1)%n
      if(j)put([a-n,b-n,b,a],m)
    }
  }
  for(const j of [0,rings.length-1]){
    const [,depth,m]=rings[j]
    const center=pts.push(place(...middle,depth))-1
    for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n
      put(j?[a,b,center]:[b,a,center],m)
    }
  }
  const area=pts.slice(0,n).reduce((s,[x,,z],i)=>s+x*pts[(i+1)%n][2]-z*pts[(i+1)%n][0],0)
  h.mesh(mats,pts,area<0?faces.map(f=>f.reverse()):faces,.18)
}

// A tapered V-section follows the same plane as its parent plate.
function chase(h,place,line,width=.085,metal=h.gold){
  const pts=[],faces=[]
  for(let i=0;i<line.length;i++){
    const [x,z,k=1]=line[i]
    const [a,b]=line[Math.max(i-1,0)],[c,d]=line[Math.min(i+1,line.length-1)]
    const length=Math.hypot(c-a,d-b),u=(b-d)*width*k/length,v=(c-a)*width*k/length
    pts.push(place(x+u,z+v,-.019),place(x,z,.052*k),place(x-u,z-v,-.019),place(x,z,-.067))
    if(i)for(let j=0;j<4;j++){
      const p=4*i+j,q=4*i+(j+1)%4
      faces.push([p-4,q-4,q,p])
    }
  }
  const n=pts.length
  faces.push([3,2,1,0],[n-4,n-3,n-2,n-1])
  h.mesh(metal,pts,faces,.12)
}

function breastplates(h,x,y,vet){
  const {stone,iron,shade,light,gold}=h
  // Danath turns towards the aisle with the helmet held against his right ribs.
  // Turalyon's centre seam leaves the pommel and the gripping thumb clear.
  const yaw=vet?10:0,ca=cos(yaw),sa=sin(yaw)
  const front=(u,z,d)=>[x+u*ca+d*sa,y+u*sa-d*ca,z]
  const rim=[[.89,-.72,shade],[.999,-.174,iron],[1,-.113,shade],[.923,.021,light],
             [.852,.021,stone],[.82,-.026,iron],[.781,0,gold],[.703,0,gold],[.686,0,stone]]
  const trim=[[.956,-.54,shade],[1,-.09,iron],[.904,.009,light],[.778,.009,gold],[.70,0,stone]]
  if(vet){
    // An arched fauld with two slim ribs rising into the paired breast guards.
    const arch=(u,z,d)=>front(u,z,2.138+.058*(z-11)-.094*u*u+d)
    plate(h,arch,[[-1.43,11.032],[-1.262,12.59],[-.946,13.174],[-.526,13.491],
      [0,13.591],[.526,13.491],[.946,13.174],[1.262,12.59],[1.43,11.032]],trim)
  }else{
    // Sweep the baldric in sections so that it wraps around the ribs.
    const pts=[],faces=[],colors=[]
    const border=[[-.34,-.26,shade],[-.34,0,iron],[-.277,.073,light],
      [-.205,.09,gold],[.205,.09,stone],[.277,.073,gold],[.34,0,light],[.34,-.26,iron]]
    const n=border.length
    for(let i=0;i<=12;i++){
      const a=-65+i*11
      for(const [j,[dz,dr,m]] of border.entries()){
        pts.push(front((2.289+dr)*sin(a),13.391-.633*sin(a)+dz,(2.146+dr)*cos(a)))
        const p=i*n+j,q=i*n+(j+1)%n
        if(i){faces.push([p-n,p,q,q-n]);colors.push(m)}
      }
    }
    faces.push(border.map((_,i)=>i),border.map((_,i)=>pts.length-1-i))
    colors.push(iron,iron)
    h.mesh(colors,pts,faces,.35)
  }
  for(const s of both){
    if(vet){
      const flank=(u,z,d)=>front(s*u,z,3.262-.792*u+d)
      plate(h,flank,[[1.097,14.196],[1.655,14.515],[2.431,11.994],
        [1.979,11.866],[1.423,13.462],[1.125,13.683]],trim)
      const face=(u,z,d)=>front(s*u,z,2.804-.254*u-.398*(z-14.275)+d)
      plate(h,face,[[.074,14.283],[1.28,14.012],[2.322,13.553],[2.514,14.682],
        [2.307,15.935],[1.311,16.252],[.727,16.253],[.089,15.72]],rim)
      // The crescents have a broad foot, then narrow at the gorget.
      chase(h,face,[[1.144,16.035,.25],[.866,15.761,.73],[.697,15.416,1],
        [.729,14.932,1.11],[.963,14.615,.93],[1.347,14.411,.13]],.142)
      chase(h,face,[[1.63,15.874,.23],[1.784,15.223,1],[1.741,14.72,1.1],
        [1.577,14.435,.18]],.11)
      const strap=(u,z,d)=>front(s*u,z,1.924-.274*u-.52*(z-16.069)+d)
      plate(h,strap,[[1.003,15.688],[1.821,15.397],[2.241,16.13],[1.196,16.698]],trim)
    }else{
      const face=(u,z,d)=>front(s*u,z,2.436-.159*u-.306*(z-14.32)+d)
      plate(h,face,[[.066,14.511],[1.177,14.306],[2.296,13.909],[2.748,15.111],
        [2.494,16.155],[1.249,16.604],[.086,15.753]],rim)
      // Paired inward volutes and a smaller leaf on the upper branch.
      chase(h,face,[[.409,15.233,.17],[.641,15.267,.99],[.733,15.06,1.14],
        [.582,14.873,.91],[.818,14.663,1.09],[1.313,14.598,.96],[1.702,14.693,.91],
        [1.874,14.997,1.12],[1.789,15.291,1.13],[1.534,15.374,.99],
        [1.335,15.191,.93],[1.405,14.966,.77],[1.569,15.016,.19]],.125)
      chase(h,face,[[1.891,15.207,.27],[2.108,15.417,.87],[1.966,15.673,1.03],
        [1.717,15.711,.89],[1.625,15.961,.22]],.089)
    }
  }
}

function cuirass(h,vet){
  const {loft,rod,poly,stone,shade,light,gold,iron}=h
  const y=vet?.49:.16,x=vet?-.063:-.388,b=vet?10.964:11.393
  loft(shade,[[b-1.759,x,y,1.549,1.408],[b-.893,x,y,2.419,1.822],[b+.233,x,y,2.05,1.516],[13.821,x,y,2.298,1.911],[15.462,x,y+.056,2.855,1.854],[16.37,x,y,1.527,1.21]],12)
  loft(stone,[[b-.238,x,y,2.13,1.843],[b+.684,x,y,2.112,1.946],[13.769,x,y-.045,2.259,2.077],[14.374,x,y,2.688,2.09],[15.074,x,y,2.429,1.844]],12)
  breastplates(h,x,y,vet)
  loft(shade,[[b-1.122,x,y-.104,2.684,2.163],[b-.274,x,y-.174,2.31,2.016],[b+.348,x,y,2.233,2.049]],10)
  loft(light,[[b-.86,x,y-.178,2.553,2.17],[b-.16,x,y-.174,2.365,2.156],[b+.201,x,y-.163,2.312,2.074]],10)
  const c=[x-.033,y-2.359,b-.355]
  if(vet){
    const buckle=(u,z,d)=>add(c,[u,-.215-d,z])
    plate(h,buckle,[[-.697,-.634],[.697,-.634],[.697,.634],[-.697,.634]],
      [[1,-.353,iron],[1,-.069,shade],[.903,0,light]])
    for(const s of both)chase(h,buckle,[[s*.441,.36],[s*.132,.36],[s*.34,0],[s*.273,-.41]],.087)
    chase(h,buckle,[[-.418,0],[.418,0]],.087)
  }else{
    poly(shade,[[-.617,.439],[-.576,-.406],[0,-.812],[.576,-.406],[.617,.439],[0,.564]],.413,c)
    poly(gold,[[-.394,.318],[-.312,-.277],[0,-.546],[.312,-.277],[.394,.318],[0,.354]],.114,add(c,[0,-.225,0]))
  }
  for(const t of both){
    const point=(u,v,z)=>[x+t*u,y+v,z]
    for(let j=0;j<3;j++){
      const a=(j+1)*32
      rod(gold,point(2.137*sin(a),-.181-1.937*cos(a),b-.377),point(2.506*sin(a),-.181-2.229*cos(a),b-.377),.077,.095,5)
    }
  }
  const hx=vet?-.426:-.256,hy=vet?.261:.183
  loft(stone,[[15.822,x,y,1.378,1.354],[16.468,hx,hy,1.099,1.137],[17.174,hx,hy,.893,.824],[17.715,hx,hy,.806,.73],[18.293,hx,hy,.657,.517]],10)
  loft(shade,[[15.948,x,y,1.469,1.564],[16.304,hx,hy,1.306,1.271],
    [16.49,hx,hy,1.187,1.136]],12)
  loft(vet?gold:light,[[16.416,hx,hy,1.239,1.226],[16.512,hx,hy,1.297,1.278],
    [16.73,hx,hy,1.245,1.212],[16.788,hx,hy,1.094,1.079]],12)
}

// One continuous shell, fuller at the neck and pitched down the upper arm.
function mantle(h,p,t,full){
  const {mesh,stone,shade,light,iron}=h
  const [x,y,z]=p
  const r=full?1:.757
  const rows=[[-1.02,.16,1.436,1.688,shade],[-.757,.249,1.81,2.069,iron],
    [-.634,.293,1.873,2.115,light],[-.401,.294,1.838,2.09,stone],
    [.398,.138,1.561,1.839,stone],[.869,-.165,1.108,1.291,light],
    [1.16,-.457,.679,.894,stone],[1.278,-.62,.291,.494,light]]
  const pts=[],faces=[],colors=[],n=12
  for(const [j,[h0,shift,w,d,m]] of rows.entries()){
    for(let i=0;i<n;i++){
      const u=shift+t*w*sin(i*360/n),v=-d*cos(i*360/n)
      pts.push([x+t*r*u,y+r*v,z+r*(h0-.391*u+.062*v)])
      const a=j*n+i,b=j*n+(i+1)%n
      if(j){faces.push([a-n,b-n,b,a]);colors.push(m)}
    }
  }
  faces.push(Array.from({length:n},(_,i)=>n-1-i),Array.from({length:n},(_,i)=>pts.length-n+i))
  colors.push(shade,light)
  mesh(colors,pts,faces,.39)
}

function arm(h,a,b,c,veteran){
  const {stone,shade,light,rod,gold}=h
  sweep(h,stone,a,b,[[0,.873],[.28,1.075],[.592,1.043],[.794,.862],[1,.713]],9)
  sweep(h,shade,b,c,[[-.144,.818],[0,.772],[.54,.751],[.937,.561],[1.092,.447]],8)
  sweep(h,stone,b,c,[[-.157,.938],[.064,1.137],[.245,1.084],[.561,.949],[.769,.739]],8)
  sweep(h,light,b,c,[[-.147,1.182],[-.095,1.221],[.031,1.139]],8)
  sweep(h,veteran?h.light:h.shade,b,c,[[.657,.892],[.693,.883],[.765,.83],[.797,.753]],8)
  sweep(h,gold,b,c,[[.76,.85],[.797,.796]],8)
  rod(light,at(b,c,.947),at(b,c,1.066),.591,.543,8)
  for(const s of both){
    rod(shade,add(at(b,c,.054),[s*.654,-.647,0]),add(at(b,c,.659),[s*.432,-.483,0]),.082,.063,5)
  }
}

function sword(h,grip,tip,end,span){
  const {rod,light,stone,shade,gold}=h
  const z=unit(axis(tip,end)),u=unit(cross([0,1,0],z)),v=cross(z,u)
  const q=(x,y,H)=>add(add(add(grip,u,x),v,y),z,H)
  sweep(h,light,grip,tip,[[0,.343,.128],[.078,.521,.134],[.183,.426,.148],[.897,.336,.108],[1,.018,.012]],4,u)
  for(const t of both){
    const root=add(at(grip,tip,.066),v,.119*t),point=add(at(grip,tip,.886),v,.109*t)
    rod(shade,root,point,.044,.018,5)
  }
  rod(shade,grip,end,.202,.145,8)
  for(let i=1;i<7;i++){
    rod(i===1||i===6?gold:stone,at(grip,end,i*.139),at(grip,end,i*.139+.04),.208,.201,7)
  }
  sweep(h,stone,grip,end,[[.839,.201],[.899,.431],[.961,.448],[1,.169]],7)
  sweep(h,gold,grip,end,[[.878,.382],[.908,.464]],7)
  for(const t of both){
    sweep(h,stone,q(0,0,0),q(span*t,0,-.204),[[0,.34,.22],[.473,.168,.142],[.816,.227,.159],[1,.108,.102]],5,z)
    rod(gold,q(t*span*.761,0,-.155),q(t*span*.811,0,-.165),.247,.239,6)
  }
  rod(gold,q(0,-.329,0),q(0,.332,0),.388,.388,4)
  for(const t of both)rod(light,q(0,t*.328,0),q(0,t*.397,0),.263,.149,4)
}

// Place the hilt and the fingers in the same frame, centred in the fist.
function relic(h){
  const {light,stone,shade,gold,iron,mesh,rod}=h
  const fist=[-.83,-3.084,13.86],z=unit([.394,.235,.889])
  const u=unit(cross([0,1,0],z)),v=cross(z,u)
  const grip=(x,y,t)=>add(add(add(fist,u,x),v,y),z,t)
  const offset=1.305,guard=grip(0,0,-offset),end=grip(0,0,2.69)
  const atBlade=(x,y,t)=>grip(x,y,t-offset)
  // The oblique break has a long splinter on the left and a shallower
  // second chip on the right. A recessed fuller ends at the break.
  const cuts=[[-.577,.012,3.45],[-.404,.109,3.08],[-.182,.148,2.83],[-.106,.101,2.98],
              [.106,.101,2.72],[.182,.148,2.66],[.404,.109,2.76],[.577,.012,2.638]]
  const point=(i,s,j)=>{
    const [x,y,len]=cuts[i],t=[.04,1.217,len-.048,len][j]
    return atBlade(x*(1.035-.008*t),s*y*(j===3?.66:1),-t)
  }
  for(let i=0;i<7;i++){
    for(const s of [-1,1]){
      const V=[0,1,2,3].flatMap(j=>[point(i,s,j),point(i+1,s,j)])
      const F=[[0,1,3,2],[2,3,5,4],[4,5,7,6]]
      mesh([i===3?iron:i===0||i===6?light:stone,i===3?iron:i===0||i===6?light:stone,light],V,s>0?F:F.map(f=>f.reverse()))
    }
    for(const j of [0,3]){
      const f=[point(i,1,j),point(i+1,1,j),point(i+1,-1,j),point(i,-1,j)]
      mesh(iron,f,[j===0?[3,2,1,0]:[0,1,2,3]])
    }
  }
  for(const i of [0,7]){
    const V=[0,1,2,3].flatMap(j=>[point(i,-1,j),point(i,1,j)])
    mesh(light,V,[[0,1,3,2],[2,3,5,4],[4,5,7,6]])
  }
  sweep(h,stone,guard,end,[[0,.395],[.103,.257],[.316,.245],[.712,.221],[.811,.22],[.844,.321]],9,u)
  for(let i=0;i<8;i++){
    const t=.148+i*.082
    sweep(h,i===0||i===7?gold:shade,guard,end,[[t,.275-i*.005],[t+.023,.269-i*.005]],9,u)
  }
  sweep(h,gold,guard,end,[[.79,.236],[.857,.422],[.93,.441],[.984,.22]],8,u)
  sweep(h,light,guard,end,[[.856,.428],[.897,.466],[.927,.452],[1.037,.051]],8,u)
  for(const s of both){
    const a=atBlade(s*.164,0,.03),b=atBlade(s*1.414,0,-.143)
    sweep(h,gold,a,b,[[0,.267,.238],[.422,.134,.166],[.875,.171,.207],[1,.082,.128]],6,z)
    sweep(h,light,a,b,[[.804,.175,.216],[.897,.207,.234],[1.04,.037,.09]],6,z)
  }
  rod(gold,atBlade(0,-.334,.025),atBlade(0,.3,.025),.377,.377,4)
  rod(light,atBlade(0,-.321,.025),atBlade(0,-.394,.025),.262,.184,4)
  return grip
}

// The joint planes turn with the finger. The broad axis stays aligned
// with the neighbouring fingers, including where the tips curl underneath.
function finger(h,positions,width,across,mat=h.stone){
  const pts=[],F=[],n=7
  positions.forEach(([p,k],i)=>{
    const t=unit(axis(positions[Math.max(i-1,0)][0],positions[Math.min(i+1,positions.length-1)][0]))
    const d=unit(cross(t,across)),a=cross(d,t)
    for(let j=0;j<n;j++){
      pts.push(add(add(p,a,k*width*cos(360*j/n)),d,k*width*1.07*sin(360*j/n)))
      const m=i*n+j,r=i*n+(j+1)%n
      if(i)F.push([m-n,r-n,r,m])
    }
  })
  F.push(Array.from({length:n},(_,i)=>n-1-i),Array.from({length:n},(_,i)=>pts.length-n+i))
  h.mesh(mat,pts,F,.79)
}

function swordHand(h){
  const q=relic(h)
  // Palm behind the fingers, tapering into a flared wrist cuff.
  const cuff=[-1.92,-2.14,13.57],wrist=[-1.608,-2.60,13.78]
  sweep(h,h.light,cuff,wrist,[[0,.796,.746],[.32,.877,.816],[.93,.894,.815],[1.1,.742,.689]],9)
  sweep(h,h.gold,cuff,wrist,[[.626,.909,.852],[.852,.934,.845]],9)
  const palm=q(-.559,-.105,0)
  sweep(h,h.stone,cuff,palm,[[0,.586,.531],[.537,.727,.544],[1,.805,.53],[1.185,.687,.445]],10,[0,0,1])
  const axisZ=unit(axis(q(0,0,0),q(0,0,1)))
  for(let j=0;j<4;j++){
    const t=.555-j*.365,r=[.229,.224,.211,.185][j]
    const to=(x,y,dt)=>q(x,y,t+dt)
    finger(h,[[to(-.677,-.183,j===3?.157:-.098),.93],[to(-.402,-.413,j===3?.046:-.071),1.096],
      [to(.024,-.449+j*.016,.045),1],[to(.346-j*.012,-.278,.069-j*.026),.94],
      [to(.414-j*.012,.047,.055-j*.034),.88],[to(.277,.293,.041-j*.031),.73],
      [to(.097,.339,.027-j*.025),.38]],r,axisZ)
  }
  finger(h,[[q(-.735,.233,.285),1.27],[q(-.454,.439,.584),1.21],
    [q(-.068,.46,.782),1.05],[q(.312,.318,.757),.933],[q(.51,.061,.521),.68]],.255,axisZ)
}

export function makeTuralyon(h){
  h={...h,path:relief.bind(null,h)}
  const {ball,rod,box,path,loft,gold,stone,light,shade,dark}=h
  boots(h,[-1.971,2.986,0],[-2.063,.988,6.612],[-1.761,.141,10.226],false)
  boots(h,[3.483,.873,0],[2.409,-.124,6.404],[.992,.236,10.257],false)
  cuirass(h,false)
  arm(h,[-3.06,.283,15.164],[-4.039,-.698,12.719],[-1.608,-2.60,13.78],false)
  arm(h,[2.404,.455,15.182],[3.714,1.363,12.25],[4.231,.956,9.163],false)
  mantle(h,[-3.273,.506,15.786],-1,true)
  mantle(h,[2.772,.522,15.748],1,true)
  head(h,false)
  swordHand(h)
  // Large bound volume clamped between breastplate and forearm. Its spine
  // angles away from the knee. The fore-edge carries two cast clasps.
  const phi=-22,theta=-6
  const q=(a,b,c)=>{
    const z=-a*sin(phi)+c*cos(phi)
    return [2.882+a*cos(phi)+c*sin(phi),.685+b*cos(theta)-z*sin(theta),10.275+b*sin(theta)+z*cos(theta)]
  }
  const book=(mat,a,b,c,w,d,h)=>box(mat,q(a,b,c),w,d,h,[theta,phi,0])
  book(stone,0,0,0,1.184,5.847,4.293)
  for(const t of both){
    book(shade,.667*t,0,0,.173,6.071,4.477)
    book(light,.755*t,-.012,0,.048,5.771,4.178)
    for(const u of both){
      book(gold,.771*t,u*2.696,1.932,.118,.532,.411)
      book(gold,.771*t,u*2.696,-1.932,.118,.532,.411)
    }
  }
  book(shade,0,2.923,0,1.41,.394,4.369)
  for(let j=-2;j<=2;j++)book(light,j*.194,-2.942,0,.066,.087,4.016)
  for(const j of both)book(gold,0,-2.969,1.317*j,1.459,.138,.249)
  // The supporting palm follows the tilt of the cover. Fingers fold
  // across the bottom edge, and the thumb stays on the near face.
  const across=unit(axis(q(0,0,0),q(0,1,0)))
  const root=q(.994,.504,-1.232),heel=q(1.023,.428,-2.112)
  sweep(h,stone,root,heel,[[-.29,.58,.423],[.18,.732,.449],[.554,.827,.384],[.809,.756,.284],[1,.661,.168]],9,across)
  for(let j=0;j<4;j++){
    const y=-.136+j*.395,k=[.03,0,.097,.263][j]
    finger(h,[[q(1.029,y,-1.49),.794],[q(1.142,y,-1.773),1.102],[q(1.153,y,-1.984),1.117],
       [q(.946,y,-2.312),1.07],[q(.608,y,-2.423),.978],
       [q(.069+k,y+.025,-2.405),.897],[q(-.306+k,y+.046,-2.329),.638],
       [q(-.391+k,y+.057,-2.268),.325]],[.214,.219,.209,.187][j],across)
  }
  finger(h,[[q(1.128,.151,-1.55),1.24],[q(1.169,-.284,-1.494),1.243],
    [q(1.011,-.654,-1.519),.946],[q(.918,-.816,-1.757),.77],[q(.916,-.849,-1.895),.471]],.256,[0,0,1])
}

export function makeDanath(h){
  h={...h,path:relief.bind(null,h)}
  const {loft,rod,ball,path,light,stone,shade,dark,gold}=h
  boots(h,[-3.617,-.236,0],[-2.629,-.317,5.756],[-1.366,.273,10.397],true)
  boots(h,[.824,2.631,0],[.818,1.896,5.709],[1.224,.713,10.447],true)
  cuirass(h,true)
  arm(h,[-2.558,.128,15.336],[-4.962,-1.813,13.072],[-3.619,-4.817,11.567],true)
  arm(h,[2.445,1.239,15.318],[3.058,1.611,12.152],[3.433,1.378,9.211],true)
  mantle(h,[2.428,1.138,15.854],1,true)
  mantle(h,[-2.296,.372,15.636],-1,false)
  head(h,true)
  const guard=[-2.887,2.342,16.766],tip=[4.264,4.134,3.149]
  sword(h,guard,tip,[-5.108,1.779,21.032],1.876)
  // The back sling meets the baldric at two separate sockets.
  for(const t of [.16,.395]){
    const [x,y,z]=at(guard,tip,t)
    rod(shade,[x,y-1.522,z],[x,y+.208,z],.46,.467,6)
  }
  // Chisel round the padded glove in sections. The first stations overlap
  // the palm and adjacent knuckles, the last two round off the fingertip.
  function glove(rows,across=[0,1,0]){
    const pts=[],faces=[]
    const bevel=[[1,0],[.69,.86],[-.57,.94],[-1,0],[-.61,-.93],[.62,-.88]]
    const centers=rows.map(row=>row.slice(0,3))
    for(const [i,p] of centers.entries()){
      const tangent=unit(axis(centers[Math.max(i-1,0)],centers[Math.min(i+1,rows.length-1)]))
      const normal=unit(cross(tangent,across)),side=cross(normal,tangent)
      for(const [j,[a,b]] of bevel.entries()){
        pts.push(add(add(p,side,a*rows[i][3]),normal,b*rows[i][4]))
        const u=6*i+j,v=6*i+(j+1)%6
        if(i)faces.push([u-6,v-6,v,u])
      }
    }
    faces.push([5,4,3,2,1,0],bevel.map((_,i)=>pts.length-6+i))
    h.mesh(stone,pts,faces,.79)
  }
  // The free hand falls from the wrist with its palm facing the thigh.
  // A convex back joins all four knuckles along a shallow sloping arc.
  const cuffs=[
    [[3.058,1.611,12.152],[3.433,1.378,9.211],1],
    [[-4.962,-1.813,13.072],[-3.619,-4.817,11.567],1.1]
  ]
  for(const [elbow,wrist,k] of cuffs){
    sweep(h,light,elbow,wrist,[[.824,.789*k],[.864,.876*k],[1.011,.841*k],[1.045,.761*k]],8)
    sweep(h,shade,elbow,wrist,[[1.021,.815*k],[1.062,.748*k]],8)
  }
  glove([[3.46,1.39,9.47,.614,.592],[3.534,1.37,9.038,.761,.598],
    [3.831,1.391,8.633,.967,.553],[3.924,1.378,8.261,.931,.497],
    [3.909,1.351,7.946,.767,.339],[3.891,1.337,7.731,.536,.167]])
  glove([[3.826,.935,8.631,.141,.148],[3.979,.776,8.362,.262,.328],[4.064,.69,8.177,.315,.34],
    [4.034,.602,7.575,.271,.307],[3.797,.468,7.121,.228,.257],
    [3.674,.392,6.972,.154,.149]])
  glove([[3.902,1.18,8.633,.205,.238],[4.039,1.16,8.302,.31,.38],[4.078,1.14,8.072,.316,.405],
    [3.999,1.081,7.39,.306,.341],[3.699,.989,6.795,.253,.264],
    [3.515,.904,6.575,.169,.157]])
  glove([[3.875,1.618,8.677,.212,.23],[3.976,1.608,8.315,.31,.369],[4.026,1.6,8.115,.317,.414],
    [3.898,1.56,7.452,.286,.35],[3.576,1.48,6.954,.249,.278],
    [3.379,1.422,6.79,.159,.146]])
  glove([[3.801,1.889,8.65,.167,.179],[3.863,1.938,8.382,.254,.278],[3.876,2.021,8.15,.294,.324],
    [3.736,1.993,7.61,.253,.281],[3.439,1.93,7.209,.207,.218],
    [3.249,1.868,7.104,.136,.127]])
  // The thumb splays from the thenar pad into the opening by the index.
  glove([[3.468,1.164,9.27,.357,.266],[3.428,.863,8.858,.464,.411],
    [3.415,.382,8.573,.37,.392],[3.496,.151,8.108,.297,.312],
    [3.572,.106,7.934,.191,.196]],[1,0,0])
  // Closed sallet cradled in the opposite hand. The comb and swept visor are
  // built from intersecting bevels with a recessed shadow line under the brow.
  const x=-2.286,y=-3.427
  loft(stone,[[11.064,x,y,1.159,1.442],[11.441,x,y,1.477,1.741],[12.613,x,y,1.443,1.598],[13.389,x,y+.043,1.204,1.297],[13.945,x,y+.082,.763,.809],[14.171,x,y+.147,.233,.322]],10)
  loft(shade,[[11.017,x,y,1.354,1.661],[11.174,x,y,1.481,1.728],[11.334,x,y,1.433,1.636]],10)
  loft(dark,[[12.529,x,y,1.478,1.666],[12.817,x,y,1.463,1.651]],10)
  loft(light,[[12.756,x,y-.173,1.528,1.771],[12.937,x,y-.149,1.46,1.653],[13.314,x,y-.014,1.268,1.411]],10)
  path(light,[[x,y-1.777,12.841],[x,y-1.156,13.758],[x,y-.291,14.182],[x,y+.340,14.251],[x,y+1.136,13.677],[x,y+1.334,12.927]],.113,5)
  rod(light,[x,y-1.747,12.94],[x,y-1.911,11.244],.132,.244,5)
  for(const d of both){
    rod(gold,[x+1.346*d,y-.148,12.741],[x+1.556*d,y-.148,12.741],.188,.191,7)
    for(let j=1;j<=3;j++){
      const a=j*13*d
      rod(shade,[x+1.452*sin(a),y-1.698*cos(a),11.473],[x+1.43*sin(a),y-1.621*cos(a),12.065],.056,.062,5)
    }
  }
  // Heel of the other hand supports the skirt of the helmet. The index
  // hooks over the lip while the remaining fingertips curl underneath it.
  const hold=rows=>glove(rows,[0,0,1])
  hold([[-3.746,-4.509,11.727,.714,.703],[-3.636,-4.991,11.345,.816,.709],
    [-3.354,-5.301,10.992,.958,.645],[-3.035,-5.424,10.743,.893,.588],
    [-2.715,-5.308,10.696,.723,.423]])
  hold([[-3.523,-5.184,11.341,.292,.264],[-3.325,-5.592,11.323,.306,.348],[-3.031,-5.798,11.297,.337,.357],
    [-2.477,-5.657,11.307,.321,.326],[-2.015,-5.258,11.463,.264,.288],
    [-1.835,-4.968,11.627,.163,.172]])
  hold([[-3.392,-5.252,10.94,.269,.257],[-3.256,-5.643,10.905,.305,.341],[-2.926,-5.731,10.897,.338,.372],
    [-2.418,-5.554,10.874,.313,.349],[-2.04,-5.016,10.84,.266,.248],
    [-1.967,-4.723,10.919,.167,.154]])
  hold([[-3.409,-5.224,10.58,.208,.199],[-3.232,-5.462,10.49,.277,.293],[-2.948,-5.571,10.453,.335,.32],
    [-2.468,-5.371,10.449,.302,.302],[-2.215,-4.909,10.564,.249,.244],
    [-2.132,-4.632,10.726,.139,.136]])
  hold([[-3.294,-5.123,10.47,.169,.168],[-2.926,-5.354,10.109,.251,.263],
    [-2.558,-5.158,10.125,.228,.232],[-2.389,-4.796,10.234,.187,.2],
    [-2.313,-4.605,10.416,.121,.125]])
  hold([[-3.741,-4.875,11.556,.371,.341],[-3.587,-5.239,11.847,.454,.423],
    [-3.262,-5.414,12.06,.397,.413],[-2.771,-5.236,12.044,.29,.33],
    [-2.552,-5.046,11.986,.178,.188]])
}
