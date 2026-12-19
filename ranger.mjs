// A carved memorial in the pose supplied by the user. Local forward is -Y.
export function ranger({arm,leg,loft,bar,pm,e,m,sh,patina,gilt,fillet,path,flat,circle,spindle,taper,ov,carved,ribbon,spline,lerp,sin,cos,pt,angle,g}){
  const fmt=a=>'('+a.map(x=>+x.toFixed(6))+')'
  const G=(v,x,w)=>Math.exp(-(((v-x)/w)**2))
  const lin=(a,b,t)=>a+(b-a)*t
  const face='#ced0cf',shadow='#787a7b',brow='#77716a',leaf='#ba9a58'
  // Shape-preserving cubic interpolation avoids rings along the jaw and rib cage.
  function profile(rows){
    const slopes=rows.map(([h,...row],i)=>row.map((v,j)=>{
      const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)]
      const l=(v-a[j+1])/(h-a[0]),r=(b[j+1]-v)/(b[0]-h)
      return i===0?r:i===rows.length-1?l:l*r>0?2*l*r/(l+r):0
    }))
    return h=>{
      const i=rows.findIndex(r=>r[0]>=h)
      if(i<=0)return rows[i<0?rows.length-1:i].slice(1)
      const a=rows[i-1],b=rows[i],d=b[0]-a[0],t=(h-a[0])/d
      return slopes[i].map((r,j)=>lin(a[j+1],b[j+1],t*t*(3-2*t))+d*t*(1-t)*((1-t)*slopes[i-1][j]-t*r))
    }
  }
  const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
  const yaw=-9,pitch=-14,origin=[-.036,-.063,4.57],k=1.045
  const headXform=' | scale'+fmt([k,k,k])+' | rot'+fmt([pitch,0,yaw+angle])+' | move'+fmt(pt(origin))
  const head=(u,v,z)=>{
    const y=v*cos(pitch)-z*sin(pitch),h=v*sin(pitch)+z*cos(pitch)
    return [origin[0]+k*(u*cos(yaw)-y*sin(yaw)),origin[1]+k*(u*sin(yaw)+y*cos(yaw)),origin[2]+k*h]
  }
  // A single continuous surface runs from chin through the mouth and orbital
  // hollows to the hairline. Columns are width, front and back depth.
  const skull=profile([
    [-.326,.025,.227,-.182],[-.319,.06,.246,-.133],[-.299,.098,.264,-.065],
    [-.271,.129,.263,.013],[-.225,.157,.253,.097],[-.161,.185,.25,.159],
    [-.102,.211,.244,.231],[-.055,.224,.24,.265],[-.001,.22,.237,.292],
    [.055,.22,.248,.312],[.117,.226,.242,.313],[.192,.219,.219,.298],
    [.259,.197,.169,.252],[.319,.147,.096,.184],[.349,.093,.03,.124],[.362,.02,-.033,.073]
  ])
  function cheek(x,z){
    const a=Math.abs(x)
    const nose=.070*G(a,0,.032)*G(z,-.063,.083)+.049*G(a,0,.039)*G(z,-.103,.029)+.044*G(a,.039,.021)*G(z,-.111,.021)-.012*G(a,.035,.013)*G(z,-.127,.007)
    const orbit=.015*G(a,.092,.103)*G(z,.06+.12*a,.034)-.022*G(a,.089,.067)*G(z,.015,.037)+.029*G(a,.139,.075)*G(z,-.05,.066)
    const mouth=.021*G(a,0,.093)*G(z,-.18,.084)+.021*G(a,.024,.047)*G(z,-.173-.111*a,.012)+.019*G(a,.012,.058)*G(z,-.207,.013)+.004*G(a,.018,.008)*G(z,-.151,.024)
    return orbit+nose+mouth+.014*G(a,.097,.084)*G(z,-.109,.069)+.01*G(a,0,.071)*G(z,-.279,.034)
  }
  const surface=(z,t)=>{
    const [w,front,rear]=skull(z),x=w*sin(t),c=cos(t)
    const base=(rear-front)*.5-(rear+front)*.5*c
    return [x,base-Math.max(c,0)*cheek(x,z)]
  }
  const atFace=(x,z,depth=0)=>[x,surface(z,Math.asin(x/skull(z)[0])*180/Math.PI)[1]-depth,z]
  carved(samples(105,t=>{
    const z=lin(-.326,.362,t);return [z,a=>surface(z,a)]
  }),face,112,headXform,73)
  const facialLine=(pts,r,c)=>path(pts.map(p=>head(...p)),r,c,8)
  // Almond-shaped eyelids wrap a very shallow carved cornea, never a projecting sphere.
  for(const s of pm){
    const eye=(t,j)=>{
      const x=s*(.042+.109*t),h=.006+.012*t+sin(180*t)*(j>0?.022:-.014)
      return atFace(x,h,.004+.009*sin(180*t))
    }
    const lid=samples(10,t=>eye(t,1)),floor=samples(10,t=>eye(t,-1))
    const eyeDepth=atFace(s*.094,.014)[1]+.002
    const lens=(x,y,z,w,d,h,col)=>g.raw(col,'sphere(1,segs=24,rings=12) | scale'+fmt([w,d,h])+' | rot'+fmt([0,0,s*25])+' | move'+fmt([x,y,z])+headXform)
    lens(s*.095,eyeDepth,.014,.057,.022,.019,face)
    facialLine(lid,.0054,sh)
    facialLine(floor,.0045,e)
    facialLine(samples(9,t=>atFace(s*(.038+.133*t),.033+.018*t+.014*sin(177*t),.002)),.0037,sh)
    const arch=samples(9,t=>atFace(s*(.035+.144*t),.067+.019*t+.016*sin(172*t),.004))
    facialLine(arch,.0079,brow)
    facialLine(arch.slice(0,7).map(([x,y,z])=>[x,y+.001,z+.007]),.0052,brow)
    facialLine(samples(7,t=>atFace(s*(.025+.023*t),-.124+.005*sin(180*t),.001)),.0046,shadow)
    // Long swept pinnae, incised concha and narrow pendants.
    const ear=profile([[-.083,.217,.002,.024,.021],[-.045,.233,.015,.04,.041],[.025,.252,.036,.044,.059],[.124,.296,.083,.038,.053],[.255,.38,.144,.021,.035],[.388,.467,.206,.003,.004]])
    carved(samples(18,t=>{const z=lin(-.083,.388,t),[u,v,w,d]=ear(z)
      return [z,a=>[s*u+w*sin(a),v-d*cos(a)+.019*G(sin(a),.04,.49)*sin(180*t)]]
    }),face,24,headXform)
    facialLine(samples(13,t=>{const z=lin(-.044,.303,t),[u,v,w,d]=ear(z);return [s*(u+.29*w),v-.87*d,z]}),.0085,sh)
    facialLine(samples(10,t=>{const z=lin(-.02,.212,t),[u,v,w,d]=ear(z);return [s*(u-.56*w),v-.94*d,z]}),.007,e)
    const pin=head(.233*s,-.031,-.065)
    const drop=[pin[0]+.015*s,pin[1]-.013,pin[2]-.167]
    bar(pin,drop,.012,gilt)
    ov(pin,.023,.024,.021,gilt)
    spindle(drop,[drop[0],drop[1],drop[2]+.111],[[0,.008],[.31,.041],[.79,.021],[1,.003]],leaf,10)
  }
  facialLine(samples(16,t=>atFace((t-.5)*.159,-.192+.005*cos(360*t),.002)),.0035,'#847670')
  // Swept-back hair, narrow part and gathered fall behind the shoulders.
  const hair='#a5aaae'
  carved(samples(24,t=>{
    const z=lin(-.184,.391,t)
    const radius=Math.sqrt(1-((z-.067)/.326)**2)
    const front=(.29-.50/(1+Math.exp((z-.144)*28)))*radius-.044*(1-radius)
    const back=.044+.315*radius
    return [z,a=>[(.257*radius+.003)*sin(a),lin(-front,back,.5-.5*cos(a))]]
  }),hair,64,headXform)
  for(const s of pm)for(let j=0;j<12;j++){
    const f=j/11
    const arc=[[s*(.009+.197*f),-.171+.137*f,.211-.151*f*f],[s*(.074+.164*f),-.132+.134*f,.307-.19*f],[s*(.102+.134*f),.013+.099*f,.363-.248*f],[s*(.122+.101*f),.178+.063*f,.337-.277*f],[s*(.106+.081*f),.304,.207-.248*f],[s*(.069+.062*f),.343,.053-.189*f]]
    facialLine(spline(arc),.018-j*.00033,j%3?hair:m)
  }
  for(let j=-5;j<=5;j++){
    const v=j/5
    ribbon([[.211*v+.121,.422,3.242+.109*cos(j*49),.014,.018],[.211*v,.464,3.642,.069,.069],[.17*v,.343,4.105,.075,.086],[.154*v,.297,4.557,.074,.079],[.087*v,.23,4.716,.046,.068]],j%3?hair:sh,12)
  }
  // Structured corselet. The profile includes the shoulder slope, collar,
  // rib cage, waist and pelvic shift. Embossed vines follow its actual surface.
  const thorax=profile([
    [1.996,.064,-.031,.667,.452],[2.123,.058,-.021,.632,.431],
    [2.346,.041,0,.56,.382],[2.548,.04,.026,.48,.339],[2.768,.026,.036,.386,.294],
    [2.994,.009,.032,.327,.274],[3.101,.004,.026,.334,.282],[3.274,-.011,.019,.362,.29],
    [3.468,-.017,.008,.402,.311],[3.636,-.024,0,.446,.324],
    [3.824,-.022,.002,.478,.303],[3.977,-.031,.015,.482,.249],
    [4.028,-.023,.024,.378,.209],[4.084,-.018,.02,.199,.16]
  ])
  const armor=(z,a)=>{
    const [u,v,w,d]=thorax(z),x=w*sin(a),f=Math.max(0,cos(a))
    const relief=.117*G(Math.abs(x),.193,.152)*G(z,3.567,.171)+.034*G(x,0,.234)*G(z,3.65,.263)
    return [u+x,v-d*cos(a)-f*relief]
  }
  const place=(h,a,r=0)=>{
    const [x,y]=armor(h,a)
    return [x+r*sin(a),y-r*cos(a),h]
  }
  carved(samples(74,t=>{const h=lin(1.996,4.084,t);return [h,a=>armor(h,a)]}),m,88)
  loft([[4.001,-.026,.018,.229,.192],[4.089,-.016,.022,.169,.156],[4.174,-.016,.03,.14,.144],[4.291,-.023,.033,.143,.147],[4.405,-.025,.016,.166,.167],[4.502,-.035,0,.153,.179]],face,36)
  for(const t of pm){
    fillet([[t*.136-.024,-.011,4.352],[t*.116-.027,-.068,4.265],[t*.068-.02,-.114,4.141],[t*.032-.022,-.133,4.084]],.011,face)
    fillet([place(3.976,t*4,.015),place(4.014,t*41,.014),[t*.23,-.091,4.06],[t*.197,.013,4.127],[t*.152,.142,4.149]],.027,e)
    for(const a of [4,7,39]){
      path(samples(35,q=>place(lin(2.624,3.996,q),t*a,.009)),a===7?.009:.012,a===7?patina:e)
    }
  }
  const sprig=(base,tip,w,c)=>{
    spindle(base,tip,[[0,w*.06],[.26,w*.71],[.51,w],[.717,w*.784],[.937,w*.219],[1,w*.032]],c,9)
  }
  for(const t of pm){
    const stem=(z,delta=0,r=.015)=>place(z,t*(18+5*sin(932*z)+delta),r)
    path(samples(72,q=>stem(lin(2.654,3.986,q))),.009,leaf)
    for(let j=0;j<13;j++){
      const h=2.685+.094*j, side=j%2?-1:1
      sprig(stem(h),place(h+.105,t*(19+side*11),.027),.026,leaf)
      if(j%3===1)sprig(stem(h+.029),place(h+.12,t*(18-side*9),.021),.022,gilt)
    }
  }
  // Pointed hip plates and chased leaves on the short, softly flared hem.
  const skirt=(q,a)=>{
    const z=1.986+q*.56+.047*(1-q)*cos(a*5)+.104*(1-q)*sin(a)**2
    const f=1+.025*cos(10*a)*(1-q)
    return [.058+(.746-.252*q)*sin(a)*f,-.042-(.513-.149*q)*cos(a)*f,z]
  }
  const surfacePatch=(fn,nu,nv,col,thick=.024)=>{
    const rows=samples(nu,u=>'['+samples(nv,v=>fmt(pt(fn(u,v))))+']')
    g.raw(col,'sheet(['+rows+'],t='+thick+') | smooth(angle=51)')
  }
  for(const s of pm){
    surfacePatch((u,v)=>skirt(v,s*(u*179.94+.03)),48,10,m,.027)
    path(samples(62,u=>skirt(0,s*179.95*u)),.019,sh)
    for(let i=0;i<3;i++){
      const leafPoint=(q,a)=>{
        const b=s*(12+25*i+a),p=skirt(q,b)
        return [p[0]+.026*sin(b),p[1]-.026*cos(b),p[2]]
      }
      path(samples(12,t=>leafPoint(.14+.68*t,3*sin(t*322))),.009,gilt)
      for(let j=0;j<5;j++){
        const q=.157+j*.114
        sprig(leafPoint(q,2*sin(322*q)),leafPoint(q+.17,(j%2?1:-1)*7),.025,leaf)
      }
    }
    const hip=(u,v)=>{
      const a=s*(4+u*144), z=2.507+.262*v+.081*sin(180*u)-.052*u
      const p=place(z,a,.048+.107*(1-v))
      return [p[0],p[1],p[2]-.051*cos(346*u)]
    }
    surfacePatch(hip,34,6,e,.039)
    path(samples(28,u=>hip(u,0)),.017,sh)
    path(samples(28,u=>hip(u,1)),.012,patina)
    for(let i=0;i<5;i++){
      const u=.044+i*.139
      path([hip(u,.258),hip(u+.06,.641),hip(u+.124,.262)],.013,m)
    }
  }
  flat([.035,-.441,2.571],[[-.144,-.119],[0,-.161],[.144,-.119],[.124,.129],[-.124,.129]],.088,sh)
  ov([.038,-.502,2.576],.121,.051,.108,gilt,16)
  for(const t of pm)fillet([[.036,-.558,2.476],[.033+t*.046,-.564,2.555],[.033+t*.033,-.553,2.644]],.013,leaf)
  // A pair of short arrow shafts protrude from the angled case at the hip.
  spindle([-.31,-.032,2.62],[-1.052,-.161,2.243],[[0,.139],[.27,.151],[.92,.176],[1,.181]],sh,10)
  bar([-.975,-.148,2.281],[-1.052,-.161,2.243],.201,m,10)
  for(const t of pm){
    const nock=[-1.244+.061*t,-.166+.029*t,2.605+.039*t]
    bar([-.962+.052*t,-.162,2.226],nock,.038,sh)
    taper([-1.127+.053*t,-.162,2.451],nock,.058,patina,8)
  }
  leg([-.819,-.184,0],[-.636,-.368,1.281],[-.214,0,2.402],.95,false)
  leg([.758,.148,0],[.521,.033,1.319],[.272,0,2.429],.96,false)

  const fist=[-1.784,-.418,4.497],grip=[.925,-.267,2.491]
  const cuff=[-1.267,-.176,4.042]
  for(const [a,b,c] of [
    [[-.424,.013,3.89],cuff,fist],
    [[.431,.011,3.843],[.691,.012,3.11],grip]
  ]){
    arm(a,b,c,.819,false)
    const p=t=>lerp(a,b,t), q=t=>lerp(b,c,t)
    spindle(p(-.121),p(.338),[[0,.124],[.21,.177],[.537,.179],[.914,.143],[1,.141]],m,24)
    bar(p(.222),p(.266),.172,leaf,20)
    spindle(q(.204),q(.906),[[0,.201],[.122,.216],[.16,.203],[.544,.175],[.838,.142],[1,.129]],sh,18)
    for(let j=0;j<3;j++)bar(q([.264,.395,.779][j]),q([.321,.451,.84][j]),[.225,.207,.153][j],gilt,18)
    for(let i=-2;i<=2;i++){
      const offset=a[0]<0?[-.082*sin(i*34),-.15*cos(i*34),-.101*sin(i*34)]:[.112*sin(i*34),-.15*cos(i*34),.036*sin(i*34)]
      bar(q(.42).map((v,j)=>v+1.13*offset[j]),q(.789).map((v,j)=>v+.907*offset[j]),.015,leaf)
    }
  }
  // Braced recurve bow carried beside the thigh; one string between the nocks.
  const ends=[]
  for(const s of pm){
    const knot=[1.704+.159*s,-.116,grip[2]+s*1.723]
    ends.push(knot)
    const limb=spline([grip,[1.046+.033*s,-.286,grip[2]+.408*s],[1.119+.069*s,-.25,grip[2]+.846*s],[1.317+.091*s,-.214,grip[2]+1.202*s],[1.608+.131*s,-.157,grip[2]+1.527*s],knot,[knot[0]-.051,-.129,knot[2]+.139*s]])
    const rotate=([x,y,z])=>[grip[0]+(x-grip[0])*.708+(z-grip[2])*.706,y+(z-grip[2])*.294-(x-grip[0])*.537+Math.min(0,z-grip[2])*.211,grip[2]+(z-grip[2])*.708-(x-grip[0])*.706]
    const rail=limb.map(rotate)
    ends[ends.length-1]=rotate(knot)
    path(rail,.048,m,10)
    path(limb.slice(0,-3).map(([x,y,z])=>rotate([x-.036,y-.023,z])),.015,sh,6)
    for(let j=0;j<3;j++)taper(rail[j+2],rotate(limb[j+6].map((v,i)=>i===0?v-.111:v)),.03,j===0?gilt:m,7)
    bar(grip,rail[2],.064,patina)
    bar(rail[2],rail[3],.071,gilt)
    bar(rail.at(-5),rotate(knot),.057,patina)
  }
  bar(ends[0],ends[1],.014,sh,6)

  const bx=-1.741,by=-.425,bz=4.601
  const bird=(x,y,z)=>[bx+x,by+y,bz+z]
  const section=(z,x,y,w,d)=>[z+bz,x+bx,y+by,w,d]
  for(const s of pm){
    bar(bird(s*.073,0,-.051-s*.035),bird(s*.087,.013,.19),.034,sh)
    for(let j=-1;j<=1;j++)path([bird(s*.073,0,.021-s*.022),bird(s*.079+j*.034,-.078,-.029-s*.026),bird(s*.082+j*.038,-.102,-.114-s*.038)],.013,patina,6)
  }
  loft([section(.054,0,.095,.093,.119),section(.136,0,.061,.179,.184),section(.278,0,-.014,.196,.204),section(.443,-.012,-.046,.194,.175),section(.573,-.029,-.11,.13,.118),section(.636,-.05,-.138,.071,.093)],m,24)
  loft([section(.506,-.029,-.123,.104,.129),section(.59,-.044,-.171,.135,.145),section(.669,-.058,-.168,.123,.131),section(.704,-.066,-.166,.086,.091),section(.721,-.064,-.164,.026,.033)],e,24)
  loft([section(.497,-.128,-.365,.009,.013),section(.556,-.12,-.328,.045,.068),section(.592,-.099,-.298,.051,.064),section(.617,-.078,-.279,.029,.028)],sh,14)
  for(const s of pm){
    const eye=bird(-.071+s*.088,-.244+.025*s,.622)
    bar(eye,[eye[0]+.008*s,eye[1]-.046,eye[2]],.018,m,8)
    taper(bird(-.081+s*.051,-.282,.641),bird(-.041+s*.134,-.153,.672),.021,m,7)
  }
  // Banks of overlapping primaries, secondaries and mantle feathers. A swept
  // planform presents the broad surfaces of both wings to the front of the bridge.
  for(const s of pm){
    const wing=(r,h,a=0)=>bird(s*r*(s>0?.866:.972),.336*s*r+.092*r*r+a,h+.042*r)
    const peak=u=>.429+.272*sin(155*u)-.09*u
    const span=1.396
    const edge=u=>.147+.197*u-.111*sin(178*u)
    surfacePatch((u,v)=>wing(.083+u*1.214,lin(peak(u),edge(u)+.041,v),.051-.064*sin(180*v)),32,6,m,.022)
    fillet(samples(12,u=>wing(.089+1.181*u,peak(u),-.014)),.042,m)
    for(let j=0;j<16;j++){
      const u=j/15
      const a=.106+.968*u,r=.257+span*u,top=peak(u),end=edge(u)+.016*u*u
      spindle(wing(a,top-.057,.022),wing(r,end,.099),[[0,.037],[.366,.081],[.714,.073],[.878,.052],[1,.011]],j%3?m:sh,10)
      taper(wing(a*.992,top,-.029),wing(.19+1.111*u,lin(top,end,.527),-.067),.064,e,9)
      taper(wing(a*.961,top,-.066),wing(.117+1.034*u,lin(top,end,.29),-.097),.052,m,8)
    }
  }
  for(let i=-5;i<=5;i++){
    const u=i/5
    spindle(bird(.056*u,.143,.192),bird(-.216+u*.313,.31+.053*u,-.728+.107*Math.abs(u)),[[0,.022],[.535,.045],[.923,.047],[1,.013]],i%2?m:sh,8)
  }
}
