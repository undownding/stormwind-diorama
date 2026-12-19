import {roofFlag} from './flags.mjs'
// Architectural modules in metres. Each facade has local x to the right and faces -y.
export function landmarks(g) {
  const rad=Math.PI/180, sin=a=>Math.sin(a*rad), cos=a=>Math.cos(a*rad)
  const both=[-1,1]
  let ox=0, oy=0, oz=0, angle=0
  function xyz(x,y,z){return [ox+x*cos(angle)-y*sin(angle),oy+x*sin(angle)+y*cos(angle),oz+z]}
  function at(x,y,z,a,fn) {
    const prev=[ox,oy,oz,angle]
    ;[ox,oy,oz]=xyz(x,y,z)
    angle+=a
    fn()
    ;[ox,oy,oz,angle]=prev
  }
  const B=(m,x,y,z,w,d,h,a=0,b=0)=>g.box(m,...xyz(x,y,z),w,d,h,angle+a,b)
  const F=(m,x,y,z,r,t,h,n=12,a=0)=>g.cone(m,...xyz(x,y,z),r,t,h,n,a+angle)
  const C=(m,x,y,z,r,h,n=12,a=0)=>g.cyl(m,...xyz(x,y,z),r,h,n,a+angle)
  const orb=(m,x,y,z,r)=>g.ball(m,...xyz(x,y,z),r,r,r,10)
  const bar=(m,p,q,r,n=8)=>g.beam(m,xyz(...p),xyz(...q),r,n)
  const wheel=(m,x,y,z,r,t,n=32)=>g.ring(m,...xyz(x,y,z),r,t,[90,0,angle],n)
  function P(m,x,y,z,profile,depth) {
    g.poly(m,profile,-depth/2,depth/2,[90,0,angle],xyz(x,y,z))
  }
  function eachFace(n,r,fn,offset=0) {
    for(let i=0;i<n;i++) {
      const a=360*i/n+offset
      at(sin(a)*r,-cos(a)*r,0,a,()=>fn(i))
    }
  }
  function lance(w,h) {
    const r=w/2, spring=h-.88*w
    return [[-r,0],[r,0],[r,spring],[.87*r,spring+.32*w],[.54*r,spring+.61*w],[0,h],[-.54*r,spring+.61*w],[-.87*r,spring+.32*w],[-r,spring]]
  }
  // Paired mouldings follow the arch profile. Offsetting the spring line gives
  // a constant reveal at the outer edges even on the narrow clerestory windows.
  function archivolt(m,x,y,z,w,h,d,t){
    const a=lance(w+2*t,h+t), b=lance(w,h)
    P(m,x,y,z,a.slice(1).concat([a[0],b[0]],b.slice(1).reverse()),d)
  }
  function window(x,y,z,w,h,m='glass',level=1) {
    if(level>0) P('stone',x,y,z-w*.11,lance(w*1.37,h+w*.36),.19)
    P('slate',x,y-.072,z,lance(w,h),.12)
    P(m,x,y-.132,z+w*.13,lance(w*.68,h-w*.36),.048)
    if(level>0) {
      B('trim',x,y-.065,z-.05,w*1.6,.31,.135,0,.026)
      archivolt('trim',x,y-.131,z,w,h,.085,w*.096)
      B('stone',x,y-.042,z-.162,w*1.347,.207,.10)
    }
    if(level>1) {
      const height=h-w*.919
      B('bronze',x,y-.174,z+height*.531,w*.079,.06,height*.944)
      for(const f of [.38,.69]) B('bronze',x,y-.168,z+height*f,w*.73,.058,.051)
      for(const i of both){
        B('trim',x+i*w*.578,y-.181,z+height,w*.254,.196,.115,0,.022)
        P('slate',x+i*w*.169,y-.177,z+height-.188*w,[
          [-.176*w,0],[0,.26*w],[.176*w,0],[.176*w,.353*w],[-.176*w,.353*w]
        ],.035)
      }
      wheel('brass',x,y-.193,z+height+.348*w,.154*w,.038*w,12)
      P('trim',x,y-.193,z+h-.034*w,[[-.078*w,0],[.078*w,0],[.153*w,.288*w],[-.153*w,.288*w]],.101)
    }
  }
  function pennant(z,s) {
    C('brass',0,0,z+1.05*s,.047*s,s*2.1,8)
    orb('gold',0,0,z+2.12*s,.122*s)
    roofFlag(g,'flagKeep',xyz(0,0,z+1.95*s),'Keep')
  }
  function portal(w,h) {
    for(const [m,s,y] of [['trim',1.4,0],['stone',1.3,-.15],['trim',1.18,-.26],['slate',1.08,-.33],['timber',1,-.39]]) {
      P(m,0,y,0,lance(w*s,h+w*(s-1)),.2)
    }
    archivolt('trim',0,-.39,0,w*1.15,h+w*.197,.153,.115)
    archivolt('brass',0,-.491,0,w*1.019,h+w*.032,.053,.037)
    for(const d of both) {
      B('wood',d*w*.24,-.504,h*.281,w*.432,.059,h*.56)
      for(let j=0;j<5;j++) B('timber',d*w*(.039+j*.087),-.536,h*.281,.015,.018,h*.56)
      for(const f of [.081,.26,.47]){
        B('iron',d*w*.31,-.552,h*f,w*.36,.065,.092)
        for(const k of [.15,.34,.438])orb('brass',d*w*k,-.592,h*f,.037)
      }
      B('bronze',d*.16,-.552,h*.29+.069,.072,.081,.076,0,.013)
      wheel('brass',d*.16,-.58,h*.29,.073,.026,10)
      for(const u of [.63,.724]) {
        const l=h-.79*w
        C('trim',d*w*u,-.327,l*.5,.106,l,8)
        for(const k of [.055,.168,l-.156,l-.035])C('stone',d*w*u,-.327,k,.157,.114,8)
        F('trim',d*w*u,-.327,l+(u<.7?.109:.123),.108,.172,.211,8)
      }
      const a=lance(1.34*w,h+.336*w)
      for(let j=1;j<=3;j++) {
        const [x,z]=a[j], [v,k]=a[j+1]
        bar('stone',[x*d,-.285,z],[v*d,-.285,k],.116)
      }
    }
    wheel('gold',0,-.52,h*.729,w*.129,.062,16)
    orb('lamp',0,-.53,h*.729,w*.072)
  }
  function rose(z,r) {
    const disk=Array.from({length:40},(_,i)=>[r*cos(i*9),r*sin(i*9)])
    P('navy',0,-.13,z,disk,.18)
    for(const [m,q,t,y] of [['trim',1.02,.084,-.19],['slate',.906,.055,-.245],['brass',.846,.03,-.27],['gold',.269,.04,-.28]])wheel(m,0,y,z,q*r,t*r)
    for(let i=0;i<12;i++){
      const a=30*i
      const pts=[[0,.24],[.089,.41],[.109,.65],[0,.816],[-.109,.65],[-.089,.41]]
      P(i%3===0?'lamp':'aqua',0,-.245,z,pts.map(([x,v])=>[(x*cos(a)+v*sin(a))*r,(v*cos(a)-x*sin(a))*r]),.07)
      bar('trim',[sin(a+15)*r*.28,-.292,z+cos(a+15)*r*.28],[sin(a+15)*r*.876,-.292,z+cos(a+15)*r*.876],.03*r)
      orb('gold',sin(a)*r,-.283,z+cos(a)*r,.055*r)
      wheel('stone',sin(a)*r*.655,-.292,z+cos(a)*r*.655,r*.149,r*.025,12)
      const wedge=[[a-6,1.079],[a+6,1.079],[a+5,1.19],[a-5,1.19]].map(([t,q])=>[q*r*sin(t),q*r*cos(t)])
      P('trim',0,-.15,z,wedge,.217)
    }
    orb('lamp',0,-.28,z,.194*r)
  }
  function gable(x,y,z,w,d,h) {
    P('roof',x,y,z,[[-w*.5,0],[w*.5,0],[0,h]],d)
    for(const s of both) {
      P('stone',x,y+s*d*.5,z,[[-w*.486,0],[w*.486,0],[0,h]],.15)
      for(const b of both){
        bar('trim',[x+b*w*.51,y+s*d*.5,z-.06],[x,y+s*d*.5,z+h+.08],w>3?.153:.069)
        if(w>3){
          bar('slate',[x+b*w*.508,y+s*d*.5,z-.326],[x,y+s*d*.5,z+h-.246],.083)
          for(let j=1;j<=7;j++) B('trim',x+b*w*.061*j,y+s*d*.5,z+h*(1-j*.121)-.309,.137,.282,.263)
        }
      }
      B('navy',x+s*w*.49,y,z,.29,d,.3)
    }
    bar('brass',[x,y-d*.52,z+h],[x,y+d*.52,z+h],.106)
  }
  function pinnacle(x,y,z,s) {
    B('trim',x,y,z+s*.47,s*.66,s*.66,s*.94)
    B('gold',x,y,z+s*.96,s*.81,s*.81,.135*s)
    F('roof',x,y,z+s*1.86,s*.64,.059*s,s*1.75,4,45)
    orb('gold',x,y,z+s*2.79,s*.109)
    B('stone',x,y,z+s*.129,s*.759,s*.759,.197*s)
    B('trim',x,y,z+s*1.076,s*.842,s*.842,.091*s)
    F('gold',x,y,z+s*3.031,s*.074,.008,.425*s,8)
  }
  // A cruciform church with a square lantern above the crossing and an octagonal apse.
  function cathedral(){
    g.group('Cathedral')
    B('slate',0,.9,.26,11,13.9,.52,0,.12)
    B('paving',0,.9,.53,11.27,14,.21)
    B('stone',0,.09,4.45,6.65,12.6,8.9)
    for(let i=0;i<6;i++)B('trim',0,-7.85+i*.297,(i+1)*.057,6.7-i*.057,.304,(i+1)*.114)
    gable(0,.14,8.88,7.42,12.8,3.82)
    B('trim',0,-6.25,8.83,6.82,.38,.25)
    B('slate',0,-6.29,8.626,6.81,.313,.159)
    for(let j=-8;j<=8;j++)B('trim',j*.365,-6.391,8.526,.18,.214,.192)
    pinnacle(0,-6.261,12.528,.475)
    window(0,-6.354,9.285,.544,1.974,'glass',2)
    at(0,-6.21,.675,0,()=>portal(2.22,3.46))
    at(0,-6.24,0,0,()=>rose(6.85,1.543))
    for(const d of both) {
      window(d*2.33,-6.218,5.23,.562,2.98,'glass',2)
      window(d*.66,-6.351,9.3,.45,1.37)
      // Projecting buttresses and folded aprons at the bases of the towers.
      at(d*2.516,-6.364,0,0,()=>{
        B('stone',0,0,2.194,.79,.664,4.388)
        B('slate',0,-.12,.423,.961,.746,.846)
        B('trim',0,-.094,.913,1.039,.889,.188,0,.033)
        B('trim',0,-.073,4.264,.914,.741,.192)
        window(0,-.341,1.312,.456,2.467,'dark',2)
        F('roof',0,-.072,4.649,.567,.083,.639,4,45)
        orb('gold',0,-.059,5.036,.104)
      })
      at(d*4.577,-4.9,0,0,()=>{
        B('stone',0,0,5.01,2.661,2.86,10.02)
        for(const h of [.75,4.63,8.33,9.95]){
          B('trim',0,0,h,2.93,3.13,.26,0,.044)
          B('slate',0,0,h-.178,2.864,2.971,.122)
        }
        for(const i of both)for(const j of both){
          B('trim',i*1.225,j*1.352,5,.39,.39,10)
          B('stone',i*1.33,j*1.461,2.092,.491,.497,4.17,0,.061)
          F('trim',i*1.33,j*1.461,4.319,.421,.179,.386,4,45)
          for(const k of [1.16,2.98,5.096,7.891,9.419]) B('trim',i*1.315,j*1.451,k,.539,.561,.124)
          pinnacle(i*1.24,j*1.3,10,.565)
        }
        eachFace(4,1.435,idx=>at(0,idx%2?.095:0,0,0,()=>{
          // One side is entirely inside the nave. The aisle meets the rear
          // of the tower below the clerestory.
          if(idx===(d<0?1:3))return
          window(0,0,5.38,.933,2.3,'glass',2)
          if(idx!==2)window(0,0,1.55,.734,2.24,'glass',2)
          for(const u of both){
            window(u*.4,0,8.68,.452,1,'dark',1)
            C('trim',u*.801,-.084,6.431,.08,3.323,8)
          }
          for(let u=-2;u<=2;u++) B('trim',u*.337,-.173,10.198,.179,.181,.439)
        }))
        F('navy',0,0,10.3,2.2,1.48,.51,4,45)
        F('roof',0,0,12.36,1.55,.093,3.8,4,45)
        for(const i of both)for(const j of both)bar('brass',[i*1.102,j*1.102,10.471],[i*.065,j*.065,14.247],.046)
        F('gold',0,0,13.971,.278,.105,.436,4,45)
        orb('gold',0,0,14.32,.17)
        F('gold',0,0,14.74,.108,.018,.746,8)
      })
    }
    for(const sign of both)at(0,1.72,0,sign*90,()=>{
      // Side aisles with exposed sloping buttresses.
      B('stone',0,-4.15,2.26,12.1,2.12,4.45)
      at(-.1,-4.237,4.48,90,()=>P('roof',0,0,0,[[-1.32,0],[1.33,0],[1.33,1.98]],12.1))
      for(const u of [-4.92,-3.31,3.31,4.92]){
        window(u,-5.226,1.347,.826,2.46,'glass',2)
        window(u,-3.34,6.394,.699,1.797,'glass',2)
      }
      for(const u of [-5.771,-4.102,-2.47,2.47,4.102,5.771]){
        B('trim',u,-5.463,2.66,.468,.739,5.32)
        B('stone',u,-5.49,.877,.624,.911,1.67)
        B('trim',u,-5.463,5.32,.612,.827,.236)
        B('trim',u,-5.475,1.698,.721,1.011,.143,0,.043)
        B('stone',u,-5.776,3.559,.221,.234,3.449)
        at(u,-5.471,4.72,90,()=>{
          P('stone',0,0,0,[[0,0],[.18,.564],[.491,1.053],[.95,1.557],[1.539,1.864],[2.24,1.99],[2.24,3.016],[0,.99]],.37)
          P('trim',0,0,0,[[0,.94],[2.274,2.97],[2.274,3.13],[0,1.1]],.512)
          for(const v of both)wheel('trim',1.795,v*.198,2.283,.188,.037,10)
        })
        pinnacle(u,-5.46,5.407,.533)
      }
      B('stone',0,-4.85,3.64,4.83,5.32,7.28)
      gable(0,-4.77,7.234,5.41,5.639,2.814)
      window(0,-7.679,7.526,.696,1.452,'glass',2)
      B('trim',0,-7.509,.797,4.959,.384,.246)
      B('trim',0,-7.509,4.465,4.962,.338,.146)
      for(const u of both) {
        B('trim',u*2.12,-7.49,3.582,.493,.47,7.164)
        B('stone',u*2.12,-7.666,1.991,.63,.552,3.982)
        for(const z of [.68,3.858])B('trim',u*2.12,-7.666,z,.708,.606,.237)
        F('trim',u*2.12,-7.657,4.211,.435,.209,.453,4,45)
        C('stone',u*2.12,-7.657,5.7,.144,2.881,8)
        pinnacle(u*2.12,-7.51,7.1,.65)
      }
      for(const u of [-1,0,1])window(u,-7.534,1.15,.679,3.152,'glass',2)
      at(0,-7.56,0,0,()=>rose(5.797,1.006))
    })
    // Choir.
    C('stone',0,5.36,4.04,3.453,8.08,8,22.5)
    F('roof',0,5.36,9.78,3.727,.13,3.744,8,22.5)
    at(0,5.36,0,0,()=>eachFace(8,3.197,idx=>{
      if(idx>=3 && idx<=5)window(0,0,4.132,1.14,3.08,'glass',2)
    }))
    at(0,1.72,0,0,()=>{
      B('stone',0,0,11.89,5.28,5.28,7.88)
      for(const h of [12.35,12.704,15.95]) B('trim',0,0,h,5.659,5.659,.235)
      for(const i of both) for(const j of both) {
        B('trim',i*2.47,j*2.47,12.8,.583,.583,6.44)
        pinnacle(i*2.47,j*2.47,16.03,1.025)
      }
      eachFace(4,2.646,()=>{
        for(const i of [-1,0,1]){
          window(i*1.256,0,13.023,.959,2.324,'dark',1)
          for(let k=0;k<5;k++)B('bronze',i*1.256,-.166,13.254+k*.247,.71,.146,.104)
        }
        for(let k=-4;k<=4;k++) B('trim',k*.533,-.122,15.683,.219,.27,.271)
        for(const i of [-1.5,-.5,.5,1.5]){
          C('trim',i*1.256,-.159,14.239,.086,2.981,8)
          for(const j of [12.941,14.461,15.447])C('stone',i*1.256,-.137,j,.159,.112,8)
        }
        for(const j of both){
          B('stone',j*2.3,-.19,13.102,.413,.46,5.942)
          B('trim',j*2.3,-.193,12.636,.5,.51,.214)
          B('trim',j*2.3,-.195,15.706,.5,.51,.214)
        }
        // A louvred dormer on each side of the belfry spire.
        B('stone',0,-.021,16.531,1.836,.28,1.054)
        P('trim',0,-.075,17.016,[[-1,0],[1,0],[0,1.367]],.337)
        P('stone',0,-.243,17.016,[[-.787,0],[.787,0],[0,1.061]],.047)
        P('roof',0,1.089,16.933,[[-.986,0],[.986,0],[0,1.465]],2.28)
        window(0,-.267,16.215,.76,1.271,'dark',1)
        for(let k=0;k<3;k++)B('brass',0,-.432,16.42+k*.157,.48,.141,.073)
        orb('gold',0,-.068,18.481,.112)
      })
      F('navy',0,0,16.47,4.01,2.749,.943,4,45)
      F('roof',0,0,19.726,2.871,.107,5.896,4,45)
      for(const i of both)for(const j of both){
        bar('brass',[i*2.023,j*2.023,16.817],[0,0,22.854],.057)
        for(let k=1;k<7;k++)orb('gold',i*(2.026-k*.261),j*(2.026-k*.261),16.817+k*.789,.074)
      }
      F('gold',0,0,22.553,.346,.093,.835,4,45)
      orb('gold',0,0,22.997,.238)
      F('gold',0,0,23.491,.143,.018,.915,8)
    })
  }
  // Exposed bays start at the south face and run round the eastern half.
  // Mirror the layout for the west wing. Engaged towers have less wall
  // exposed at the lower level, particularly where the galleries meet.
  function keepTower(x,y,base,r,h,spire,{upper,lower=upper,flag=false}={}) {
    at(x,y,base,0,()=>{
      const n=r>1.75?16:12, a=180/n
      C('stone',0,0,.5*h,r,h,n,a)
      F('slate',0,0,.43*r,1.136*r,1.024*r,.86*r,n,a)
      for(const [level,size,depth,m] of [[.872*r,1.08,.137,'trim'],[.49*h,1.032,.093,'trim'],[h-.386*r,1.058,.093,'trim'],[h-.04*r,1.17,.155,'trim']]){
        C(m,0,0,level,size*r,depth*r,n,a)
      }
      F('stone',0,0,h-.21*r,1.005*r,1.15*r,.26*r,n,a)
      eachFace(n,r*1.039,()=>{
        B('trim',0,0,h-.23*r,.141*r,.197*r,.28*r)
      })
      eachFace(n/2,r*cos(a),i=>{
        const bay=x<0?(n/2-i)%(n/2):i
        if(upper&&!upper.includes(bay))return
        if(h<r*2) window(0,0,h*.419,r*.299,h*.335,'lamp',0)
        else {
          window(0,0,h*.567,r*.325,r*.826,(bay%3===1)?'dark':'glass',r>1.53?2:0)
          if(!lower||lower.includes(bay))window(0,0,h*.301,r*.223,r*.626,'dark',0)
        }
      })
      if(spire===0) {
        C('paving',0,0,h+r*.038,1.08*r,.11*r,n,a)
        eachFace(n,r*.998,()=>{
          B('ashlar',0,0,h+.24*r,r*.234,r*.27,r*.41)
          B('trim',0,0,h+.44*r,r*.259,r*.294,r*.061)
        })
        return
      }
      // Swept eaves and a double collar give the spire a subtle change of pitch.
      F('navy',0,0,h+.055*spire,1.269*r,.988*r,.11*spire,n,a)
      C('gold',0,0,h+.109*spire,1.003*r,.04*r,n,a)
      F('roof',0,0,h+spire*.516,1.016*r,.205*r,.814*spire,n,a)
      for(const t of [.275,.49,.73]) {
        const R=(1.043-(t-.11)*.996)*r
        F('navy',0,0,h+t*spire,R,R-.05*r,.049*r,n,a)
      }
      if(r>1.9) for(let i=0;i<n;i+=2) {
        const p=360*i/n+a
        bar('brass',[r*1.019*sin(p),r*1.019*cos(p),h+.11*spire],[r*.206*sin(p),r*.206*cos(p),h+.923*spire],.035)
      }
      F('gold',0,0,h+.957*spire,.23*r,.069*r,.171*spire,n,a)
      orb('gold',0,0,h+spire*1.057,r*.123)
      if(flag)pennant(h+spire*1.046,r*.648)
      else F('brass',0,0,h+1.061*spire+.21*r,.062*r,.014,.4*r,8)
    })
  }
  function keep(){
    g.group('Keep')
    // Rear palace and the drum towers of the outer ward.
    B('stone',0,1.75,3.73,21.5,10.357,7.46)
    B('trim',0,1.75,7.458,21.81,10.525,.301)
    B('slate',0,0,.58,22.4,12.632,1.16)
    B('paving',0,0,1.16,22.646,12.698,.22)
    for(const d of both) {
      B('stone',d*10.607,.22,3.159,.874,11.12,6.318)
      B('trim',d*10.607,.22,6.338,1.174,11.24,.297)
      for(let i=-3;i<=3;i++) B('trim',d*10.607,.622+i,6.789,.958,.601,.67)
      at(d*10.9,.49,0,d*90,()=>{
        for(let i=-1;i<=1;i++)window(i*1.342,-.166,3.354,.487,1.769,'dark',0)
        for(const z of [1.252,2.865,5.796])B('trim',0,-.202,z,5.467,.325,.164,0,.028)
        for(const i of [-1.5,-.5,.5,1.5]){
          B('stone',i*1.342,-.219,3.407,.326,.329,4.667,0,.036)
          for(const z of [1.366,2.833,5.516])B('trim',i*1.342,-.257,z,.461,.472,.183,0,.031)
        }
        at(-d*.373,.911,7.606,0,()=>{
          window(0,0,.348,.855,1.935,'glass',2)
          for(const i of both) window(i*1.133,0,.362,.588,1.139,'dark',1)
        })
      })
      keepTower(d*11.2,5.504,0,2.306,9.902,0,{upper:[0,1,2,3,4,5]})
      keepTower(d*6.609,4.899,0,2.677,13.233,6.307,{upper:[3,4,5],lower:[4]})
      keepTower(d*10.682,-4.096,0,2.416,8.814,5.027,{upper:[0,1,2,3,6,7],lower:[0,1,2,3,6]})
      // Gabled gallery across each wing.
      at(d*5.898,.12,7.54,90,()=>gable(0,0,0,7.75,7.96,3.723))
      // Turn the rear lights outwards and space them in the clear central span.
      for(const i of [.649,1.947,3.245,4.543])
        at(d*i,6.946,4.635,180,()=>window(0,0,0,.746,2.307,'glass',1))
      for(const i of [4.32,5.46,6.60,7.74]) {
        window(d*i,-3.446,4.699,.746,2.307,'glass',2)
        at(d*i,-2.677,8.069,0,()=>{
          B('stone',0,0,.534,.965,.843,1.134)
          gable(0,0,1.042,1.174,1.257,.753)
          window(0,-.439,.284,.466,.782,'dark',0)
        })
      }
      B('stone',d*7.03,-5.464,2.306,5.858,1.184,4.612)
      B('trim',d*7.03,-5.464,4.574,5.859,1.42,.315)
      B('stone',d*7.03,-6.068,1.875,5.862,.29,.14)
      B('trim',d*7.03,-6.089,2.033,5.862,.346,.167)
      for(let i=0;i<5;i++) {
        B('ashlar',d*(5.31+i*.943),-5.682,4.99,.567,.868,.706)
        B('trim',d*(5.31+i*.943),-5.682,5.331,.661,.956,.128)
        if(i>0)window(d*(5.31+i*.943),-6.067,2.376,.366,1.182,'dark',0)
        B('trim',d*(5.31+i*.943),-6.103,4.161,.337,.406,.609,0,.061)
      }
    }
    // The high square donjon and four engaged turrets.
    at(0,2.206,0,0,()=>{
      B('stone',0,0,9.218,7.808,7.808,17.242)
      for(const z of [10.532,13.083,13.441,17.043,17.711]) B('trim',0,0,z,8.119,8.119,.228)
      eachFace(4,3.916,i=>{
        for(const j of [-2,-1,0,1,2]) {
          window(j*1.111,0,14.022,.695,2.415,j%2?'glass':'lamp',2)
          // The entry gable covers the south row. Rear turrets abut the
          // last bay on the east and west walls of the square tower.
          if(i!==0&&!(i===1&&j===2)&&!(i===3&&j===-2))
            window(j*1.111,0,10.902,.519,1.612,'glass',1)
        }
        for(let j=-5;j<=5;j++)B('trim',j*.572,-.148,17.425,.25,.315,.478)
        for(const j of [-1.5,-.5,.5,1.5]){
          C('trim',j*1.111,-.132,15.239,.075,3.649,8)
          for(const h of [13.633,16.749])C('stone',j*1.111,-.133,h,.134,.172,8)
        }
        // Three leaded vents under the ridge of the steep hipped roof.
        for(const j of [-1,0,1]){
          at(j*1.562,.377,18.638,0,()=>{
            B('stone',0,.479,.411,1.023,1.017,.825)
            P('roof',0,.493,.811,[[-.644,0],[.644,0],[0,.702]],1.25)
            P('trim',0,-.105,.819,[[-.531,0],[.531,0],[0,.614]],.109)
            window(0,-.062,.065,.551,.905,'dark',0)
            for(const h of [.23,.375,.521])B('brass',0,-.229,h,.478,.061,.053)
          })
        }
      })
      F('navy',0,0,18.091,6.212,5.166,.703,4,45)
      F('roof',0,0,19.8,5.382,2.52,2.856,4,45)
      for(const d of both) for(const e of both){
        bar('brass',[d*3.822,e*3.822,18.394],[d*1.792,e*1.792,21.229],.08)
        keepTower(d*3.574,e*3.574,9.24,.953,8.178,2.831,{upper:e>0?[3,4]:[0,1,2,5]})
      }
      keepTower(0,0,20.154,1.934,3.053,3.958,{flag:true})
    })
    // Great stairs, entrance hall and paired towers.
    for(let i=0;i<9;i++) B('trim',0,-8.825+i*.263,.071*(i+1),7.329-.203*i,.272,.142*(i+1))
    B('stone',0,-3.716,5.34,7.427,5.634,10.68)
    B('trim',0,-3.716,10.581,7.79,5.894,.35)
    gable(0,-3.726,10.679,7.874,5.942,3.19)
    for(const d of both) {
      keepTower(d*4.111,-5.691,0,1.577,9.698,4.337,{upper:[0,1,2,3]})
      window(d*2.14,-6.585,7.323,.819,2.427,'glass',2)
      B('trim',d*2.497,-6.586,3.674,.438,.587,6.973)
      pinnacle(d*2.497,-6.586,6.911,.678)
      C('stone',d*3.222,-8.215,.834,.397,1.668,8,22.5)
      C('trim',d*3.222,-8.215,1.693,.518,.207,8,22.5)
      orb('gold',d*3.222,-8.215,2.098,.337)
      for(const m of [1,2,3,4,5]) {
        B('stone',d*(3.079-.081*m),-8.216+m*.272,.149*m+.328,.344,.367,.608+.088*m,0,.039)
        B('trim',d*(3.079-.081*m),-8.216+m*.272,.193*m+.636,.404,.348,.126,0,.026)
      }
    }
    at(0,-6.554,1.271,0,()=>portal(3.117,4.62))
    for(const i of [-1,0,1])window(i*.926,-6.554,7.289,.669,2.907-Math.abs(i)*.463,'glass',2)
    B('trim',0,-6.729,6.965,5.224,.54,.257)
    for(let j=-6;j<=6;j++)B('stone',j*.345,-6.843,6.764,.177,.383,.232)
    for(const d of both)bar('gold',[0,-6.87,13.475],[d*2.929,-6.87,11.086],.076)
    window(0,-6.801,11.106,.834,1.351,'dark',1)
    for(let j=0;j<4;j++)B('brass',0,-6.966,11.272+j*.159,.571,.146,.081)
  }
  at(-8,16,1,0,cathedral)
  at(25,13,4,-52,keep)
}
