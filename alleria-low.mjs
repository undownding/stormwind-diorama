import {swept,tress} from './hair.mjs'
import {headPoses} from './visage.mjs'
// Hand-cut limestone archer, in the common Z-up monument frame.
export function makeAlleria(h) {
  const {stone,light,shade,dark,gold,mesh,rod,face}=h
  const pi=Math.PI, cos=a=>Math.cos(pi*a/180), sin=a=>Math.sin(pi*a/180)
  const add=(a,b,t=1)=>a.map((v,i)=>v+t*b[i])
  const sub=(a,b)=>add(a,b,-1), lerp=(a,b,u)=>add(a,sub(b,a),u)
  const unit=a=>a.map(x=>x/Math.hypot(...a))
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
  const up=[0,0,1], front=[0,-1,0], sides=[-1,1]
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
  const turn=(p,a)=>[p[0]*cos(a)-p[1]*sin(a),p[0]*sin(a)+p[1]*cos(a),p[2]]
  // Link successive profiles. Rings are ordered counterclockwise looking down
  // the guide curve toward its starting point.
  function skin(m,rows,cap=true) {
    const n=rows[0].length,f=[]
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n
      f.push([a,b,b+n,a+n])
    }
    if(cap)f.push(seq(n,i=>n-i-1),seq(n,i=>n*(rows.length-1)+i))
    mesh(m,rows.flat(),f)
  }
  // A sweep has independent breadth and thickness, including at a bent joint.
  function sweep(m,curve,n=7,guide=front,cap=true) {
    skin(m,curve.map(([p,r,d=r],j)=>{
      const t=unit(sub(curve[Math.min(j+1,curve.length-1)][0],curve[Math.max(j-1,0)][0]))
      const e=unit(cross(t,guide)),v=cross(t,e)
      return seq(n,i=>add(add(p,e,r*cos(i*360/n)),v,d*sin(i*360/n)))
    }),cap)
  }
  function leaf(m,p,q,width,n=front,depth=.07) {
    const mid=lerp(p,q,.43),e=unit(cross(sub(q,p),n))
    mesh(m,[p,add(mid,e,width),q,add(mid,e,-width),add(mid,n,depth),add(mid,n,-depth)],
      [[0,1,4],[1,2,4],[2,3,4],[3,0,4],[1,0,5],[2,1,5],[3,2,5],[0,3,5]])
  }
  const oval=([z,x,y,w,d,a=0],u)=>add([x,y,z],turn([w*sin(u),-d*cos(u),0],a))
  const form=(m,rows,n=8)=>skin(m,rows.map(row=>seq(n,i=>oval(row,360*i/n))))
  // Splayed feet. The outside leg is planted back, the forward knee flexed.
  for(const s of sides){
    const l=s<0
    const heel=l?[-3.31,-.04,0]:[2.8,3.12,0],angle=l?-13:71
    const boot=(x,y,z)=>add(heel,turn([x,y,z],angle))
    const sole=[[0,-2],[.49,-1.59],[.48,-.67],[.43,.28],[.29,.57],[-.35,.55],[-.5,.06],[-.55,-1.58]]
    const row=(height,scale,offset=0)=>sole.map(([x,y],i)=>boot(x*scale,y*scale+offset,typeof height==='number'?height:height[i]))
    skin(shade,[row(-.03,1.02),row(.21,1.04)])
    skin(stone,[row(.20,1),row([.35,.47,.74,.78,.64,.64,.79,.48],.96),row([.98,1.08,1.21,1.06,1,1.03,1.17,1.08],.48,.22)])
    const ankle=l?[-3.2,-.1,1]:[2.81,3,1],knee=l?[-1.42,-.67,5.52]:[2.32,1.49,5.62]
    const hip=l?[.08,-.95,8.71]:[1.89,.58,8.83]
    const shank=t=>add(lerp(ankle,knee,t),turn([0,.13*sin(t*180),0],angle))
    const rib=turn(front,angle)
    sweep(stone,[[boot(0,-.12,.54),.41,.46],[ankle,.38,.42],[shank(.21),.46,.52],
      [shank(.58),.69,.8],[shank(.79),.634,.69],[shank(1.035),.51,.56]],8,rib)
    for(const [t,w,r] of [[.088,.469,.511],[.88,.665,.711]]){
      sweep(shade,[[shank(t-.036),w,r],[shank(t+.032),w,r]],8,rib)
      sweep(gold,[[shank(t-.008),w-.026,r-.023],[shank(t),w+.02,r+.025],[shank(t+.026),w+.02,r+.025],[shank(t+.032),w-.018,r-.018]],8,rib,false)
    }
    const shin=(t,d)=>add(shank(t),rib,d)
    sweep(light,[[shin(.11,.42),.044,.11],[shin(.55,.72),.264,.16],[shin(.84,.558),.36,.19],[shin(.95,.53),.047,.1]],4,rib)
    leaf(gold,shin(.41,.813),shin(.803,.815),.069,rib)
    sweep(stone,[[shank(.92),.49,.51],[knee,.569,.61],[lerp(knee,hip,.42),.74,.82],[hip,.97,.984]],8,rib,false)
    const kneeFrame=(w,f,z)=>add(knee,turn([w,-f,z],angle))
    const rim=[[0,.47,-.65],[.61,.39,-.12],[.69,.16,.51],[.02,.57,.97],[-.69,.16,.51],[-.61,.39,-.12]]
    mesh(light,[...rim.map(p=>kneeFrame(...p)),kneeFrame(0,.883,.135),kneeFrame(0,.024,.12)],
      seq(6,j=>[[6,j,(j+1)%6],[7,(j+1)%6,j]]).flat())
    leaf(gold,kneeFrame(0,.854,.034),kneeFrame(0,.561,.86),.119,rib,.085)
  }
  // Shift the pelvis over the planted foot, then untwist toward the falcon.
  const trunk=[
    [8.06,.81,-.12,1.77,1.17,38],[8.94,.99,-.29,1.81,1.34,38],
    [9.98,1.17,-.56,1.42,1.15,36],[10.91,1.32,-.6,1.09,.93,35],
    [11.53,1.34,-.56,1.143,.93,35],[12.38,1.29,-.37,1.32,1.08,34],
    [12.96,1.22,-.22,1.49,1.34,33],[13.46,1.13,-.063,1.55,1.38,32],
    [13.97,1.01,.084,1.62,1.046,31],[14.32,.97,.17,1.555,.799,30],
    [14.64,1,.231,.783,.612,26],[14.82,1.032,.27,.565,.49,24]
  ]
  const chest=(j,a,off=0)=>{
    const r=trunk[j],p=oval(r,a)
    const crest=j===7?.176:j===6?.145:j===8?.077:0
    const relief=crest*sin(a*3)**2*Math.max(0,cos(a))
    return add(p,turn([off*sin(a),-(off+relief)*cos(a),j>=7?-.27*sin(a):0],r[5]))
  }
  skin(stone,trunk.map((_,j)=>seq(12,i=>chest(j,30*i))),false)
  const normal=turn(front,33)
  // Paired embossed sprays in a narrow border on the breastplate.
  for(const s of sides){
    const stem=[16,16,13,12,11,10,9,8,7,4,2,1]
    const P=(j,a,r=.03)=>chest(j,s*a,r)
    const trace=seq(10,i=>P(i+1,stem[i+1],.03))
    sweep(light,trace.map(p=>[p,.068,.061]),4,normal,false)
    for(let j=2;j<9;j++){
      const start=P(j,stem[j],.029),end=P(j+1,stem[j+1]+(j%2===0?18:12),.006)
      leaf(j===3||j===6?light:gold,start,end,.107,normal,.127)
    }
    leaf(gold,P(8,7,.03),P(9,39,-.025),.125,normal)
  }
  form(light,[[14.51,1,.27,.683,.63],[14.975,1.07,.342,.543,.552],
    [15.52,1.15,.47,.531,.546],[15.85,1.16,.5,.56,.56],[16.28,1.16,.55,.46,.45]],10)
  // Pleated short coat, rising over the far thigh, with a broad angled girdle.
  const skirt=(t,a,d=0)=>{
    const r=1-t
    const p=oval([9.72-3.056*r,.69+.423*t,-.09-.33*t,1.56+.89*r+d,1.255+.315*r+d,37],a)
    p[2]+=.279*sin(a)+r*(.261*(1-cos(a))-.17*cos(a*8))
    return p
  }
  skin(shade,[0,.094,.58,1].map(t=>seq(16,i=>skirt(t,i*22.5,.055*(1-t)*cos(i*180)))))
  skin(light,[0,.098].map(t=>seq(16,i=>skirt(t,i*22.5,.066*(1-t)*cos(i*180)+.04))),false)
  for(let i=-3;i<=3;i++){
    const angle=i*22.5, f=turn(front,angle+37)
    leaf(stone,skirt(.10,angle,.084),skirt(.856,angle,.069),.42,f,.097)
    leaf(gold,skirt(.16,angle,.13),skirt(.427,angle,.145),.082,f,.055)
  }
  const belt=(a,t)=>{
    const p=skirt(t,a,.182)
    p[2]+=.481*sin(a)
    return p
  }
  skin(light,[.609,.879].map(t=>seq(12,i=>belt(30*i,t))))
  skin(gold,[.758,.797].map(t=>seq(12,i=>belt(30*i,t).map((x,j)=>x+.034*turn(front,37+30*i)[j]))),false)
  const clasp=t=>add(belt(0,t),normal,.106)
  leaf(gold,clasp(.493),clasp(.962),.617,normal,.31)
  leaf(shade,add(clasp(.59),normal,.21),add(clasp(.868),normal,.21),.249,normal,.19)
  // A brace of fletched arrows, carried outboard of the forward leg.
  const base=[-.23,.67,6.94],mouth=[-1.434,-1.84,9.695]
  sweep(shade,[[base,.29],[lerp(base,mouth,.16),.44],[mouth,.511]],7,up)
  rod(light,lerp(base,mouth,.893),mouth,.578,.588,7)
  for(let i=-1;i<=1;i++){
    const tip=[-2.09+.284*i,-3.04-.292*i,10.922-.156*i]
    const from=add(lerp(base,mouth,.81),[.216,-.087,0],i)
    rod(stone,from,tip,.08,.08,5)
    leaf(light,lerp(from,tip,.523),tip,.215,normal,.095)
  }
  // The pleats turn over at the shoulders and tuck into the collar.
  // Keep the nape open under the swept hair.
  const drape=(i,t)=>{
    const u=i/6,r=cos(u*510),w=1.49-.25*t
    return add([.59+.32*t,1.426-.63*t,9.19+5.89*t],
      turn([u*w,.465-.57*u*u+(.135+.09*(1-t))*r+.493*sin(t*180),.245*r*(1-t)-.24*u],30))
  }
  const pleats=[0,.52,.84].map(t=>seq(13,i=>drape(i-6,t)))
  const cloth=[...pleats]
  for(const [width,depth,z,sag] of [
    [1.36,1.57,14.52,.39],[1.29,1.43,14.61,-.04],
    [1.16,1.19,14.58,-.39],[1.04,.95,14.42,-.41],[.93,.32,14.23,-.14]
  ])cloth.push(seq(13,i=>{
    const u=(i-6)/6
    return add([1,.23,z],turn([width*u,depth*(1-.82*u*u),-.31*u-sag*(1-u*u)],30))
  }))
  const clothFaces=[],colors=[],n=cloth[0].length
  for(let j=1;j<cloth.length;j++)for(let i=0;i<n-1;i++){
    const a=(j-1)*n+i
    clothFaces.push([a,a+n,a+n+1,a+1])
    colors.push(j<pleats.length?shade:stone)
  }
  mesh(colors,cloth.flat(),clothFaces,.58)
  for(const edge of [0,n-1]){
    const hem=pleats.map(row=>[row[edge],.078])
    hem.push([cloth[pleats.length][edge],.012])
    sweep(stone,hem,6,front)
  }
  // Both elbows are bent. The two hands close in different planes.
  const fist=[-4.85,-2.551,16.89],grip=[3.893,1.7,8.138]
  const falconElbow=[-2.894,-1.51,15.474],bracerFront=[.265,-.942,.21]
  for(const s of sides){
    const l=s<0
    const a=l?[-.233,-.564,14.462]:[2.154,.934,13.834]
    const b=l?falconElbow:[2.934,1.968,11.106]
    const c=l?fist:grip, p=t=>lerp(a,b,t), q=t=>lerp(b,c,t)
    const f=l?bracerFront:[.568,-.808,.073]
    sweep(stone,[[a,.61],[p(.23),.58],[p(.53),.482],[b,.393],
      [q(.435),.525],[q(.91),.313]],7,f,false)
    sweep(light,[[p(-.115),.566],[p(.116),.73],[p(.294),.626]],7,f)
    sweep(gold,[[p(.232),.609],[p(.241),.675],[p(.286),.65],[p(.293),.595]],7,f,false)
    sweep(shade,[[q(.106),.672],[q(.28),.65],[q(.873),.404]],8,f)
    for(const [t,w] of [[.151,.692],[.735,.503]]){
      sweep(gold,[[q(t-.009),w-.081],[q(t),w],[q(t+.062),w-.023],[q(t+.07),w-.107]],8,f,false)
    }
    leaf(light,add(q(.019),f,.601),add(q(.791),f,.456),.403,f,.179)
    leaf(gold,add(q(.194),f,.733),add(q(.641),f,.584),.117,f,.103)
    // Flatter palm sections bridge the wrist and the four metacarpals.
    // Each finger is swept around its own flexion plane from knuckle to nail.
    const digit=(P,sections,guide,m=stone)=>sweep(m,sections.map(([x,y,z,r,d])=>[P(x,y,z),r,d??r]),7,guide)
    if(l){
      // Right palm down. A shallow arch through the knuckles lets the fingers
      // fall loosely below the wrist, leaving a space above the opposed thumb.
      const hand=q(.856),out=unit([-.798,-.603,0]),radial=cross(up,out)
      const P=(t,x,z)=>add(add(add(hand,out,t),radial,x),up,z)
      const palm=[
        [-.131,0,-.068,.29,.274,.38],[.128,.009,.128,.309,.226,.36],
        [.391,.031,.284,.389,.201,.24],[.621,.014,.366,.413,.171,.094],
        [.751,.021,.375,.334,.132,.032]
      ]
      skin(stone,palm.map(([t,x,z,w,d,slope])=>seq(12,i=>{
        const a=30*i,u=w*cos(a),v=d*sin(a)
        return P(t-slope*v+.125*u,x+u,z+v+.127*u-.387*u*u)
      })))
      // Index, middle, ring and little finger. Shorter outer fingers fan back.
      for(const [x,t,z,r,reach,drop,spread] of [
        [.291,.713,.374,.107,.553,.386,.078],[.092,.739,.385,.114,.605,.489,.027],
        [-.106,.692,.352,.101,.568,.534,-.014],[-.286,.611,.297,.088,.492,.469,-.065]
      ]) {
        digit(P,[
          [t-.144,x*.867,z-.057,r*1.104],[t,x,z,r*1.037,r*1.126],
          [t+.289*reach,x+spread*.22,z+.013,r*.943],
          [t+.761*reach,x+spread*.67,z-.066,r,r*1.037],
          [t+.908*reach,x+spread*.86,z-.156,r*.889],
          [t+reach,x+spread,z-.716*drop,r*.813],
          [t+reach-.047,x+spread*.903,z-drop+.042,r*.737],
          [t+reach-.08,x+spread*.86,z-drop,r*.423]
        ],radial)
      }
      digit(P,[[.023,.143,.059,.148],[.206,.286,.097,.172,.182],
        [.374,.399,.041,.149],[.526,.438,-.026,.114],
        [.684,.414,-.047,.105],[.798,.367,-.028,.091],[.843,.325,-.006,.046]],up)
    }else{
      // Left palm on the outboard side of the bow. The U direction follows
      // the sloping handle and is also the axis of the finger curls.
      const U=unit([.677,-.736,-.067]),N=unit([.736,.677,0]),Z=cross(U,N)
      const P=(u,n,z)=>add(add(add(grip,U,u),N,n),Z,z)
      const palm=[
        [-.176,-.061,.559,.293,.263],[-.103,.023,.425,.337,.247],
        [-.048,.104,.316,.394,.197],[-.003,.193,.204,.431,.152],
        [.017,.232,.072,.417,.143],[.026,.238,-.046,.344,.107]
      ]
      skin(stone,palm.map(([u,n,z,w,d])=>seq(12,i=>{
        const a=i*30,x=cos(a)*w,y=-sin(a)*d
        return P(u+x,n+y-.236*x*x,z+.056*x+.2*y)
      })))
      // The central wrap is slightly thicker than the limbs of the bow.
      rod(gold,P(-.663,0,0),P(.663,0,0),.155,.155,10)
      for(const [u,r,offset,curl] of [
        [.317,.108,.032,.081],[.108,.113,0,.118],[-.097,.102,.004,.079],[-.277,.091,.027,.017]
      ]){
        const arc=[
          [u*.925,.216,.113+offset,r*1.147],[u,.233,-.028+offset,r*1.063],
          [u*1.026,.192,-.139+offset*.514,r*.968],
          [u*1.023,.076,-.228+offset*.412,r*1.018],
          [u*1.008,-.053,-.232+offset*.26,r*.946],
          [u,-.182,-.132,r*.901],[u*.984,-.217,curl-.082,r*.858],
          [u*.947,-.196,curl-.024,r*.728],[u*.931,-.168,curl,r*.418]
        ]
        digit(P,arc,U)
      }
      // Thenar pad and the downward crossing thumb oppose the first two fingers.
      digit(P,[[.013,-.11,.404,.189,.159],[.143,-.136,.326,.198,.161],
        [.29,-.154,.249,.169,.157],[.383,-.166,.157,.137],
        [.388,-.228,.068,.12],[.298,-.321,-.026,.117],
        [.196,-.347,-.096,.103],[.139,-.334,-.12,.06]],N)
    }
  }
  // The strung bow lies diagonally across the side of the body.
  const nocks=[]
  for(const s of sides){
    const bow=(t,d,z)=>add(grip,[.677*s*t+.736*d,-.736*s*t+.677*d,z])
    const end=bow(9.14,-.936,s>0?-.064:2.998)
    const line=[grip,bow(.953,.023,-.064*s),bow(1.466,.098,-.039*s),bow(3.509,.153,-1.513+.345*(1-s)),
      bow(5.766,-.078,-1.308+.526*(1-s)),bow(8.394,-.611,.312+1.018*(1-s)),end,bow(9.335,-.744,end[2]-grip[2]-.203)]
    nocks.push(end)
    sweep(shade,line.map((p,i)=>[p,[.133,.14,.283,.17,.18,.143,.086,.018][i]]),5,[.78,.61,0])
    rod(gold,line[1],line[2],.222,.292,5)
    leaf(light,line[2],line[3],.226,[.78,.61,0],.114)
    leaf(gold,line[5],end,.134,[.78,.61,0],.123)
  }
  rod(dark,nocks[0],nocks[1],.032,.032,4)
  // Swept-back locks divided by a shallow central part, with long temple
  // tresses bound at the jaw. The pinnae taper upward and backward.
  const {center}=headPoses.Alleria
  const finish=h.region(center,1.108,1.64)
  const {place:head}=face(headPoses.Alleria,2.079,'female')
  swept(h,(x,y,z)=>head(x*2.079,y*2.079,z*2.079),'ranger')
  for(const s of sides){
    const temple=(x,y,z)=>head(s*x,y,z)
    const tip=temple(1.045,.34,2.04)
    const ear=[temple(.608,-.069,-.224),temple(.869,.007,.154),tip,
      temple(.649,.24,.293),temple(.743,-.119,.174),temple(.774,.263,.143)]
    const shell=[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[5,1,0],[5,2,1],[5,3,2],[5,0,3]]
    mesh(light,ear,s>0?shell:shell.map(f=>f.reverse()))
    mesh(shade,[temple(.74,-.09,.016),temple(.832,-.025,.168),lerp(ear[4],tip,.758)],[s>0?[0,1,2]:[2,1,0]])
  }
  finish()
  // The two falls share the hairline with the coiffure. Below the ties
  // the high shoulder lifts one lock while the other crosses the clavicle.
  for(const s of sides){
    const high=s<0
    const root=(x,y,z)=>add(center,sub(head(s*x,y,z),center),1.108)
    const tie=high?[.267,-.365,15.425]:[2.087,.151,15.248]
    const edge=high?[.199,-.516,15.273]:[2.109,.095,15.073]
    const at=high?[.298,-.25,15.583]:[2.055,.185,15.435]
    const fall=high?[
       [.134,-.829,15.03,.213,.142],[.081,-1.134,14.704,.248,.179],
       [-.008,-1.266,14.412,.241,.168],[-.096,-1.232,14.108,.216,.133],
       [-.097,-1.148,13.774,.183,.114],[-.027,-1.179,13.414,.157,.093],
       [.051,-1.207,13.119,.081,.055],[.096,-1.154,12.735,.009,.009]
    ]:[
       [2.145,.044,14.82,.199,.128],[2.187,-.018,14.493,.209,.149],
       [2.227,-.188,14.188,.217,.138],[2.248,-.53,13.942,.227,.149],
       [2.185,-.947,13.751,.199,.133],[2.099,-1.305,13.512,.174,.123],
       [2.019,-1.439,13.226,.121,.074],[1.979,-1.473,12.983,.073,.046],
       [2.021,-1.407,12.715,.009,.009]
    ]
    const lock=[
      [...root(.462,-.415,.524),.117,.149],[...root(.631,-.37,.332),.148,.189],
      [...root(.705,-.292,.084),.139,.177],[...root(.757,-.229,-.196),.155,.148],
      [...add(lerp(root(.757,-.229,-.196),at,.51),[.025*s,.06,0]),.188,.153],
      [...at,.193,.167],[...tie,.149,.129],[...edge,.186,.156],...fall]
    tress(h,lock,s,20)
    const clasp=[at,lerp(at,tie,.23),tie,lerp(tie,edge,.76),edge]
    sweep(gold,clasp.map((p,i)=>[p,[.245,.227,.182,.228,.253][i]]),16,front,false)
    for(const [p,t] of [[at,tie],[edge,tie]]){
      sweep(gold,[[lerp(p,t,-.015),.139],[p,.249],[lerp(p,t,.12),.253],[lerp(p,t,.139),.188]],16,front,false)
    }
    // A fine split end lies on the outer edge of the broader lock.
    tress(h,high?[[-.043,-1.298,14.423,.054,.037],[-.189,-1.313,14.073,.083,.058],
      [-.218,-1.196,13.751,.072,.048],[-.13,-1.222,13.4,.059,.046],
      [-.087,-1.178,13.017,.009,.01]]:[[2.23,-.317,14.115,.053,.037],
      [2.383,-.651,13.831,.076,.057],[2.309,-1.001,13.586,.078,.056],
      [2.218,-1.301,13.329,.055,.044],[2.16,-1.391,13.032,.009,.01]],.35*s,12)
  }
  // The falcon's weight rests on the bracer, just behind the knuckles.
  // The wings form different angles with the shoulder line in plan view.
  const bird=(x,y,z)=>[-3.94+.854*x-.52*y,-1.68+.52*x+.854*y,z]
  const mantle=[
    [16.761,.22,.259,.376],[17.356,.055,.608,.681],[18.227,-.044,.764,.809],
    [18.913,-.075,.644,.712],[19.627,-.16,.389,.44],[19.947,-.242,.312,.352]
  ]
  skin(stone,mantle.map(([z,y,w,d])=>seq(8,i=>bird(w*sin(45*i),y-d*cos(45*i),z))))
  // Follow the taper of the octagonal bracer. Three front toes and the
  // opposed rear toe hook around it from either side of each foot.
  const fore=unit(sub(fist,falconElbow)),ridge=unit(cross(fore,bracerFront)),near=cross(ridge,fore)
  const perch=(u,a,lift)=>{
    const r=.65-.246*(u-.28)/.593+lift
    return add(add(lerp(falconElbow,fist,u),ridge,r*cos(a)),near,r*sin(a))
  }
  for(const s of sides){
    const u=.584-s*.124,foot=perch(u,-7,.101)
    const ankle=bird(.371*s,-.073,17.166)
    sweep(shade,[[foot,.143],[ankle,.181],[bird(.36*s,.178,17.669),.267]],5)
    for(let i=-1;i<=1;i++){
      const t=u+.064*i,end=i===0?66:56
      sweep(gold,[[foot,.082],[perch(u+.042*i,13,.071),.076],
        [perch(t,34,.075),.063],[perch(t,end-9,.03),.045],[perch(t,end,-.089),.016]],5,fore)
    }
    sweep(gold,[[foot,.079],[perch(u,-34,.053),.073],
      [perch(u,-58,.016),.041],[perch(u,-64,-.094),.014]],5,fore)
  }
  form(light,[[19.794,-3.706,-1.969,.32,.376,30],[20.038,-3.672,-2.031,.409,.464,30],
    [20.379,-3.66,-1.994,.359,.392,30],[20.538,-3.671,-1.943,.186,.208,30]],7)
  sweep(shade,[[bird(0,-.616,20.143),.169],[bird(0,-.925,20.037),.143],[bird(.003,-.969,19.819),.014]],5,[1,0,0])
  for(const s of sides){
    leaf(shade,bird(.208*s,-.823,20.154),bird(.436*s,-.403,20.328),.093,turn([s,0,0],31))
    for(let j=0;j<3;j++){
      const p=bird(s*(.22+.073*j),-.76,18.667-.453*j)
      leaf(light,p,bird(s*.069,-.773+.119*j,18.012-.417*j),.205,turn(front,31),.087)
    }
  }
  // Folded vanes have a central ridge and a narrowed, slightly hooked tip.
  function plume(m,a,b,w,e,n){
    const waist=lerp(a,b,.46),shoulder=lerp(a,b,.837)
    const outline=[a,add(waist,e,w),add(shoulder,e,w*.683),b,add(shoulder,e,-w*.56),add(waist,e,-w)]
    mesh(m,[...outline,add(waist,n,w*.43),add(waist,n,-w*.32)],
      seq(6,i=>[[i,(i+1)%6,6],[(i+1)%6,i,7]]).flat())
  }
  for(let i=-4;i<=4;i++){
    const t=i/4
    plume(i%2?stone:shade,bird(.497*t,.486,17.728),bird(1.421*t,.992,13.217+1.165*t*t),.308,turn([1,0,0],31),turn(front,31))
  }
  for(const s of sides){
    const l=s<0,axis=l?[-.989,.148,0]:[.472,.882,0]
    const n=l?[-.148,-.989,0]:[.882,-.472,0]
    const wing=(u,z,d=0)=>add(add([-3.94,-1.68,z],axis,u*(l?7.341:7.662)),n,d)
    const crest=u=>18.905+1.516*sin(169*u)-.276*u+.167*sin(466*u)
    const edge=u=>16.576+.926*(1-u)*sin(172*u)+1.948*u**4
    const leading=u=>wing(u,crest(u),.139*sin(u*315))
    const trailing=u=>wing(u,edge(u),-.496-.351*sin(u*182))
    const rows=seq(8,i=>{
      const u=.058+i*.125,p=leading(u),q=trailing(u)
      const depth=.264*(1-u**4)
      return [p,add(lerp(p,q,.284),n,depth),lerp(p,q,.718-.287*u**4),add(lerp(p,q,.286),n,-depth)]
    })
    skin(stone,rows)
    for(let i=0;i<12;i++){
      const t=i/11,u=.061+.943*t,r=.052+.746*t
      const p=leading(r),q=trailing(r)
      plume(i%2?stone:light,lerp(p,q,.239),trailing(u),.431-.104*t*t,axis,n)
    }
    for(let i=0;i<9;i++){
      const r=.058+.087*i
      plume(i%3?stone:shade,add(leading(r),n,.041),add(lerp(leading(r+.119),trailing(r+.119),.646),n,.292),.421,axis,n)
    }
    sweep(light,seq(8,i=>[leading(.042+.125*i),.192-.021*i]),4,n)
  }
}
